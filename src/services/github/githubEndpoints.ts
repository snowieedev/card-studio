const BASE_URL = 'https://api.github.com';

export const githubEndpoints = {
  user: (username: string) => `${BASE_URL}/users/${username}`,
  repos: (username: string) => `${BASE_URL}/users/${username}/repos?per_page=100&sort=updated`,
};
