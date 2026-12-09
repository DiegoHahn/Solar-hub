import {
  SkeletonBlock,
  SkeletonCard,
  SkeletonChartCard,
  SkeletonPage,
  SkeletonPageHeader,
} from "@/components/Skeleton";

export default function CooperativaLoading() {
  return (
    <SkeletonPage>
      <div className="flex items-center justify-between gap-3">
        <SkeletonPageHeader />
        <SkeletonBlock className="h-8 w-32 rounded-full" />
      </div>

      <SkeletonCard>
        <SkeletonBlock className="h-4 w-36" />
        <SkeletonBlock className="mt-3 h-11 w-48" />
        <SkeletonBlock className="mt-2.5 h-4 w-44" />
      </SkeletonCard>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <SkeletonCard key={i} className="space-y-2 p-5">
            <SkeletonBlock className="h-4 w-28" />
            <SkeletonBlock className="h-8 w-24" />
            <SkeletonBlock className="h-3 w-32" />
          </SkeletonCard>
        ))}
      </div>

      <SkeletonChartCard chartClassName="h-60" />

      <SkeletonCard>
        <SkeletonBlock className="h-4 w-44" />
        <div className="mt-4 space-y-2">
          {Array.from({ length: 5 }, (_, i) => (
            <SkeletonBlock key={i} className="h-12 w-full" />
          ))}
        </div>
      </SkeletonCard>
    </SkeletonPage>
  );
}
