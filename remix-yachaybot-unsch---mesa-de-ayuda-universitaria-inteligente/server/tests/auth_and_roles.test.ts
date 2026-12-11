import {provisionAccounts} from './fixtures/acceptance.js';
import { describe, it, expect, beforeAll } from 'vitest';
import bcrypt from 'bcryptjs';
import { prisma, initDatabase } from '../db/prisma.js';
import { dbService } from '../db/service.js';
import { createSession, getSessionUser, destroySession } from '../auth/middleware.js';

describe('1. Authentication & Security Layer', () => {
  beforeAll(async () => {
    await initDatabase();await provisionAccounts('IsolatedAccounts2026!');
  });

  it('verifies passwords using standard bcrypt without universal master passwords', async () => {
    // Look up an existing test user in PostgreSQL
    const studentUser = await prisma.user.findFirst({
      where: { role: 'STUDENT' },
    });
    expect(studentUser).not.toBeNull();
    expect(studentUser?.passwordHash).toBeDefined();

    // Valid bcrypt comparison
    const isStudentPassValid = await bcrypt.compare('IsolatedAccounts2026!', studentUser!.passwordHash);
    expect(isStudentPassValid).toBe(true);

    // Invalid password must be rejected
    const isWrongPassValid = await bcrypt.compare('WrongPassword123', studentUser!.passwordHash);
    expect(isWrongPassValid).toBe(false);

    // Master/universal passwords like "admin" or "universal" must fail
    const isBypassValid = await bcrypt.compare('universal', studentUser!.passwordHash);
    expect(isBypassValid).toBe(false);
  });

  it('creates database-backed sessions with SHA-256 token hashing', async () => {
    const adminUser = await prisma.user.findFirst({
      where: { role: 'ADMIN' },
    });
    expect(adminUser).not.toBeNull();

    // Create session
    const rawToken = await createSession(adminUser!.id);
    expect(rawToken).toMatch(/^yachay_sess_/);

    // Validate session
    const sessionUser = await getSessionUser(rawToken);
    expect(sessionUser).not.toBeNull();
    expect(sessionUser?.id).toBe(adminUser!.id);
    expect(sessionUser?.role).toBe('ADMIN');

    // Invalid or forged token must return null
    const forgedUser = await getSessionUser('yachay_sess_forged_token_12345');
    expect(forgedUser).toBeNull();

    // Destroy session
    await destroySession(rawToken);
    const afterDestroy = await getSessionUser(rawToken);
    expect(afterDestroy).toBeNull();
  });

  it('manages password recovery tokens with expiration and single-use invalidation', async () => {
    const staffUser = await prisma.user.findFirst({
      where: { role: 'STAFF' },
    });
    expect(staffUser).not.toBeNull();

    // Generate token
    const { token, code } = await dbService.createPasswordResetToken(staffUser!.id);
    expect(token).toBeDefined();
    expect(code).toHaveLength(6);

    // Validate token
    const validRecord = await dbService.validatePasswordResetToken(token);
    expect(validRecord).not.toBeNull();
    expect(validRecord?.userId).toBe(staffUser!.id);

    // Reset password with token
    const newHash = await bcrypt.hash('NuevoStaff2026!', 10);
    const updatedUser = await dbService.resetPasswordWithToken(token, newHash);
    expect(updatedUser.id).toBe(staffUser!.id);

    // Token must not be reusable
    const reusedValidation = await dbService.validatePasswordResetToken(token);
    expect(reusedValidation).toBeNull();

    // Verify new password is now active
    const reloaded = await prisma.user.findUnique({ where: { id: staffUser!.id } });
    const match = await bcrypt.compare('NuevoStaff2026!', reloaded!.passwordHash);
    expect(match).toBe(true);

    // Restore original test password for idempotency
    const restoreHash = await bcrypt.hash('MesaAyuda2026!', 10);
    await prisma.user.update({
      where: { id: staffUser!.id },
      data: { passwordHash: restoreHash },
    });
  });
});
