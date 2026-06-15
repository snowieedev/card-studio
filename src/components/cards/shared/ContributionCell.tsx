import { HTMLAttributes, useState } from "react";
import { cn } from "../../../lib/utils";
import { ContributionLevel } from "../../../types/github";

interface ContributionCellProps extends HTMLAttributes<HTMLDivElement> {
  level: ContributionLevel;
  date?: string;
  count?: number;
}

export function ContributionCell({ level, date, count, className, ...props }: ContributionCellProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  // We map the level prop to our new semantic CSS variables
  const getBackgroundColor = (level: ContributionLevel) => {
    switch (level) {
      case 1: return "var(--level-1)";
      case 2: return "var(--level-2)";
      case 3: return "var(--level-3)";
      case 4: return "var(--level-4)";
      case 0:
      default:
        return "var(--level-0)";
    }
  };

  return (
    <div
      className="relative flex"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      onFocus={() => setShowTooltip(true)}
      onBlur={() => setShowTooltip(false)}
      tabIndex={0}
      role="gridcell"
      aria-label={`${count || 0} contributions on ${date || "unknown date"}`}
    >
      <div
        className={cn(
          "w-3 h-3 rounded-sm transition-colors duration-300 ring-1 ring-inset ring-black/5 dark:ring-white/5",
          className
        )}
        style={{ backgroundColor: getBackgroundColor(level) }}
        {...props}
      />
      {showTooltip && date && (
        <div className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 z-10 px-2 py-1 bg-foreground text-background text-xs font-medium rounded shadow-lg whitespace-nowrap pointer-events-none">
          {count === 0 ? "No" : count} contributions on {new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-foreground" />
        </div>
      )}
    </div>
  );
}
