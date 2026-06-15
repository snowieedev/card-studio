import { useGithubStore } from '../stores/githubStore';

export function useGithubProfile() {
  const profile = useGithubStore((state) => state.profile);
  const isLoading = useGithubStore((state) => state.isLoadingProfile);
  const error = useGithubStore((state) => state.error);

  return {
    profile,
    isLoading,
    error,
  };
}
