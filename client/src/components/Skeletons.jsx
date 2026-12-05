function SkeletonBox({ className = '' }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-slate-200/75 dark:bg-slate-800/80 ${className}`}
    />
  );
}

export function CatalogSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <SkeletonBox className="h-9 w-56" />
        <SkeletonBox className="h-5 w-80 max-w-full" />
      </div>

      <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs dark:border-[#1F2937] dark:bg-[#111827]">
        <div className="flex flex-col gap-3 md:flex-row">
          <SkeletonBox className="h-11 flex-1" />
          <SkeletonBox className="h-11 w-full md:w-48" />
        </div>
        <div className="flex flex-wrap gap-2">
          <SkeletonBox className="h-9 w-16 rounded-full" />
          <SkeletonBox className="h-9 w-32 rounded-full" />
          <SkeletonBox className="h-9 w-28 rounded-full" />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white dark:border-[#1F2937] dark:bg-[#111827]"
          >
            <SkeletonBox className="aspect-video w-full rounded-none" />
            <div className="space-y-3 p-5">
              <SkeletonBox className="h-5 w-24" />
              <SkeletonBox className="h-6 w-3/4" />
              <SkeletonBox className="h-10 w-full" />
              <div className="flex items-center justify-between pt-3">
                <SkeletonBox className="h-4 w-28" />
                <SkeletonBox className="h-4 w-20" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <SkeletonBox className="h-9 w-64 max-w-full" />
        <SkeletonBox className="h-5 w-80 max-w-full" />
      </div>

      <SkeletonBox className="h-36 w-full rounded-xl" />

      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="space-y-3 rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-[#1F2937] dark:bg-[#111827]"
          >
            <SkeletonBox className="h-4 w-28" />
            <SkeletonBox className="h-8 w-20" />
          </div>
        ))}
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <SkeletonBox key={i} className="h-72 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export function CourseDetailSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <SkeletonBox className="h-6 w-40" />
      <div className="grid gap-8 rounded-2xl border border-[#E2E8F0] bg-white p-6 lg:grid-cols-3 lg:p-8 dark:border-[#1F2937] dark:bg-[#111827]">
        <div className="space-y-4 lg:col-span-2">
          <div className="flex gap-2">
            <SkeletonBox className="h-6 w-28 rounded-md" />
            <SkeletonBox className="h-6 w-24 rounded-md" />
          </div>
          <SkeletonBox className="h-10 w-3/4" />
          <SkeletonBox className="h-20 w-full" />
          <SkeletonBox className="h-6 w-64" />
        </div>
        <div className="space-y-4 rounded-xl border border-[#E2E8F0] p-5 dark:border-[#1F2937]">
          <SkeletonBox className="aspect-video w-full" />
          <SkeletonBox className="h-5 w-32" />
          <SkeletonBox className="h-11 w-full" />
        </div>
      </div>
    </div>
  );
}

export function CoursePlayerSkeleton() {
  return (
    <div className="mx-auto max-w-[1600px] space-y-5 px-4 py-5 sm:px-6">
      <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 dark:border-[#1F2937] dark:bg-[#111827]">
        <SkeletonBox className="h-9 w-64 max-w-[60%]" />
        <SkeletonBox className="h-9 w-36" />
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="hidden space-y-3 rounded-xl border border-[#E2E8F0] bg-white p-4 lg:col-span-3 lg:block dark:border-[#1F2937] dark:bg-[#111827]">
          <SkeletonBox className="h-5 w-36" />
          {[0, 1, 2, 3, 4].map((i) => (
            <SkeletonBox key={i} className="h-10 w-full" />
          ))}
        </div>
        <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-5 dark:border-[#1F2937] dark:bg-[#111827]">
          <SkeletonBox className="h-8 w-3/4" />
          <SkeletonBox className="aspect-video w-full" />
          <SkeletonBox className="h-24 w-full" />
          <SkeletonBox className="h-24 w-full" />
        </div>
        <div className="hidden h-[70dvh] space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-4 lg:col-span-4 lg:block dark:border-[#1F2937] dark:bg-[#111827]">
          <SkeletonBox className="h-12 w-full" />
          <SkeletonBox className="h-24 w-full" />
          <SkeletonBox className="h-11 w-full" />
        </div>
      </div>
    </div>
  );
}
