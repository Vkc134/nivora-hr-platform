import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Skeleton card for dashboard stat cards.
 */
export function SkeletonStatCard() {
    return (
        <div className="rounded-2xl border border-border bg-card p-6 flex items-start gap-4">
            <Skeleton className="w-12 h-12 rounded-xl shrink-0" />
            <div className="flex-1 space-y-2 pt-1">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-7 w-16" />
                <Skeleton className="h-3 w-32" />
            </div>
        </div>
    );
}

/**
 * Full skeleton table.
 */
export function SkeletonTable({ rows = 5, cols = 5 }) {
    return (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="flex gap-4 px-4 py-3 bg-muted/50 border-b border-border">
                {Array.from({ length: cols }).map((_, i) => (
                    <Skeleton key={i} className="h-3 flex-1 rounded" />
                ))}
            </div>
            <div className="divide-y divide-border">
                {Array.from({ length: rows }).map((_, i) => (
                    <div key={i} className="flex gap-4 px-4 py-4">
                        {Array.from({ length: cols }).map((_, j) => (
                            <Skeleton key={j} className="h-4 flex-1 rounded" />
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

/**
 * Skeleton for a job card.
 */
export function SkeletonJobCard() {
    return (
        <div className="rounded-xl border border-border bg-card p-6 space-y-4">
            <div className="flex items-start gap-4">
                <Skeleton className="w-14 h-14 rounded-xl shrink-0" />
                <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-48" />
                    <Skeleton className="h-4 w-32" />
                </div>
                <Skeleton className="h-7 w-20 rounded-full" />
            </div>
            <div className="flex gap-3">
                <Skeleton className="h-4 w-24 rounded-full" />
                <Skeleton className="h-4 w-20 rounded-full" />
            </div>
            <div className="flex gap-2">
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-14 rounded-full" />
            </div>
            <div className="flex gap-3 pt-2">
                <Skeleton className="h-10 flex-1 rounded-lg" />
                <Skeleton className="h-10 w-20 rounded-lg" />
            </div>
        </div>
    );
}
