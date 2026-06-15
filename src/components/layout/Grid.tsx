import { cn } from "../../lib/utils";

interface GridProps extends React.HTMLAttributes<HTMLDivElement> {
  cols?: 1 | 2 | 3 | 4 | 5 | 6 | 12;
  gap?: "sm" | "md" | "lg" | "xl" | "none";
}

export function Grid({
  className,
  cols = 1,
  gap = "md",
  children,
  ...props
}: GridProps) {
  return (
    <div
      className={cn(
        "grid",
        {
          "grid-cols-1": cols === 1,
          "grid-cols-2": cols === 2,
          "grid-cols-3": cols === 3,
          "grid-cols-4": cols === 4,
          "grid-cols-5": cols === 5,
          "grid-cols-6": cols === 6,
          "grid-cols-12": cols === 12,
          "gap-0": gap === "none",
          "gap-4": gap === "sm",
          "gap-8": gap === "md",
          "gap-12": gap === "lg",
          "gap-16": gap === "xl",
        },
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
