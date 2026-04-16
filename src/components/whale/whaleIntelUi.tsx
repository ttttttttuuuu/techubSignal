import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

export function WhaleSkeletonBar({ className }: { className?: string }) {
  return <Skeleton className={cn('h-4 rounded-md', className)} />
}
