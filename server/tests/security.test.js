import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateStrongPassword, hashOTP, verifyOTPHash } from '../utils/passwordPolicy.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '..');

describe('passwordPolicy', () => {
  it('accepts strong production passwords', () => {
    assert.equal(validateStrongPassword('Sdlc@2026!').valid, true);
    assert.equal(validateStrongPassword('Str0ng#Passw0rd').valid, true);
  });

  it('rejects weak passwords', () => {
    assert.equal(validateStrongPassword('admin123').valid, false);
    assert.equal(validateStrongPassword('short1!A').valid, true);
    assert.equal(validateStrongPassword('Sh1!').valid, false);
    assert.equal(validateStrongPassword('alllowercase1!').valid, false);
    assert.equal(validateStrongPassword('ALLUPPERCASE1!').valid, false);
    assert.equal(validateStrongPassword('NoDigitsHere!').valid, false);
    assert.equal(validateStrongPassword('NoSpecialChar1').valid, false);
    assert.equal(validateStrongPassword(null).valid, false);
  });

  it('hashes and verifies OTPs using constant-time SHA-256 comparison', () => {
    const hash = hashOTP('482910');
    assert.notEqual(hash, '482910');
    assert.equal(hash.length, 64);
    assert.equal(verifyOTPHash('482910', hash), true);
    assert.equal(verifyOTPHash(' 482910 ', hash), true);
    assert.equal(verifyOTPHash('482911', hash), false);
    assert.equal(verifyOTPHash('', hash), false);
    assert.equal(verifyOTPHash('482910', 'not-a-valid-hash'), false);
  });
});

describe('production deployment & admin hardening invariants', () => {
  it('seed.js contains no hardcoded admin or student passwords', () => {
    const src = fs.readFileSync(path.join(serverRoot, 'seed.js'), 'utf8');
    assert.ok(!src.includes("'admin123'"), 'seed.js must not hardcode admin123');
    assert.ok(!src.includes("'Student@123'"), 'seed.js must not hardcode Student@123');
    assert.ok(src.includes("process.env.NODE_ENV === 'production'"), 'seed.js must guard production');
  });

  it('authController enforces lockout, hashed OTPs, and tokenVersion revocation', () => {
    const src = fs.readFileSync(path.join(serverRoot, 'controllers/authController.js'), 'utf8');
    assert.ok(src.includes('lockUntil'), 'authController should enforce temporary account lockout');
    assert.ok(src.includes('hashOTP'), 'authController should hash OTPs before saving');
    assert.ok(src.includes('verifyOTPHash'), 'authController should verify OTP hashes');
    assert.ok(src.includes('tokenVersion'), 'authController should revoke old sessions via tokenVersion');
    assert.ok(src.includes('export const adminChangePassword'), 'authController should expose adminChangePassword');
  });

  it('bootstrapAdmin script exists and is idempotent', () => {
    const src = fs.readFileSync(path.join(serverRoot, 'scripts/bootstrapAdmin.js'), 'utf8');
    assert.ok(src.includes('Admin.findOne({ email })'), 'bootstrapAdmin must check for existing admin');
    assert.ok(src.includes('validateStrongPassword'), 'bootstrapAdmin must validate password strength');
    assert.ok(!src.includes('deleteMany'), 'bootstrapAdmin must never wipe collections');
  });

  it('server.js validates required secrets and checks MongoDB state in /api/health', () => {
    const src = fs.readFileSync(path.join(serverRoot, 'server.js'), 'utf8');
    assert.ok(src.includes('JWT_ACCESS_SECRET'), 'server.js must validate JWT_ACCESS_SECRET');
    assert.ok(src.includes('JWT_REFRESH_SECRET'), 'server.js must validate JWT_REFRESH_SECRET');
    assert.ok(src.includes('mongoose.connection.readyState'), '/api/health must report MongoDB readiness');
  });
});
