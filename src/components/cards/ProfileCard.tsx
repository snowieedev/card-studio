import { MapPin, Building2, Link as LinkIcon } from "lucide-react";
import { GitHubProfile } from "../../types/github";
import { Avatar, AvatarImage } from "../ui/avatar";
import { CardShell } from "./shared/CardShell";
import { StatItem } from "./shared/StatItem";
import { Stack } from "../layout/Stack";
import { ProfileCardSkeleton } from "./shared/CardSkeletons";

interface ProfileCardProps {
  profile?: GitHubProfile | null;
  loading?: boolean;
  variant?: "default" | "elevated" | "minimal";
  className?: string;
  borderRadius?: number;
  squircle?: number;
  padding?: number;
  cardTheme?: "dark" | "light";
}

export function ProfileCard({
  profile,
  loading = false,
  variant = "default",
  className,
  borderRadius,
  squircle,
  padding,
  cardTheme,
}: ProfileCardProps) {
  if (loading || !profile) {
    return <ProfileCardSkeleton />;
  }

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
        {/* Top Section */}
        <Stack gap="md">
          <Avatar className="w-16 h-16 border-2 border-border/50 shadow-sm shrink-0">
            <AvatarImage src={profile.avatar} alt={profile.displayName || profile.username} />
          </Avatar>
          <Stack gap="sm">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground truncate">
              {profile.displayName || profile.username}
            </h2>
            <a
              href={profile.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground text-base font-medium hover:text-foreground transition-colors hover:underline truncate"
            >
              @{profile.username}
            </a>
          </Stack>
          {profile.bio && (
            <p className="text-foreground/90 text-sm sm:text-base leading-relaxed max-w-sm mt-2">
              {profile.bio}
            </p>
          )}
        </Stack>

        {/* Middle Section (Stats) */}
        <Stack direction="row" gap="xl" wrap>
          <StatItem label="Followers" value={profile.followers.toLocaleString()} />
          <StatItem label="Following" value={profile.following.toLocaleString()} />
          <StatItem label="Repositories" value={profile.publicRepos.toLocaleString()} />
        </Stack>

        {/* Bottom Section (Metadata) */}
        {(profile.location || profile.company || profile.blog) && (
          <Stack gap="sm" className="pt-2">
            {profile.location && (
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <MapPin className="h-4 w-4 shrink-0" />
                <span className="truncate">{profile.location}</span>
              </div>
            )}
            {profile.company && (
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Building2 className="h-4 w-4 shrink-0" />
                <span className="truncate">{profile.company}</span>
              </div>
            )}
            {profile.blog && (
              <div className="flex items-center gap-2 text-muted-foreground text-sm hover:text-foreground transition-colors">
                <LinkIcon className="h-4 w-4 shrink-0" />
                <a
                  href={profile.blog.startsWith("http") ? profile.blog : `https://${profile.blog}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="truncate hover:underline"
                >
                  {profile.blog}
                </a>
              </div>
            )}
          </Stack>
        )}
      </Stack>
    </CardShell>
  );
}
