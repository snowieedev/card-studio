import { useGithubStore } from '../stores/githubStore';

export function useGithubRepos() {
  const repos = useGithubStore((state) => state.repos);
  const isLoading = useGithubStore((state) => state.isLoadingRepos);
  const error = useGithubStore((state) => state.error);

  return {
    repos,
    isLoading,
    error,
  };
}
