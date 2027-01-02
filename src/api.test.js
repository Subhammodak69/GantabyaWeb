import {
  decodeReferralToken,
  encodeReferralCode,
  fetchPackages,
  fetchRecommendedPackages,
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

  test('uses default variant sale and list prices when package prices are omitted', async () => {
    const originalFetch = global.fetch;
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        data: [{
          id: 'discounted-trip',
          slug: 'discounted-trip',
          title: 'Discounted Trip',
          tour_code: 'TP-2',
          type: 'DOMESTIC',
          default_variant: {
            selling_price: 65000,
            list_price: 100000,
            currency: 'INR',
          },
        }],
      }),
    });

    try {
      const response = await fetchPackages();
      expect(response.items[0]).toMatchObject({
        starting_price: 65000,
        selling_price: 65000,
        list_price: 100000,
        currency: 'INR',
      });
    } finally {
      global.fetch = originalFetch;
    }
  });

  test('fetches recommendations using the visitor and current package context', async () => {
    const originalFetch = global.fetch;
    const visitor = '550e8400-e29b-41d4-a716-446655440000';
    document.cookie = `gantabyaa_visitor_id=${visitor}; Path=/`;
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        data: [{
          id: 'recommended-trip',
          slug: 'recommended-trip',
          title: 'Recommended Trip',
          tour_code: 'TP-1',
          type: 'DOMESTIC',
          destination_name: 'Himachal',
          duration: '4N | 5D',
          selling_price: 2299,
        }],
      }),
    });

    try {
      const packages = await fetchRecommendedPackages({ currentSlug: 'current-trip', limit: 3 });
      const requestedUrl = new URL(global.fetch.mock.calls[0][0], window.location.origin);

      expect(requestedUrl.pathname).toBe('/api/v1/tour-packages/recommendations');
      expect(requestedUrl.searchParams.get('visitor_id')).toBe(visitor);
      expect(requestedUrl.searchParams.get('current_slug')).toBe('current-trip');
      expect(requestedUrl.searchParams.get('limit')).toBe('3');
      expect(packages[0]).toMatchObject({
        slug: 'recommended-trip',
        destination: 'Himachal',
        duration: '4N | 5D',
        selling_price: 2299,
      });
    } finally {
      global.fetch = originalFetch;
      document.cookie = 'gantabyaa_visitor_id=; Max-Age=0; Path=/';
    }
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
