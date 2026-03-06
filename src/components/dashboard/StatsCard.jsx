import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown } from "lucide-react";

export function StatsCard({
  title,
  value,
  change,
  icon: Icon,
  iconColor = "text-primary",
  iconBg = "bg-primary/10",
  animationDelay = 0,
}) {
  const isPositive = change && change.value > 0;

  return (
    <div
      className="bg-card rounded-xl border border-border p-6 relative overflow-hidden group hover:shadow-md transition-all duration-200 animate-fade-in-up"
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      <div className="flex items-start justify-between mb-4 relative z-10">
        <div className={cn("w-12 h-12 rounded-lg flex items-center justify-center transition-transform duration-300", iconBg)}>
          <Icon className={cn("w-6 h-6", iconColor)} />
        </div>
        {change && (
          <div className={cn(
            "flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border",
            isPositive
              ? "bg-emerald-50 text-emerald-700 border-emerald-100"
              : "bg-rose-50 text-rose-700 border-rose-100"
          )}>
            {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            <span>{Math.abs(change.value)}{typeof change.value === "number" && !String(change.value).includes("%") ? "%" : ""}</span>
          </div>
        )}
      </div>

      <div className="space-y-1 relative z-10">
        <p className="text-xs font-medium text-muted-foreground">{title}</p>
        <div className="flex items-baseline gap-2">
          <p className="text-3xl font-bold tracking-tight tabular-nums text-foreground">{value}</p>
          {change?.label && (
            <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">{change.label}</span>
          )}
        </div>
      </div>
    </div>
  );
}
