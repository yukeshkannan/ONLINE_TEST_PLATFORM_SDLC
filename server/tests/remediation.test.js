import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { stripHtmlTags } from '../utils/excelGenerator.js';
import { calculateAcademicYear } from '../utils/academicYearHelper.js';
import { sendCredentialsEmail, sendOTPEmail } from '../utils/emailSender.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '..');

describe('excelGenerator.stripHtmlTags', () => {
  it('removes standard and nested HTML tags', () => {
    assert.equal(stripHtmlTags('<p>What is <b>2 + 2</b>?</p>'), 'What is 2 + 2?');
    assert.equal(stripHtmlTags('<div><span>Hello</span></div>'), 'Hello');
  });

  it('handles non-string inputs and plain text', () => {
    assert.equal(stripHtmlTags(null), '');
    assert.equal(stripHtmlTags(undefined), '');
    assert.equal(stripHtmlTags(123), '');
    assert.equal(stripHtmlTags('Plain question text'), 'Plain question text');
  });

  it('preserves unclosed angle brackets and handles adversarial input in linear time', () => {
    assert.equal(stripHtmlTags('Check if a < b in C'), 'Check if a < b in C');
    const adversarial = '<'.repeat(50000);
    const start = performance.now();
    const out = stripHtmlTags(adversarial);
    const elapsedMs = performance.now() - start;
    assert.equal(out, adversarial);
    assert.ok(elapsedMs < 200, `Expected linear runtime, took ${elapsedMs}ms`);
  });
});

describe('server academicYearHelper.calculateAcademicYear', () => {
  it('defaults to 1st Year for empty or malformed batch strings', () => {
    assert.equal(calculateAcademicYear(''), '1st Year');
    assert.equal(calculateAcademicYear(null), '1st Year');
    assert.equal(calculateAcademicYear('2024'), '1st Year');
    assert.equal(calculateAcademicYear('abc-def'), '1st Year');
    assert.equal(calculateAcademicYear('2024-xyz'), '1st Year');
  });

  it('returns valid year labels for relative batches', () => {
    const now = new Date();
    const academicStart = now.getMonth() >= 5 ? now.getFullYear() : now.getFullYear() - 1;
    assert.equal(calculateAcademicYear(`${academicStart}-${academicStart + 4}`), '1st Year');
    assert.equal(calculateAcademicYear(`${academicStart - 1}-${academicStart + 3}`), '2nd Year');
    assert.equal(calculateAcademicYear(`${academicStart - 2}-${academicStart + 2}`), '3rd Year');
    assert.equal(calculateAcademicYear(`${academicStart - 3}-${academicStart + 1}`), '4th Year');
    assert.equal(calculateAcademicYear(`${academicStart - 5}-${academicStart - 1}`), '4th Year');
    assert.equal(calculateAcademicYear(`${academicStart - 1}-${academicStart + 1}`), '2nd Year');
    assert.equal(calculateAcademicYear(`${academicStart - 2}-${academicStart + 1}`), '3rd Year');
    assert.equal(calculateAcademicYear(`${academicStart - 1}-${academicStart}`), '1st Year');
    assert.equal(calculateAcademicYear(`${academicStart - 5}-${academicStart}`), '5th Year');
    assert.equal(calculateAcademicYear(`${academicStart - 4}-${academicStart + 2}`), '5th Year');
  });
});

describe('emailSender', () => {
  const originalEnv = { ...process.env };
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    process.env.BREVO_API_KEY = 'test-api-key';
    process.env.SENDER_EMAIL = 'noreply@example.com';
    process.env.CLIENT_URL = 'https://portal.example.com';
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    globalThis.fetch = originalFetch;
  });

  it('throws when BREVO_API_KEY is missing', async () => {
    delete process.env.BREVO_API_KEY;
    await assert.rejects(
      () => sendCredentialsEmail('student@example.com', 'Alice', 'CS001'),
      /BREVO_API_KEY is not configured/
    );
    await assert.rejects(
      () => sendOTPEmail('admin@example.com', 'Admin', '123456'),
      /BREVO_API_KEY is not configured/
    );
  });

  it('sends credentials email via Brevo API payload', async () => {
    let capturedRequest = null;
    globalThis.fetch = async (url, options) => {
      capturedRequest = { url, options, body: JSON.parse(options.body) };
      return { ok: true, status: 201, statusText: 'Created', json: async () => ({ messageId: 'msg-1' }) };
    };

    const result = await sendCredentialsEmail('student@example.com', 'Alice', 'CS001');
    assert.deepEqual(result, { messageId: 'msg-1' });
    assert.equal(capturedRequest.url, 'https://api.brevo.com/v3/smtp/email');
    assert.equal(capturedRequest.body.subject, 'Your SDLC Platform Credentials');
    assert.ok(capturedRequest.body.htmlContent.includes('Alice'));
    assert.ok(capturedRequest.body.htmlContent.includes('CS001'));
    assert.ok(capturedRequest.body.htmlContent.includes('https://portal.example.com'));
  });

  it('sends OTP email via Brevo API payload', async () => {
    let capturedBody = null;
    globalThis.fetch = async (_url, options) => {
      capturedBody = JSON.parse(options.body);
      return { ok: true, status: 201, statusText: 'Created', json: async () => ({ messageId: 'msg-2' }) };
    };

    const result = await sendOTPEmail('admin@example.com', 'Admin User', '654321');
    assert.deepEqual(result, { messageId: 'msg-2' });
    assert.equal(capturedBody.subject, 'SDLC Platform - Password Reset Verification Code');
    assert.ok(capturedBody.htmlContent.includes('654321'));
  });

  it('propagates Brevo API errors cleanly including non-JSON responses', async () => {
    globalThis.fetch = async () => ({
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
      json: async () => ({ message: 'Invalid key' }),
    });
    await assert.rejects(
      () => sendCredentialsEmail('student@example.com', 'Alice', 'CS001'),
      /Brevo Error: Invalid key/
    );

    globalThis.fetch = async () => ({
      ok: false,
      status: 502,
      statusText: 'Bad Gateway',
      json: async () => { throw new Error('not json'); },
    });
    await assert.rejects(
      () => sendOTPEmail('admin@example.com', 'Admin', '123456'),
      /Brevo Error: HTTP 502 Bad Gateway/
    );
  });
});

describe('security remediation invariants', () => {
  it('authController does not contain hardcoded default password or Math.random OTP', () => {
    const src = fs.readFileSync(path.join(serverRoot, 'controllers/authController.js'), 'utf8');
    assert.ok(!src.includes("'Student123'"), 'Hardcoded Student123 password should be removed');
    assert.ok(!src.includes('Math.random()'), 'Math.random should be replaced with crypto.randomInt');
    assert.ok(src.includes('randomInt(100000, 1000000)'), 'Should use crypto.randomInt for 6-digit OTP');
    assert.ok(src.includes('DEFAULT_STUDENT_PASSWORD'), 'Should read fallback password from env');
  });

  it('server.js handles MongoDB close rejection on shutdown', () => {
    const src = fs.readFileSync(path.join(serverRoot, 'server.js'), 'utf8');
    assert.match(src, /mongoose\.connection\.close\(false\)[\s\S]*?\.catch\(/);
  });

  it('seed.js attaches rejection handler to seedDatabase()', () => {
    const src = fs.readFileSync(path.join(serverRoot, 'seed.js'), 'utf8');
    assert.match(src, /seedDatabase\(\)\.catch\(/);
  });
});
