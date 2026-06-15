import { CardShell } from "./CardShell";
import { Skeleton } from "../../ui/skeleton";
import { Stack } from "../../layout/Stack";

export function ProfileCardSkeleton() {
  return (
    <CardShell loading>
      <Stack gap="xl">
        {/* Top Section */}
        <Stack gap="md">
          <Skeleton className="h-16 w-16 rounded-full" />
          <Stack gap="sm">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32" />
          </Stack>
          <Stack gap="sm" className="mt-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </Stack>
        </Stack>

        {/* Middle Section (Stats) */}
        <Stack direction="row" gap="lg" wrap>
          <Stack gap="sm" className="w-16">
            <Skeleton className="h-5 w-12" />
            <Skeleton className="h-3 w-16" />
          </Stack>
          <Stack gap="sm" className="w-16">
            <Skeleton className="h-5 w-12" />
            <Skeleton className="h-3 w-16" />
          </Stack>
          <Stack gap="sm" className="w-16">
            <Skeleton className="h-5 w-12" />
            <Skeleton className="h-3 w-20" />
          </Stack>
        </Stack>

        {/* Bottom Section (Metadata) */}
        <Stack gap="sm">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-36" />
        </Stack>
      </Stack>
    </CardShell>
  );
}

export function TopRepositoryCardSkeleton() {
  return (
    <CardShell loading>
      <Stack gap="xl">
        {/* Top: Name & Description */}
        <Stack gap="md">
          <Skeleton className="h-6 w-3/4" />
          <Stack gap="sm">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </Stack>
        </Stack>

        {/* Middle: Metrics */}
        <Stack direction="row" gap="md" wrap>
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-4 w-12" />
        </Stack>

        {/* Bottom: Link */}
        <Skeleton className="h-4 w-48 mt-2" />
      </Stack>
    </CardShell>
  );
}

export function ContributionCardSkeleton() {
  return (
    <CardShell loading>
      <Stack gap="xl">
        {/* Header */}
        <Stack gap="sm">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-48" />
        </Stack>

        {/* Grid Area */}
        <div className="flex gap-1 overflow-hidden">
          {Array.from({ length: 24 }).map((_, col) => (
            <div key={`col-${col}`} className="flex flex-col gap-1">
              {Array.from({ length: 7 }).map((_, row) => (
                <Skeleton key={`row-${row}`} className="w-3 h-3 rounded-sm opacity-50" />
              ))}
            </div>
          ))}
        </div>

        {/* Summary Area */}
        <Stack gap="sm" className="pt-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </Stack>
      </Stack>
    </CardShell>
  );
}

export function StreakCardSkeleton() {
  return (
    <CardShell loading>
      <Stack gap="xl">
        {/* Top */}
        <Stack gap="sm">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-12 w-64" />
        </Stack>

        {/* Metrics */}
        <Stack direction="row" gap="lg" className="py-2">
          <Stack gap="sm" className="w-24">
            <Skeleton className="h-6 w-16" />
            <Skeleton className="h-3 w-20" />
          </Stack>
          <Stack gap="sm" className="w-24 border-l border-border pl-6">
            <Skeleton className="h-6 w-16" />
            <Skeleton className="h-3 w-24" />
          </Stack>
        </Stack>

        {/* Timeline */}
        <div className="w-full pt-4">
          <Skeleton className="h-1.5 w-full rounded-full mb-2" />
          <div className="flex justify-between">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
      </Stack>
    </CardShell>
  );
}
