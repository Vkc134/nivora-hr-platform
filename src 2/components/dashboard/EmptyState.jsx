import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

/**
 * Reusable empty state component for dashboards, tables, and lists.
 *
 * Usage:
 * <EmptyState
 *   icon={Briefcase}
 *   title="No jobs posted yet"
 *   description="Create your first job posting to start attracting candidates."
 *   action={{ label: "Post Your First Job", onClick: () => {} }}
 * />
 */
export function EmptyState({
    icon: Icon,
    title,
    description,
    action,
    secondaryAction,
    className,
}) {
    return (
        <div
            className={cn(
                "flex flex-col items-center justify-center py-16 px-6 text-center rounded-2xl border border-dashed border-border bg-card/50 animate-fade-in-up",
                className
            )}
        >
            {Icon && (
                <div className="mb-4 w-16 h-16 rounded-2xl bg-primary/8 border border-primary/15 flex items-center justify-center shadow-sm">
                    <Icon className="w-8 h-8 text-primary/50" />
                </div>
            )}

            <h3 className="text-base font-bold text-foreground mb-1.5">{title}</h3>

            {description && (
                <p className="text-sm text-muted-foreground max-w-xs leading-relaxed mb-6">
                    {description}
                </p>
            )}

            {(action || secondaryAction) && (
                <div className="flex items-center gap-3 flex-wrap justify-center">
                    {action && (
                        <Button
                            size="sm"
                            className="gap-2 font-semibold"
                            onClick={action.onClick}
                            {...(action.href ? { as: "a", href: action.href } : {})}
                        >
                            {action.icon && <action.icon className="w-4 h-4" />}
                            {action.label}
                        </Button>
                    )}
                    {secondaryAction && (
                        <Button
                            variant="outline"
                            size="sm"
                            className="gap-2 font-semibold"
                            onClick={secondaryAction.onClick}
                        >
                            {secondaryAction.icon && <secondaryAction.icon className="w-4 h-4" />}
                            {secondaryAction.label}
                        </Button>
                    )}
                </div>
            )}
        </div>
    );
}
