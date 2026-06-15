import { useEffect, useMemo, lazy, Suspense } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useGithubStore } from "../stores/githubStore";
import { getMockContributionsForUser, getMockStreakForUser } from "../utils/mockData";
import { useSeo } from "../hooks/useSeo";
import { Loader2, AlertCircle } from "lucide-react";
import { 
  ProfileCardSkeleton, 
  TopRepositoryCardSkeleton, 
  ContributionCardSkeleton, 
  StreakCardSkeleton 
} from "../components/cards/shared/CardSkeletons";

const ProfileCard = lazy(() => import("../components/cards/ProfileCard").then(m => ({ default: m.ProfileCard })));
const TopRepositoryCard = lazy(() => import("../components/cards/TopRepositoryCard").then(m => ({ default: m.TopRepositoryCard })));
const ContributionCard = lazy(() => import("../components/cards/ContributionCard").then(m => ({ default: m.ContributionCard })));
const StreakCard = lazy(() => import("../components/cards/StreakCard").then(m => ({ default: m.StreakCard })));

export function CardEmbedPage() {
  const { cardType } = useParams<{ cardType: string }>();
  const [searchParams] = useSearchParams();
  const username = searchParams.get("user") || "";
  const queryTheme = searchParams.get("theme") || "dark";

  const {
    profile,
    repos,
    isLoadingProfile,
    isLoadingRepos,
    error,
    fetchUserData,
  } = useGithubStore();

  useEffect(() => {
    if (username.trim()) {
      fetchUserData(username.trim());
    }
  }, [username, fetchUserData]);

  // Handle SEO parameters for the embed route
  useSeo({
    title: username 
      ? `${cardType ? cardType.charAt(0).toUpperCase() + cardType.slice(1) : "GitHub"} Card for ${username}` 
      : "GitHub Card Studio",
    description: username 
      ? `Check out the customized GitHub ${cardType} card for ${username} on GitHub Card Studio.`
      : "Generate and embed beautiful developer cards for GitHub profiles.",
    username: username || undefined,
  });

  const isSearching = isLoadingProfile || isLoadingRepos;

  const topRepo = useMemo(() => {
    if (!repos || repos.length === 0) return null;
    return repos.reduce((prev, current) => 
      (prev.stars > current.stars) ? prev : current
    );
  }, [repos]);

  const renderCard = () => {
    if (!username) {
      return (
        <div className="text-center p-8 bg-card border border-border/50 rounded-3xl w-full max-w-sm">
          <AlertCircle className="w-10 h-10 mx-auto mb-4 text-destructive" />
          <p className="font-bold text-foreground">Missing Username</p>
          <p className="text-sm text-muted-foreground mt-2">
            Please append "?user=username" to your URL query params.
          </p>
        </div>
      );
    }

    if (isSearching) {
      return (
        <div className="flex flex-col items-center justify-center p-12 bg-card border border-border/50 rounded-3xl w-full max-w-md shadow-sm">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground mb-4" />
          <p className="text-sm text-muted-foreground font-medium animate-pulse">
            Fetching GitHub data...
          </p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center p-8 bg-card border border-border/50 rounded-3xl w-full max-w-md">
          <AlertCircle className="w-10 h-10 mx-auto mb-4 text-destructive" />
          <p className="font-bold text-foreground">{error.title || "Failed to Load"}</p>
          <p className="text-sm text-muted-foreground mt-2">{error.message}</p>
        </div>
      );
    }

    if (!profile) return null;

    if (cardType === "profile") {
      return (
        <Suspense fallback={<ProfileCardSkeleton />}>
          <ProfileCard profile={profile} />
        </Suspense>
      );
    }

    if (cardType === "repository") {
      if (!repos || repos.length === 0) {
        return (
          <div className="text-center p-8 bg-card border border-border/50 rounded-3xl w-full max-w-md">
            <AlertCircle className="w-10 h-10 mx-auto mb-4 text-muted-foreground" />
            <p className="font-bold text-foreground">No Repositories</p>
            <p className="text-sm text-muted-foreground mt-2">
              This user has no public repositories to generate a card.
            </p>
          </div>
        );
      }
      return (
        <Suspense fallback={<TopRepositoryCardSkeleton />}>
          <TopRepositoryCard repo={topRepo} />
        </Suspense>
      );
    }

    if (cardType === "contributions") {
      const contributions = getMockContributionsForUser(username);
      return (
        <Suspense fallback={<ContributionCardSkeleton />}>
          <ContributionCard data={contributions} />
        </Suspense>
      );
    }

    if (cardType === "streak") {
      const contributions = getMockContributionsForUser(username);
      const streak = getMockStreakForUser(username, contributions.totalContributions);
      return (
        <Suspense fallback={<StreakCardSkeleton />}>
          <StreakCard data={streak} />
        </Suspense>
      );
    }

    return (
      <div className="text-center p-8 bg-card border border-border/50 rounded-3xl w-full max-w-sm">
        <p className="font-bold text-foreground">Invalid Card Type</p>
        <p className="text-sm text-muted-foreground mt-2">
          Available types: profile, repository, contributions, streak.
        </p>
      </div>
    );
  };

  const isDark = queryTheme === "dark" || queryTheme === "system";
  const themeClass = isDark ? "dark bg-[#09090b]" : "light bg-[#ffffff]";

  return (
    <div className={`min-h-screen flex items-center justify-center p-6 ${themeClass} text-foreground`}>
      <div className="w-full max-w-[448px] flex justify-center items-center">
        {renderCard()}
      </div>
    </div>
  );
}
