import {
  SkeletonBlock,
  SkeletonCard,
  SkeletonPage,
  SkeletonPageHeader,
} from "@/components/Skeleton";

export default function HomeLoading() {
  return (
    <SkeletonPage>
      <div className="flex items-center justify-between gap-3">
        <SkeletonPageHeader />
        <SkeletonBlock className="h-8 w-36 rounded-full" />
      </div>

      {/* Hero kWh card + minimal curve */}
      <SkeletonCard className="space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2.5">
            <SkeletonBlock className="h-4 w-36" />
            <SkeletonBlock className="h-11 w-44" />
            <SkeletonBlock className="h-4 w-40" />
          </div>
          <SkeletonBlock className="h-8 w-28 rounded-full" />
        </div>
        <SkeletonBlock className="h-44 w-full" />
      </SkeletonCard>

      {/* 2 Secondary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SkeletonCard className="space-y-2.5 p-5">
          <SkeletonBlock className="h-4 w-32" />
          <SkeletonBlock className="h-9 w-36" />
          <SkeletonBlock className="h-4 w-48" />
        </SkeletonCard>
        <SkeletonCard className="space-y-2.5 p-5">
          <SkeletonBlock className="h-4 w-32" />
          <SkeletonBlock className="h-9 w-36" />
          <SkeletonBlock className="h-4 w-44" />
        </SkeletonCard>
      </div>
    </SkeletonPage>
  );
}
