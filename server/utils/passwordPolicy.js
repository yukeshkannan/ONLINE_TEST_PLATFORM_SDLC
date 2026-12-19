import { createHash, timingSafeEqual } from 'node:crypto';

export const BCRYPT_ROUNDS = 12;

export const PASSWORD_POLICY_MESSAGE =
  'Password must be at least 8 characters long and include uppercase, lowercase, a number, and a special character.';

/**
 * Validates that an admin/trainer password meets production security standards.
 */
export const validateStrongPassword = (password) => {
  if (typeof password !== 'string') {
    return { valid: false, message: 'Password must be a string.' };
  }
  if (password.length < 8) {
    return { valid: false, message: PASSWORD_POLICY_MESSAGE };
  }
  if (password.length > 128) {
    return { valid: false, message: 'Password must not exceed 128 characters.' };
  }
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  if (!hasUpper || !hasLower || !hasDigit || !hasSpecial) {
    return { valid: false, message: PASSWORD_POLICY_MESSAGE };
  }

  return { valid: true, message: null };
};

/**
 * Produces a SHA-256 hex hash of a one-time verification code.
 */
export const hashOTP = (otp) => {
  return createHash('sha256').update(String(otp).trim()).digest('hex');
};

/**
 * Verifies a plaintext OTP against its stored SHA-256 hex hash in constant time.
 */
export const verifyOTPHash = (otp, storedHash) => {
  if (!otp || !storedHash || typeof storedHash !== 'string') {
    return false;
  }
  const computed = Buffer.from(hashOTP(otp), 'hex');
  const stored = Buffer.from(storedHash, 'hex');
  if (computed.length !== stored.length) {
    return false;
  }
  return timingSafeEqual(computed, stored);
};
