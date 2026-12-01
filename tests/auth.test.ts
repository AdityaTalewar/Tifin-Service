import { describe, expect, it } from 'vitest';
import {
  checkAuthRateLimit,
  hashPassword,
  revokeAccessToken,
  signAccessToken,
  validateEmail,
  validateName,
  validatePassword,
  verifyAccessToken,
  verifyPassword,
} from '../server/auth';

describe('authentication cryptography and validation', () => {
  it('validates and normalizes emails', () => {
    expect(validateEmail('  Ananya@Example.COM ').valid).toBe(true);
    expect(validateEmail('  Ananya@Example.COM ').normalized).toBe('ananya@example.com');
    expect(validateEmail('not-an-email').valid).toBe(false);
    expect(validateEmail(null).valid).toBe(false);
  });

  it('enforces password complexity requirements', () => {
    expect(validatePassword('Tiffin2026').valid).toBe(true);
    expect(validatePassword('short1').valid).toBe(false);
    expect(validatePassword('onlyletters').valid).toBe(false);
    expect(validatePassword('123456789').valid).toBe(false);
  });

  it('validates user names cleanly', () => {
    const res = validateName('  Priya   Deshmukh ');
    expect(res.valid).toBe(true);
    expect(res.normalized).toBe('Priya Deshmukh');
    expect(validateName('A').valid).toBe(false);
  });

  it('hashes passwords with unique per-user salts and verifies via timingSafeEqual', () => {
    const hashA = hashPassword('SpiceBox99');
    const hashB = hashPassword('SpiceBox99');
    expect(hashA).not.toBe(hashB);
    expect(verifyPassword('SpiceBox99', hashA)).toBe(true);
    expect(verifyPassword('WrongPass99', hashA)).toBe(false);
    expect(verifyPassword('SpiceBox99', 'corrupted')).toBe(false);
  });

  it('signs, verifies, rejects tampered tokens, and supports revocation', () => {
    const { token, payload } = signAccessToken({ id: 'usr_123', email: 'test@gharana.test' });
    const verified = verifyAccessToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.sub).toBe('usr_123');
    expect(verified?.email).toBe('test@gharana.test');

    // Tamper signature
    const parts = token.split('.');
    const tampered = `${parts[0]}.${parts[1]}.invalid_signature`;
    expect(verifyAccessToken(tampered)).toBeNull();

    // Expired token
    const expired = signAccessToken({ id: 'usr_123', email: 'test@gharana.test' }, -10);
    expect(verifyAccessToken(expired.token)).toBeNull();

    // Revocation
    revokeAccessToken(payload.jti);
    expect(verifyAccessToken(token)).toBeNull();
  });

  it('enforces per-key rate limits', () => {
    const key = `test-bucket-${Date.now()}`;
    expect(checkAuthRateLimit(key, 2, 60_000)).toBe(true);
    expect(checkAuthRateLimit(key, 2, 60_000)).toBe(true);
    expect(checkAuthRateLimit(key, 2, 60_000)).toBe(false);
  });
});
