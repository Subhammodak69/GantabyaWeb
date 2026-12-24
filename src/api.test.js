import {
  decodeReferralToken,
  encodeReferralCode,
  isValidUUID,
  refreshAccessToken,
  refreshSession,
} from './api';

describe('web API helpers', () => {
  test('validates UUIDs and rejects malformed identifiers', () => {
    expect(isValidUUID('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
    expect(isValidUUID('not-a-uuid')).toBe(false);
  });

  test('round-trips referral codes through URL-safe encoding', () => {
    const code = 'GANTABYA-2026';
    expect(decodeReferralToken(encodeReferralCode(code))).toBe(code);
  });

  test('skips an anonymous session refresh in production', async () => {
    const originalNodeEnv = process.env.NODE_ENV;
    const originalFetch = global.fetch;
    process.env.NODE_ENV = 'production';
    global.fetch = jest.fn();
    window.localStorage.clear();

    try {
      await expect(refreshAccessToken()).rejects.toThrow('AUTH_SESSION_MISSING');
      expect(global.fetch).not.toHaveBeenCalled();
    } finally {
      process.env.NODE_ENV = originalNodeEnv;
      global.fetch = originalFetch;
      window.localStorage.clear();
    }
  });

  test('anonymous bootstrap stays anonymous without a refresh request', async () => {
    const originalFetch = global.fetch;
    global.fetch = jest.fn();
    window.localStorage.clear();

    try {
      await expect(refreshSession()).resolves.toBe(false);
      expect(global.fetch).not.toHaveBeenCalled();
    } finally {
      global.fetch = originalFetch;
      window.localStorage.clear();
    }
  });
});
