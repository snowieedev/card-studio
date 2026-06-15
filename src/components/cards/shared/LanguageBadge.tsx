import { HTMLAttributes } from "react";
import { cn } from "../../../lib/utils";

interface LanguageBadgeProps extends HTMLAttributes<HTMLDivElement> {
  language: string;
  color?: string;
}

// A fallback color map for common languages if not provided
const languageColors: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  Java: "#b07219",
  Go: "#00ADD8",
  Rust: "#dea584",
  Ruby: "#701516",
  HTML: "#e34c26",
  CSS: "#563d7c",
};

export function LanguageBadge({ language, color, className, ...props }: LanguageBadgeProps) {
  const dotColor = color || languageColors[language] || "#8b949e";

  return (
    <div className={cn("flex items-center gap-1.5 text-muted-foreground", className)} {...props}>
      <span
        className="h-2.5 w-2.5 rounded-sm shrink-0"
        style={{ backgroundColor: dotColor }}
      />
      <span className="text-sm font-medium leading-none">{language}</span>
    </div>
  );
}
