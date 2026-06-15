import { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../../lib/utils";

interface ActivitySummaryProps extends HTMLAttributes<HTMLDivElement> {
  icon?: ReactNode;
  label: string;
  value: string | number;
}

export function ActivitySummary({ icon, label, value, className, ...props }: ActivitySummaryProps) {
  return (
    <div className={cn("flex items-center justify-between text-sm", className)} {...props}>
      <div className="flex items-center gap-2 text-muted-foreground font-medium">
        {icon && <span className="flex items-center justify-center h-4 w-4 shrink-0">{icon}</span>}
        <span>{label}</span>
      </div>
      <div className="font-semibold text-foreground">
        {value}
      </div>
    </div>
  );
}
