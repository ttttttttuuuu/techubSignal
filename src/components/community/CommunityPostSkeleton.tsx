import { Skeleton } from '@/components/ui/skeleton'

/** 与帖子卡片占位同高，避免加载完成后版面突然增高 */
export function CommunityPostSkeleton() {
  return (
    <div className="min-h-[11.5rem] rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="flex gap-3">
        <Skeleton className="size-10 shrink-0 rounded-full sm:size-11" />
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-2">
              <Skeleton className="h-4 w-28 rounded-md" />
              <Skeleton className="h-3 w-20 rounded-md" />
            </div>
            <Skeleton className="h-9 w-16 shrink-0 rounded-xl" />
          </div>
          <Skeleton className="h-3 w-full rounded-md" />
          <Skeleton className="h-3 w-[94%] rounded-md" />
          <Skeleton className="h-3 w-4/5 rounded-md" />
          <div className="flex flex-wrap gap-2 pt-1">
            <Skeleton className="h-6 w-14 rounded-lg" />
            <Skeleton className="h-6 w-20 rounded-lg" />
          </div>
          <div className="flex gap-4 border-t border-border pt-3">
            <Skeleton className="h-4 w-12 rounded-md" />
            <Skeleton className="h-4 w-12 rounded-md" />
            <Skeleton className="h-4 w-12 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  )
}
