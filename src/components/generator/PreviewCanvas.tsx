import { useMemo, useState, lazy, Suspense } from "react";
import { Search, AlertCircle, WifiOff, FolderMinus, ShieldAlert } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "../ui/button";
import { useGeneratorStore } from "../../stores/generatorStore";
import { useGithubStore } from "../../stores/githubStore";
import { getMockContributionsForUser, getMockStreakForUser } from "../../utils/mockData";
import { 
  ProfileCardSkeleton, 
  TopRepositoryCardSkeleton, 
  ContributionCardSkeleton, 
  StreakCardSkeleton 
} from "../cards/shared/CardSkeletons";

const ProfileCard = lazy(() => import("../cards/ProfileCard").then(m => ({ default: m.ProfileCard })));
const TopRepositoryCard = lazy(() => import("../cards/TopRepositoryCard").then(m => ({ default: m.TopRepositoryCard })));
const ContributionCard = lazy(() => import("../cards/ContributionCard").then(m => ({ default: m.ContributionCard })));
const StreakCard = lazy(() => import("../cards/StreakCard").then(m => ({ default: m.StreakCard })));

interface ErrorStateProps {
  icon: React.ReactNode;
  title: string;
  message: string;
  actionLabel: string;
  onAction: () => void;
  isDestructive?: boolean;
}

function ErrorState({ icon, title, message, actionLabel, onAction, isDestructive = false }: ErrorStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col items-center justify-center p-8 text-center max-w-sm mx-auto select-none"
    >
      <div className={`w-12 h-12 flex items-center justify-center rounded-2xl mb-4 shadow-sm ${
        isDestructive 
          ? "bg-destructive/10 text-destructive border border-destructive/20" 
          : "bg-muted text-muted-foreground border border-border"
      }`}>
        {icon}
      </div>
      <h3 className="text-base font-semibold text-foreground mb-1.5">{title}</h3>
      <p className="text-muted-foreground text-xs leading-relaxed mb-5">{message}</p>
      <Button
        onClick={onAction}
        variant={isDestructive ? "destructive" : "secondary"}
        size="sm"
        className="gap-2 text-xs rounded-xl"
      >
        {actionLabel}
      </Button>
    </motion.div>
  );
}

export function PreviewCanvas() {
  const { selectedCard, setCardNode, cardTheme, scale } = useGeneratorStore();
  const { 
    profile, 
    repos, 
    contributions,
    streak,
    isLoadingProfile, 
    isLoadingRepos, 
    isLoadingContributions,
    username, 
    error,
    fetchUserData,
    clearData
  } = useGithubStore();

  const [zoom, setZoom] = useState(1.0);

  const isSearching = isLoadingProfile || isLoadingRepos || isLoadingContributions;
  const hasSearched = !!username;



  const topRepo = useMemo(() => {
    if (!repos || repos.length === 0) return null;
    return repos.reduce((prev, current) => 
      (prev.stars > current.stars) ? prev : current
    );
  }, [repos]);

  const handleRetry = () => {
    if (username) {
      fetchUserData(username);
    }
  };

  const renderContent = () => {
    // 1. Loading Skeletons with Animated Shimmer (Pulse)
    if (isSearching) {
      return (
        <motion.div
          key="loading"
          initial={{ opacity: 0.5 }}
          animate={{ opacity: [0.5, 0.8, 0.5] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
          className="w-full flex justify-center"
        >
          {selectedCard === 'profile' && <ProfileCardSkeleton />}
          {selectedCard === 'repository' && <TopRepositoryCardSkeleton />}
          {selectedCard === 'contributions' && <ContributionCardSkeleton />}
          {selectedCard === 'streak' && <StreakCardSkeleton />}
        </motion.div>
      );
    }

    // 2. Error States from API
    if (error) {
      if (error.code === 404) {
        return (
          <ErrorState
            key="error-404"
            icon={<Search className="w-5 h-5" />}
            title="User Not Found"
            message={error.message || "We couldn't find any GitHub user matching that name. Double-check spelling."}
            actionLabel="Search Another User"
            onAction={clearData}
          />
        );
      }
      
      if (error.code === 403) {
        return (
          <ErrorState
            key="error-403"
            icon={<ShieldAlert className="w-5 h-5" />}
            title="Rate Limit Exceeded"
            message={error.message || "You have hit GitHub's public API rate limits. Please try again in a few minutes."}
            actionLabel="Retry Request"
            onAction={handleRetry}
            isDestructive
          />
        );
      }

      if (error.code === 0) {
        return (
          <ErrorState
            key="error-network"
            icon={<WifiOff className="w-5 h-5" />}
            title="Network Error"
            message="Unable to connect to GitHub. Please check your internet connection and try again."
            actionLabel="Retry Connection"
            onAction={handleRetry}
            isDestructive
          />
        );
      }

      return (
        <ErrorState
          key="error-fallback"
          icon={<AlertCircle className="w-5 h-5" />}
          title={error.title || "Request Failed"}
          message={error.message || "An unexpected error occurred while communicating with the GitHub API."}
          actionLabel="Try Again"
          onAction={handleRetry}
          isDestructive
        />
      );
    }

    // 3. Initial state before search
    if (!hasSearched) {
      return (
        <motion.div
          key="no-user"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.2 }}
          className="text-center p-8 select-none flex flex-col items-center max-w-xs"
        >
          <div className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center mb-3.5 border border-border/40">
            <Search className="w-4 h-4 text-muted-foreground/80" />
          </div>
          <h3 className="text-sm font-semibold text-foreground mb-1">Enter a GitHub username to begin crafting.</h3>
          <p className="text-xs text-muted-foreground/80 leading-normal">
            Design stunning, premium coder profiles, contribution grids, repository highlights, and streak cards instantly.
          </p>
        </motion.div>
      );
    }

    // 4. Case-Specific Empty States (Valid User but empty data)
    if (selectedCard === "repository" && (!repos || repos.length === 0)) {
      return (
        <ErrorState
          key="empty-repos"
          icon={<FolderMinus className="w-5 h-5" />}
          title="No Repositories Found"
          message="This user does not have any public repositories. We cannot generate a repository card."
          actionLabel="Choose Profile Card"
          onAction={clearData}
        />
      );
    }

    if ((selectedCard === "contributions" || selectedCard === "streak") && profile?.publicRepos === 0) {
      return (
        <ErrorState
          key="empty-contributions"
          icon={<AlertCircle className="w-5 h-5" />}
          title="No Contribution History"
          message="This account has no public repositories or contribution history recorded."
          actionLabel="Try Another Profile"
          onAction={clearData}
        />
      );
    }

    // 5. Normal Card Preview Renders
    let cardComponent = null;

    if (selectedCard === 'profile') {
      cardComponent = (
        <Suspense fallback={<ProfileCardSkeleton />}>
          <ProfileCard profile={profile} />
        </Suspense>
      );
    } else if (selectedCard === 'repository') {
      cardComponent = (
        <Suspense fallback={<TopRepositoryCardSkeleton />}>
          <TopRepositoryCard repo={topRepo} />
        </Suspense>
      );
    } else if (selectedCard === 'contributions') {
      cardComponent = (
        <Suspense fallback={<ContributionCardSkeleton />}>
          <ContributionCard data={contributions || getMockContributionsForUser(username)} />
        </Suspense>
      );
    } else if (selectedCard === 'streak') {
      cardComponent = (
        <Suspense fallback={<StreakCardSkeleton />}>
          <StreakCard data={streak || getMockStreakForUser(username, contributions?.totalContributions || 0)} />
        </Suspense>
      );
    }

    return (
      <motion.div
        key={`${selectedCard}-${username}`}
        initial={{ opacity: 0, scale: 0.95, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -8 }}
        transition={{ type: "spring", stiffness: 350, damping: 24 }}
        whileHover={{ y: -4, transition: { duration: 0.2 } }}
        whileTap={{ scale: 0.98 }}
        className="w-full flex justify-center"
      >
        {cardComponent}
      </motion.div>
    );
  };

  const finalScale = zoom * scale;

  return (
    <div className="flex-1 w-full bg-muted/30 border border-border/80 rounded-[32px] relative flex flex-col items-center justify-center p-8 overflow-hidden min-h-[400px] lg:h-full shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]">
      {/* Top Left Preview Title */}
      <div className="absolute top-4 left-6 text-[10px] font-bold tracking-widest text-muted-foreground/50 select-none">
        PREVIEW
      </div>

      {/* Card Wrapper with Local Card Theme Class Override */}
      <div 
        ref={setCardNode} 
        style={{ 
          transform: `scale(${finalScale})`, 
          transformOrigin: "center center"
        }}
        className={`w-full max-w-[448px] flex items-center justify-center transition-transform duration-250 ${cardTheme} select-none`}
      >
        <AnimatePresence mode="wait">
          {renderContent()}
        </AnimatePresence>
      </div>

      {/* Zoom Controls */}
      <div className="absolute bottom-4 right-4 flex items-center gap-1.5 p-1 bg-muted border border-border/60 rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.08)] select-none">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}
          className="w-7 h-7 rounded-full text-muted-foreground hover:text-foreground"
          aria-label="Zoom out"
        >
          -
        </Button>
        <span className="text-[10px] font-bold text-muted-foreground px-1 select-none min-w-[28px] text-center">
          {Math.round(zoom * 100)}%
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setZoom((z) => Math.min(1.5, z + 0.1))}
          className="w-7 h-7 rounded-full text-muted-foreground hover:text-foreground"
          aria-label="Zoom in"
        >
          +
        </Button>
      </div>
    </div>
  );
}
