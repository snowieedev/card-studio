export interface RetryOptions {
  maxRetries?: number;
  baseDelay?: number;
}

const DEFAULT_OPTIONS: Required<RetryOptions> = {
  maxRetries: 3,
  baseDelay: 1000,
};

/**
 * Wraps native fetch with exponential backoff retry logic.
 * Retries only on network failures or 5xx server errors.
 * Does NOT retry on 4xx errors (e.g., 404 Not Found, 403 Rate Limited).
 */
export async function fetchWithRetry(
  input: RequestInfo | URL,
  init?: RequestInit,
  options: RetryOptions = {}
): Promise<Response> {
  const config = { ...DEFAULT_OPTIONS, ...options };
  let attempt = 0;

  while (attempt < config.maxRetries) {
    try {
      const response = await fetch(input, init);

      // Do not retry on client errors (4xx) like 404 or 403
      if (response.status >= 400 && response.status < 500) {
        return response; // Let caller or API layer handle the 4xx
      }

      // If success or other non-5xx, return immediately
      if (response.status < 500) {
        return response;
      }

      // If it's a 5xx error, throw to trigger a retry
      throw new Error(`GitHub API Server error: ${response.status}`);
    } catch (error) {
      attempt++;
      if (attempt >= config.maxRetries) {
        throw error;
      }

      // Exponential backoff calculation
      const delay = config.baseDelay * Math.pow(2, attempt - 1);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw new Error('Maximum retries exceeded');
}
