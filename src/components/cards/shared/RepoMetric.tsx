import { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../../lib/utils";

interface RepoMetricProps extends HTMLAttributes<HTMLDivElement> {
  icon: ReactNode;
  label: string;
  value: string | number;
}

export function RepoMetric({ icon, label, value, className, ...props }: RepoMetricProps) {
  return (
    <div
      className={cn("flex items-center gap-1.5 text-muted-foreground", className)}
      title={label}
      {...props}
    >
      <span className="flex items-center justify-center h-4 w-4 shrink-0">
        {icon}
      </span>
      <span className="text-sm font-medium leading-none">{value}</span>
    </div>
  );
}
