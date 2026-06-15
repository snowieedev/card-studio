import { HTMLAttributes } from "react";
import { cn } from "../../../lib/utils";
import { Stack } from "../../layout/Stack";

interface StatItemProps extends HTMLAttributes<HTMLDivElement> {
  label: string;
  value: string | number;
}

export function StatItem({ label, value, className, ...props }: StatItemProps) {
  return (
    <Stack gap="sm" className={cn("items-center sm:items-start", className)} {...props}>
      <span className="text-foreground font-semibold text-lg leading-none tracking-tight">
        {value}
      </span>
      <span className="text-muted-foreground text-sm font-medium leading-none">
        {label}
      </span>
    </Stack>
  );
}
