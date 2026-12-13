import {
  decodeReferralToken,
  encodeReferralCode,
  isValidUUID,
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
});
