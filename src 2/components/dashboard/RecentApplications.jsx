import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {
    Clock,
    Building2,
    ArrowRight,
    CheckCircle2,
    Timer,
    Calendar,
} from "lucide-react";
import { cn } from "@/lib/utils";

const stageConfig = {
    new: { label: "Applied", className: "bg-blue-500/10 text-blue-500", icon: Clock },
    applied: { label: "Applied", className: "bg-blue-500/10 text-blue-500", icon: Clock },
    screening: { label: "Screening", className: "bg-purple-500/10 text-purple-500", icon: Timer },
    interview: { label: "Interview", className: "bg-amber-500/10 text-amber-500", icon: Calendar },
    offer: { label: "Offer", className: "bg-emerald-500/10 text-emerald-500", icon: CheckCircle2 },
    hired: { label: "Hired", className: "bg-emerald-500/10 text-emerald-500", icon: CheckCircle2 },
    rejected: { label: "Rejected", className: "bg-muted text-muted-foreground", icon: Clock },
};

export function RecentApplications() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchApps = async () => {
            try {
                const data = await api.myApplications();
                setApplications(data.slice(0, 3));
            } catch (err) {
                console.error("Failed to fetch applications:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchApps();
    }, []);

    if (loading) {
        return (
            <div className="space-y-4">
                {[1, 2].map((i) => (
                    <Card key={i} className="animate-pulse">
                        <CardContent className="p-4 flex gap-4">
                            <div className="w-10 h-10 bg-muted rounded-lg" />
                            <div className="flex-1 space-y-2">
                                <div className="h-4 bg-muted rounded w-3/4" />
                                <div className="h-3 bg-muted rounded w-1/2" />
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/10">
                        <Clock className="w-5 h-5 text-primary" />
                    </div>
                    <h2 className="font-display font-black text-sm uppercase tracking-[2px] text-foreground opacity-80">
                        Recent Activity
                    </h2>
                </div>
                <Link to="/dashboard/applications">
                    <Button variant="ghost" size="sm" className="h-9 px-3 rounded-lg font-black text-[10px] uppercase tracking-widest hover:bg-secondary">
                        View History
                        <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                    </Button>
                </Link>
            </div>

            <div className="space-y-4">
                {applications.length > 0 ? (
                    applications.map((app, i) => {
                        const status = stageConfig[app.status] || stageConfig.new;
                        return (
                            <Card
                                key={app.id}
                                className="group bg-card/40 backdrop-blur-md border-border/50 hover:border-primary/40 transition-all duration-300 rounded-[1.25rem] shadow-sm hover:shadow-xl hover:shadow-primary/5 animate-fade-in-up"
                                style={{ animationDelay: `${i * 100}ms` }}
                            >
                                <CardContent className="p-4 flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-4 min-w-0">
                                        <div className="w-12 h-12 rounded-xl bg-secondary/80 flex items-center justify-center shrink-0 border border-border/50 group-hover:scale-105 transition-transform shadow-inner">
                                            <Building2 className="w-6 h-6 text-muted-foreground/50 group-hover:text-primary transition-colors" />
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="font-bold text-sm tracking-tight text-foreground truncate group-hover:text-primary transition-colors">{app.job?.title}</h3>
                                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest truncate mt-0.5 opacity-60">
                                                {app.job?.company?.name || app.job?.company_name}
                                            </p>
                                        </div>
                                    </div>
                                    <Badge variant="secondary" className={cn(
                                        "shrink-0 font-black text-[9px] uppercase tracking-[1.5px] px-2.5 py-1 rounded-lg border",
                                        status.className
                                    )}>
                                        {status.label}
                                    </Badge>
                                </CardContent>
                            </Card>
                        );
                    })
                ) : (
                    <div className="text-center py-10 bg-secondary/10 border border-dashed border-border/50 rounded-[1.5rem] flex flex-col items-center justify-center">
                        <Clock className="w-10 h-10 text-muted-foreground/20 mb-3" />
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-40">No Activity Detected</p>
                    </div>
                )}
            </div>
        </div>
    );
}
