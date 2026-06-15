import { GithubError } from '../../types/github';

export class GithubApiError extends Error {
  public code: number;
  public title: string;

  constructor(code: number, title: string, message: string) {
    super(message);
    this.name = 'GithubApiError';
    this.code = code;
    this.title = title;
  }

  toUIError(): GithubError {
    return {
      code: this.code,
      title: this.title,
      message: this.message,
    };
  }
}

export function handleGithubError(status: number): GithubApiError {
  switch (status) {
    case 404:
      return new GithubApiError(
        404,
        'User Not Found',
        'We could not find a GitHub user with that username. Please check the spelling and try again.'
      );
    case 403:
      return new GithubApiError(
        403,
        'Rate Limited',
        "You've hit the GitHub API rate limit. Please wait a bit before trying again."
      );
    case 401:
      return new GithubApiError(
        401,
        'Unauthorized',
        'Authentication failed. If using a token, ensure it is valid.'
      );
    default:
      return new GithubApiError(
        status,
        'API Error',
        `An unexpected error occurred while communicating with GitHub (Status: ${status}).`
      );
  }
}

export function createNetworkError(): GithubApiError {
  return new GithubApiError(
    0,
    'Network Error',
    'Please check your internet connection and try again.'
  );
}
