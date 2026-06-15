import { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../../lib/utils";
import { Stack } from "../../layout/Stack";

interface MetricRowProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function MetricRow({ children, className, ...props }: MetricRowProps) {
  return (
    <Stack
      direction="row"
      gap="lg"
      wrap
      className={cn("divide-x divide-border", className)}
      {...props}
    >
      {children}
    </Stack>
  );
}

interface MetricProps extends HTMLAttributes<HTMLDivElement> {
  label: string;
  value: string | number;
}

export function Metric({ label, value, className, ...props }: MetricProps) {
  return (
    <Stack gap="sm" className={cn("pl-6 first:pl-0", className)} {...props}>
      <span className="text-foreground font-bold text-xl leading-none tracking-tight">
        {value}
      </span>
      <span className="text-muted-foreground text-xs uppercase tracking-wider font-semibold leading-none">
        {label}
      </span>
    </Stack>
  );
}
