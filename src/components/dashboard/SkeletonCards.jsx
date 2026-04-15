import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2 } from "lucide-react";

/**
 * Common colors mapping
 */
const NAVY2 = "#FFFFFF";
const AMBER = "#F5A623";
const TEAL = "#14B8A6";

/**
 * Skeleton card for dashboard stat cards.
 */
export function SkeletonStatCard() {
    return (
        <div 
            style={{ background: NAVY2, borderColor: "rgba(15,23,42,0.05)" }} 
            className="rounded-2xl border p-6 flex flex-col justify-between min-h-[140px] relative overflow-hidden"
        >
            {/* Subtle glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#F5A623] opacity-[0.03] rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex justify-between items-start mb-4 relative z-10">
                <Skeleton className="w-12 h-12 rounded-xl" />
                <Skeleton className="w-16 h-6 rounded-full" />
            </div>
            
            <div className="space-y-3 mt-auto relative z-10">
                <Skeleton className="h-8 w-24 rounded-lg" />
                <Skeleton className="h-3 w-32 rounded" />
            </div>
        </div>
    );
}

/**
 * Full skeleton table.
 */
export function SkeletonTable({ rows = 5, cols = 4 }) {
    return (
        <div style={{ background: NAVY2, borderColor: "rgba(15,23,42,0.05)" }} className="rounded-2xl border overflow-hidden relative">
            <div className="px-6 py-4 flex gap-4 border-b border-slate-200 bg-slate-50">
                {Array.from({ length: cols }).map((_, i) => (
                    <Skeleton key={i} className="h-3 flex-1 rounded" />
                ))}
            </div>
            <div className="divide-y divide-slate-100">
                {Array.from({ length: rows }).map((_, i) => (
                    <div key={i} className="px-6 py-5 flex gap-4 items-center">
                        {Array.from({ length: cols }).map((_, j) => (
                            <Skeleton key={j} className="h-4 flex-1 rounded" />
                        ))}
                    </div>
                ))}
            </div>
            {/* Center Loading Spinner Overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
                <Loader2 className="w-10 h-10 text-[#14B8A6] animate-spin" />
            </div>
        </div>
    );
}

/**
 * Skeleton for a job card.
 */
export function SkeletonJobCard() {
    return (
        <div style={{ background: NAVY2, borderColor: "rgba(15,23,42,0.05)" }} className="rounded-2xl border p-6 relative overflow-hidden">
            {/* Subtle glow */}
            <div className="absolute -left-10 -top-10 w-40 h-40 bg-[#14B8A6] opacity-[0.04] rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex gap-4 items-start mb-4 relative z-10">
                <Skeleton className="w-14 h-14 rounded-xl shrink-0" />
                <div className="flex-1 space-y-3 mt-1">
                    <Skeleton className="h-5 w-3/4 rounded" />
                    <Skeleton className="h-3 w-1/2 rounded" />
                </div>
                <Skeleton className="w-8 h-8 rounded-full shrink-0" />
            </div>
            
            <div className="flex gap-2 mb-6 relative z-10">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-24 rounded-full" />
            </div>
            
            <div className="space-y-3 mb-6 relative z-10">
                <Skeleton className="h-3 w-full rounded" />
                <Skeleton className="h-3 w-5/6 rounded" />
                <Skeleton className="h-3 w-2/3 rounded" />
            </div>
            
            <div className="flex gap-3 relative z-10">
                <Skeleton className="h-10 flex-1 rounded-lg" />
                <Skeleton className="h-10 w-24 rounded-lg" />
            </div>
        </div>
    );
}
