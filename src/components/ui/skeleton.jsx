import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-md bg-slate-100 border border-slate-200",
        className
      )}
      {...props}
    >
      <div 
        className="absolute inset-0 z-10" 
        style={{
          background: "linear-gradient(90deg, transparent 0%, rgba(20, 184, 166, 0.05) 40%, rgba(245, 166, 35, 0.15) 50%, rgba(20, 184, 166, 0.05) 60%, transparent 100%)",
          backgroundSize: "200% 100%",
          animation: "shimmer 2s infinite linear"
        }}
      />
    </div>
  );
}
export { Skeleton };
