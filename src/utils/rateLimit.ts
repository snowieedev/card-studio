import { RateLimitInfo } from '../types/github';

/**
 * Extracts standard GitHub rate limit headers from a native fetch Response.
 * @param headers The headers object from the Response
 * @returns RateLimitInfo object or null if headers are missing
 */
export function extractRateLimit(headers: Headers): RateLimitInfo | null {
  const limit = headers.get('X-RateLimit-Limit');
  const remaining = headers.get('X-RateLimit-Remaining');
  const reset = headers.get('X-RateLimit-Reset');

  if (limit && remaining && reset) {
    return {
      limit: parseInt(limit, 10),
      remaining: parseInt(remaining, 10),
      reset: parseInt(reset, 10),
    };
  }

  return null;
}
