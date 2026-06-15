import { GitHubContributionData } from "../../types/github";
import { CardShell } from "./shared/CardShell";
import { Stack } from "../layout/Stack";
import { ContributionGrid } from "./shared/ContributionGrid";
import { ActivitySummary } from "./shared/ActivitySummary";
import { ContributionCardSkeleton } from "./shared/CardSkeletons";
import { Trophy, Calendar } from "lucide-react";

interface ContributionCardProps {
  data?: GitHubContributionData | null;
  loading?: boolean;
  variant?: "default" | "elevated" | "minimal";
  className?: string;
  borderRadius?: number;
  squircle?: number;
  padding?: number;
  cardTheme?: "dark" | "light";
}

export function ContributionCard({
  data,
  loading = false,
  variant = "default",
  className,
  borderRadius,
  squircle,
  padding,
  cardTheme,
}: ContributionCardProps) {
  if (loading || !data) {
    return <ContributionCardSkeleton />;
  }

  // Find most active day for the summary
  let mostActiveDay = { count: 0, date: "" };
  data.weeks.forEach((week) => {
    week.days.forEach((day) => {
      if (day.count > mostActiveDay.count) {
        mostActiveDay = { count: day.count, date: day.date };
      }
    });
  });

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
        {/* Header Section */}
        <Stack gap="sm">
          <h3 className="text-muted-foreground text-sm font-semibold uppercase tracking-wider">
            Contributions
          </h3>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            {data.totalContributions.toLocaleString()} <span className="text-xl font-medium text-muted-foreground">total</span>
          </h2>
        </Stack>

        {/* Contribution Grid Section */}
        <div className="w-full overflow-hidden">
          {data.weeks.length > 0 ? (
            <ContributionGrid weeks={data.weeks} />
          ) : (
            <div className="py-8 text-center text-muted-foreground text-sm">
              No contribution data available.
            </div>
          )}
        </div>

        {/* Summary Section */}
        <Stack gap="sm" className="pt-2 border-t border-border/50">
          <ActivitySummary
            icon={<Calendar className="h-4 w-4" />}
            label="Most active day"
            value={mostActiveDay.date ? new Date(mostActiveDay.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : "N/A"}
          />
          <ActivitySummary
            icon={<Trophy className="h-4 w-4" />}
            label="Highest daily count"
            value={mostActiveDay.count}
          />
        </Stack>
      </Stack>
    </CardShell>
  );
}
