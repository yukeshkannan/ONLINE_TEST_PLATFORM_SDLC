import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseTextToQuestions } from '../src/utils/questionParser.js';
import { calculateAcademicYear } from '../src/utils/academicYearHelper.js';
import { parsePdfToText } from '../src/utils/pdfParser.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '..');

describe('questionParser.parseTextToQuestions', () => {
  it('returns empty array for empty or non-string input', () => {
    assert.deepEqual(parseTextToQuestions(''), []);
    assert.deepEqual(parseTextToQuestions(null), []);
    assert.deepEqual(parseTextToQuestions('   \n  '), []);
  });

  it('parses standard numbered MCQ questions with single-line options and answer keys', () => {
    const doc = [
      'Page 1 of 2',
      'Total Marks: 10',
      '1. Which HTTP method is idempotent?',
      'A) POST',
      'B) PUT',
      'C) CONNECT',
      'D) None of these',
      'Answer: B',
      '',
      'Q2. What is 2 + 2?',
      '(A) 3',
      '(B) 4',
      '(C) 5',
      '(D) 6',
      'Ans: B',
    ].join('\n');

    const questions = parseTextToQuestions(doc);
    assert.equal(questions.length, 2);
    assert.equal(questions[0].questionText, 'Which HTTP method is idempotent?');
    assert.equal(questions[0].correctAnswer, 'B');
    assert.equal(questions[0].options[1].text, 'PUT');
    assert.equal(questions[1].questionText, 'What is 2 + 2?');
    assert.equal(questions[1].correctAnswer, 'B');
  });

  it('parses inline options on the same line and handles continuation lines', () => {
    const doc = [
      '1. Select the capital of France',
      'Line two of the question',
      'A. Berlin   B. Madrid   C. Paris   D. Rome',
      'Key: C',
      '2. Next question statement',
      'A) Alpha',
      'continued alpha',
      'B) Beta',
      'Answer: D',
    ].join('\n');

    const questions = parseTextToQuestions(doc);
    assert.equal(questions.length, 2);
    assert.equal(questions[0].options[2].text, 'Paris');
    assert.equal(questions[0].correctAnswer, 'C');
    assert.ok(questions[0].questionText.includes('Line two of the question'));
    assert.equal(questions[1].options[0].text, 'Alpha continued alpha');
    // Option D is empty so fallback answer must be A
    assert.equal(questions[1].correctAnswer, 'A');
  });

  it('handles adversarial repeated whitespace/option text without backtracking hangs', () => {
    const adversarial = '1. Q?\nA. ' + 'x '.repeat(5000) + 'B. y';
    const start = performance.now();
    const questions = parseTextToQuestions(adversarial);
    const elapsedMs = performance.now() - start;
    assert.equal(questions.length, 1);
    assert.ok(elapsedMs < 300, `Expected linear runtime, took ${elapsedMs}ms`);
  });

  it('handles alternative answer format and noise lines', () => {
    const doc = [
      '--- page 1 ---',
      'Online MCQ Paper',
      'Instructions',
      '1. Pick one',
      'A. One',
      'B. Two',
      'Option (B) is correct',
      '3. Start with C',
      'A. First',
      'B. Second',
      'C. Third',
      'D. Fourth',
      '4. New question after D',
      'A. Yes',
      'B. No',
    ].join('\n');

    const questions = parseTextToQuestions(doc);
    assert.equal(questions.length, 3);
    assert.equal(questions[0].correctAnswer, 'B');
  });
});

describe('client academicYearHelper.calculateAcademicYear', () => {
  it('calculates years using Number.parseInt and Number.isNaN', () => {
    assert.equal(calculateAcademicYear(''), '1st Year');
    assert.equal(calculateAcademicYear('invalid'), '1st Year');
    assert.equal(calculateAcademicYear('aa-bb'), '1st Year');
    const now = new Date();
    const academicStart = now.getMonth() >= 5 ? now.getFullYear() : now.getFullYear() - 1;
    assert.equal(calculateAcademicYear(`${academicStart}-${academicStart + 4}`), '1st Year');
    assert.equal(calculateAcademicYear(`${academicStart - 1}-${academicStart + 3}`), '2nd Year');
    assert.equal(calculateAcademicYear(`${academicStart - 2}-${academicStart + 2}`), '3rd Year');
    assert.equal(calculateAcademicYear(`${academicStart - 4}-${academicStart}`), '4th Year');
    assert.equal(calculateAcademicYear(`${academicStart - 1}-${academicStart + 1}`), '2nd Year');
    assert.equal(calculateAcademicYear(`${academicStart - 2}-${academicStart + 1}`), '3rd Year');
    assert.equal(calculateAcademicYear(`${academicStart - 1}-${academicStart}`), '1st Year');
    assert.equal(calculateAcademicYear(`${academicStart - 5}-${academicStart}`), '5th Year');
    assert.equal(calculateAcademicYear(`${academicStart - 4}-${academicStart + 2}`), '5th Year');
  });
});

describe('pdfParser SRI integrity enforcement', () => {
  const originalWindow = globalThis.window;
  const originalDocument = globalThis.document;

  afterEach(() => {
    globalThis.window = originalWindow;
    globalThis.document = originalDocument;
  });

  it('loads pdf.js with SHA-512 integrity and crossOrigin anonymous', async () => {
    let appendedScript = null;
    const mockPdfLib = {
      GlobalWorkerOptions: {},
      getDocument: () => ({
        promise: Promise.resolve({
          numPages: 1,
          getPage: async () => ({
            getTextContent: async () => ({
              items: [
                { str: 'Hello', transform: [0, 0, 0, 0, 0, 100] },
                { str: 'World', transform: [0, 0, 0, 0, 0, 100] },
                { str: 'Next', transform: [0, 0, 0, 0, 0, 80] },
              ],
            }),
          }),
        }),
      }),
    };

    globalThis.window = {};
    globalThis.document = {
      createElement: () => ({}),
      head: {
        appendChild: (el) => {
          appendedScript = el;
          globalThis.window.pdfjsLib = mockPdfLib;
          el.onload();
        },
      },
    };

    const text = await parsePdfToText(new Uint8Array([1, 2, 3]).buffer);
    assert.ok(appendedScript);
    assert.equal(appendedScript.crossOrigin, 'anonymous');
    assert.equal(appendedScript.referrerPolicy, 'no-referrer');
    assert.match(appendedScript.integrity, /^sha512-[A-Za-z0-9+/=]+$/);
    assert.equal(text.trim(), 'Hello World\nNext');
  });

  it('UserList does not contain hardcoded trainer password', () => {
    const src = fs.readFileSync(path.join(clientRoot, 'src/components/admin/UserList.jsx'), 'utf8');
    assert.ok(!src.includes('Trainer@123'), 'Hardcoded Trainer@123 password should be removed');
  });
});
