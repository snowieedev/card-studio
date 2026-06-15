import { HTMLAttributes } from "react";
import { cn } from "../../../lib/utils";
import { ContributionWeek } from "../../../types/github";
import { ContributionCell } from "./ContributionCell";

interface ContributionGridProps extends HTMLAttributes<HTMLDivElement> {
  weeks: ContributionWeek[];
}

export function ContributionGrid({ weeks, className, ...props }: ContributionGridProps) {
  // A standard GitHub grid is 7 rows (days) and N columns (weeks).
  // We use flex and map over columns to ensure exact column alignment.
  return (
    <div
      className={cn(
        "flex gap-1 overflow-hidden",
        className
      )}
      role="grid"
      aria-label="Contribution Graph"
      {...props}
    >
      {weeks.map((week, weekIndex) => (
        <div key={`week-${weekIndex}`} className="flex flex-col gap-1" role="row">
          {/* Ensure exactly 7 days. If the week is partial, we pad it with invisible cells or level 0 */}
          {Array.from({ length: 7 }).map((_, dayIndex) => {
            const day = week.days[dayIndex];
            if (!day) {
              return (
                <div key={`empty-${weekIndex}-${dayIndex}`} className="w-3 h-3 opacity-0 pointer-events-none" />
              );
            }
            return (
              <ContributionCell
                key={day.date}
                level={day.level}
                count={day.count}
                date={day.date}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
