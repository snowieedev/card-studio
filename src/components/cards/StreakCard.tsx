import { GitHubStreakData } from "../../types/github";
import { CardShell } from "./shared/CardShell";
import { Stack } from "../layout/Stack";
import { MetricRow, Metric } from "./shared/MetricRow";
import { StreakTimeline } from "./shared/StreakTimeline";
import { StreakCardSkeleton } from "./shared/CardSkeletons";
import { Flame } from "lucide-react";

interface StreakCardProps {
  data?: GitHubStreakData | null;
  loading?: boolean;
  variant?: "default" | "elevated" | "minimal";
  className?: string;
  borderRadius?: number;
  squircle?: number;
  padding?: number;
  cardTheme?: "dark" | "light";
}

export function StreakCard({
  data,
  loading = false,
  variant = "default",
  className,
  borderRadius,
  squircle,
  padding,
  cardTheme,
}: StreakCardProps) {
  if (loading || !data) {
    return <StreakCardSkeleton />;
  }

  const isActive = data.currentStreak > 0;

  return (
    <CardShell
      variant={variant}
      className={className}
      borderRadius={borderRadius}
      squircle={squircle}
      padding={padding}
      cardTheme={cardTheme}
    >
      <Stack gap="xl">
        {/* Top: Current Streak Hero */}
        <Stack gap="sm">
          <div className="flex items-center gap-2 text-muted-foreground text-sm font-semibold uppercase tracking-wider">
            <Flame className="h-4 w-4 text-level-3" />
            <span>Current Streak</span>
          </div>
          <h2 className="text-5xl font-extrabold tracking-tight text-foreground">
            {data.currentStreak} <span className="text-2xl font-medium text-muted-foreground">days</span>
          </h2>
        </Stack>

        {/* Middle: Key Metrics */}
        <MetricRow className="py-2">
          <Metric label="Longest Streak" value={`${data.longestStreak} days`} />
          <Metric label="Total Contribs" value={data.totalContributions} />
        </MetricRow>

        {/* Bottom: Timeline */}
        {(data.streakStart && data.streakEnd) ? (
          <StreakTimeline
            startDate={data.streakStart}
            endDate={data.streakEnd}
            isActive={isActive}
          />
        ) : (
          <div className="pt-4 text-sm font-medium text-muted-foreground">
            No active streak yet. Get coding!
          </div>
        )}
      </Stack>
    </CardShell>
  );
}
