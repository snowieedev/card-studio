import { useGithubStore } from '../stores/githubStore';

export function useGithubData() {
  const fetchUserData = useGithubStore((state) => state.fetchUserData);
  const clearData = useGithubStore((state) => state.clearData);
  const username = useGithubStore((state) => state.username);
  const error = useGithubStore((state) => state.error);
  const rateLimit = useGithubStore((state) => state.rateLimit);

  return {
    fetchUserData,
    clearData,
    username,
    error,
    rateLimit,
  };
}
