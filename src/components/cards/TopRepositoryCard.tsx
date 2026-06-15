import { Star, GitFork, ExternalLink, BookOpen } from "lucide-react";
import { GitHubRepo } from "../../types/github";
import { CardShell } from "./shared/CardShell";
import { RepoMetric } from "./shared/RepoMetric";
import { LanguageBadge } from "./shared/LanguageBadge";
import { Stack } from "../layout/Stack";
import { TopRepositoryCardSkeleton } from "./shared/CardSkeletons";

interface TopRepositoryCardProps {
  repo?: GitHubRepo | null;
  loading?: boolean;
  variant?: "default" | "elevated" | "minimal";
  className?: string;
  borderRadius?: number;
  squircle?: number;
  padding?: number;
  cardTheme?: "dark" | "light";
}

export function TopRepositoryCard({
  repo,
  loading = false,
  variant = "default",
  className,
  borderRadius,
  squircle,
  padding,
  cardTheme,
}: TopRepositoryCardProps) {
  if (loading || !repo) {
    return <TopRepositoryCardSkeleton />;
  }

  return (
    <CardShell
      variant={variant}
      className={className}
      borderRadius={borderRadius}
      squircle={squircle}
      padding={padding}
      cardTheme={cardTheme}
    >
      <Stack gap="xl" className="h-full justify-between">
        <Stack gap="lg">
          {/* Top: Name & Description */}
          <Stack gap="sm">
            <div className="flex items-start gap-2">
              <BookOpen className="h-5 w-5 text-muted-foreground shrink-0 mt-1" />
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground break-words">
                {repo.name}
              </h3>
            </div>
            {repo.description && (
              <p className="text-muted-foreground text-sm sm:text-base leading-relaxed line-clamp-2">
                {repo.description}
              </p>
            )}
          </Stack>

          {/* Middle: Metrics */}
          <Stack direction="row" gap="lg" wrap align="center">
            {repo.language && (
              <LanguageBadge language={repo.language} />
            )}
            <RepoMetric
              icon={<Star className="h-4 w-4" />}
              label="Stars"
              value={repo.stars.toLocaleString()}
            />
            <RepoMetric
              icon={<GitFork className="h-4 w-4" />}
              label="Forks"
              value={repo.forks.toLocaleString()}
            />
          </Stack>
        </Stack>

        {/* Bottom: Link Area */}
        <div className="pt-2">
          <a
            href={repo.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors group"
          >
            <span className="truncate max-w-[200px] sm:max-w-xs border-b border-transparent group-hover:border-foreground transition-colors">
              github.com/{new URL(repo.repoUrl).pathname.split('/').slice(1, 3).join('/')}
            </span>
            <ExternalLink className="h-3.5 w-3.5 opacity-70 group-hover:opacity-100 transition-opacity" />
          </a>
        </div>
      </Stack>
    </CardShell>
  );
}
