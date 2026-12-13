import {
  decodeReferralToken,
  encodeReferralCode,
  isValidUUID,
  refreshAccessToken,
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

  test('skips an anonymous session refresh in development', async () => {
    const originalNodeEnv = process.env.NODE_ENV;
    const originalFetch = global.fetch;
    process.env.NODE_ENV = 'development';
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
});
