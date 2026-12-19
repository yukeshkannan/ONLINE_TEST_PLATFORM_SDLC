import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import Admin from '../models/Admin.js';
import { BCRYPT_ROUNDS, validateStrongPassword } from '../utils/passwordPolicy.js';

dotenv.config();

/**
 * Idempotently provisions the initial production administrator account from
 * environment variables. Never deletes existing records or overwrites an
 * existing admin password.
 */
export const bootstrapAdminFromEnv = async ({ logger = console } = {}) => {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  const name = (process.env.ADMIN_NAME || 'System Administrator').trim();
  const department = (process.env.ADMIN_DEPARTMENT || 'Administration').trim();
  const categoryMode = process.env.ADMIN_CATEGORY_MODE === 'institute' ? 'institute' : 'college';
  const mustChangePassword = process.env.ADMIN_MUST_CHANGE_PASSWORD === 'true';

  if (!email || !password) {
    return { status: 'skipped', reason: 'ADMIN_EMAIL or ADMIN_PASSWORD not configured.' };
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    throw new Error(`Invalid ADMIN_EMAIL format: ${email}`);
  }

  const existing = await Admin.findOne({ email });
  if (existing) {
    logger.log(`[AdminBootstrap] Admin account already exists for ${email}. Skipping creation.`);
    return { status: 'exists', email };
  }

  const policyCheck = validateStrongPassword(password);
  if (!policyCheck.valid) {
    throw new Error(`[AdminBootstrap] ADMIN_PASSWORD rejected: ${policyCheck.message}`);
  }

  const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
  await Admin.create({
    name,
    email,
    password: hashedPassword,
    department,
    categoryMode,
    role: 'admin',
    mustChangePassword,
    passwordChangedAt: new Date()
  });

  logger.log(`[AdminBootstrap] Provisioned initial admin account for ${email}.`);
  return { status: 'created', email };
};

const runCli = async () => {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('[AdminBootstrap] MONGODB_URI environment variable is required.');
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });
    const result = await bootstrapAdminFromEnv();
    if (result.status === 'skipped') {
      console.error(`[AdminBootstrap] ${result.reason}`);
      process.exitCode = 1;
    }
  } catch (err) {
    console.error(err.message || err);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close(false).catch(() => {});
  }
};

const isDirectExecution = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectExecution) {
  runCli().catch((err) => {
    console.error('[AdminBootstrap] Fatal error:', err.message || err);
    process.exit(1);
  });
}
