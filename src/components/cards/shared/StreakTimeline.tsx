import { HTMLAttributes } from "react";
import { cn } from "../../../lib/utils";

interface StreakTimelineProps extends HTMLAttributes<HTMLDivElement> {
  startDate: string;
  endDate: string;
  isActive?: boolean;
}

export function StreakTimeline({ startDate, endDate, isActive = true, className, ...props }: StreakTimelineProps) {
  return (
    <div className={cn("w-full pt-4", className)} {...props}>
      <div className="relative flex items-center justify-between w-full mb-2">
        {/* Track */}
        <div className="absolute left-2 right-2 h-1.5 bg-muted rounded-sm" />
        
        {/* Progress (if active) */}
        {isActive && (
          <div className="absolute left-2 right-2 h-1.5 bg-level-3 rounded-sm origin-left animate-[scale-x_1s_ease-out]" />
        )}
        
        {/* Start dot */}
        <div className="z-10 h-4 w-4 rounded-sm bg-background border-4 border-level-3 shadow-sm" />
        
        {/* End dot */}
        <div className={cn(
          "z-10 h-4 w-4 rounded-sm bg-background border-4 shadow-sm transition-colors",
          isActive ? "border-level-3" : "border-muted-foreground"
        )} />
      </div>
      
      <div className="flex items-center justify-between text-xs font-medium text-muted-foreground px-1">
        <span>{new Date(startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        <span>{isActive ? "Present" : new Date(endDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
      </div>
    </div>
  );
}
