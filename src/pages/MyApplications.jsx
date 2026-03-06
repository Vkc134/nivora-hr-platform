import { useState, useEffect } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Briefcase,
    Building2,
    MapPin,
    Calendar,
    Clock,
    ExternalLink,
    Trash2,
    Search,
    LayoutGrid,
    List,
    AlertCircle,
    ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const STAGES = [
    { id: "applied", label: "Applied", color: "bg-blue-500", icon: Clock },
    { id: "screening", label: "Screening", color: "bg-purple-500", icon: Search },
    { id: "interview", label: "Interview", color: "bg-amber-500", icon: Calendar },
    { id: "offer", label: "Offer", color: "bg-emerald-500", icon: Briefcase },
    { id: "rejected", label: "Rejected", color: "bg-muted", icon: AlertCircle },
];

const stageConfig = {
    new: { label: "Applied", className: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
    applied: { label: "Applied", className: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
    screening: { label: "Screening", className: "bg-purple-500/10 text-purple-600 border-purple-500/20" },
    interview: { label: "Interview", className: "bg-amber-500/10 text-amber-600 border-amber-500/20" },
    offer: { label: "Offer", className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" },
    hired: { label: "Hired", className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" },
    rejected: { label: "Rejected", className: "bg-rose-500/10 text-rose-600 border-rose-500/20" },
};

export default function MyApplications() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState("pipeline"); // "list" or "pipeline"

    useEffect(() => {
        const fetchApps = async () => {
            try {
                const data = await api.myApplications();
                setApplications(data);
            } catch (err) {
                toast.error("Error loading applications: " + err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchApps();
    }, []);

    const formatDate = (dateStr) => {
        return new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
        }).format(new Date(dateStr));
    };

    const handleDelete = async (appId) => {
        if (!window.confirm("Are you sure you want to withdraw this application? This action cannot be undone.")) {
            return;
        }
        try {
            await api.deleteApplication(appId);
            setApplications(applications.filter(app => app.id !== appId));
            toast.success("Application withdrawn successfully");
        } catch (err) {
            toast.error("Error withdrawing application: " + err.message);
        }
    };

    const renderListView = () => (
        <div className="grid gap-4 mt-6">
            {applications.map((app, idx) => {
                const status = stageConfig[app.status] || stageConfig.new;
                return (
                    <Card
                        key={app.id}
                        className="group bg-card/40 backdrop-blur-md border-border/50 hover:border-primary/40 transition-all duration-500 hover:shadow-2xl hover:shadow-primary/5 rounded-[1.5rem] overflow-hidden animate-fade-in-up"
                        style={{ animationDelay: `${idx * 40}ms` }}
                    >
                        <CardContent className="p-6">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <div className="flex gap-5 min-w-0">
                                    <div className="w-16 h-16 rounded-2xl bg-secondary/80 flex items-center justify-center shrink-0 border border-border/50 group-hover:scale-110 transition-transform duration-500 shadow-inner">
                                        <Building2 className="w-8 h-8 text-muted-foreground/60 group-hover:text-primary transition-colors" />
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="font-black text-xl tracking-tight truncate flex items-center gap-2 group-hover:text-primary transition-colors">
                                            {app.job?.title}
                                            <ExternalLink className="w-4 h-4 text-muted-foreground/30 shrink-0" />
                                        </h3>
                                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-2 text-sm text-muted-foreground font-medium">
                                            <span className="text-foreground font-black uppercase tracking-wider text-[11px] opacity-80">
                                                {app.job?.company?.name || "Unknown Company"}
                                            </span>
                                            {app.job?.location && (
                                                <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-secondary/30">
                                                    <MapPin className="w-3.5 h-3.5 opacity-70" />
                                                    {app.job.location}
                                                </span>
                                            )}
                                            <span className="flex items-center gap-1.5 opacity-70">
                                                <Calendar className="w-3.5 h-3.5" />
                                                Applied {formatDate(app.created_at)}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between md:justify-end gap-5 shrink-0 border-t md:border-t-0 pt-6 md:pt-0">
                                    <Badge variant="outline" className={cn("px-6 py-2 font-black text-[10px] uppercase tracking-[2px] shadow-sm rounded-xl border transition-all", status.className)}>
                                        {status.label}
                                    </Badge>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-10 w-10 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all rounded-xl"
                                        onClick={() => handleDelete(app.id)}
                                        title="Withdraw Application"
                                    >
                                        <Trash2 className="w-4.5 h-4.5" />
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );

    const renderPipelineView = () => (
        <div className="flex gap-6 mt-8 overflow-x-auto pb-12 snap-x">
            {STAGES.map((stage) => {
                const stageApps = applications.filter(app => {
                    if (stage.id === "applied") return app.status === "applied" || app.status === "new";
                    return app.status === stage.id;
                });

                return (
                    <div key={stage.id} className="min-w-[320px] flex-shrink-0 snap-start group/column">
                        {/* Stage Header */}
                        <div className="flex items-center justify-between mb-6 px-4 py-3 bg-secondary/20 rounded-[1.25rem] border border-border/50 group-hover/column:border-primary/20 transition-all">
                            <div className="flex items-center gap-3">
                                <div className={cn("w-2.5 h-2.5 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.1)]", stage.color)} />
                                <h3 className="font-black text-[12px] uppercase tracking-[2.5px] text-foreground opacity-70">
                                    {stage.label}
                                </h3>
                            </div>
                            <span className="px-2.5 py-1 rounded-lg bg-background text-[11px] font-black text-primary border border-border/50 shadow-sm">
                                {stageApps.length}
                            </span>
                        </div>

                        {/* Application Cards in Stage */}
                        <div className="space-y-4 min-h-[500px] p-2 bg-secondary/5 rounded-[1.5rem] border border-dashed border-border/20 transition-colors group-hover/column:bg-secondary/10">
                            {stageApps.length > 0 ? (
                                stageApps.map((app, idx) => (
                                    <Card
                                        key={app.id}
                                        className="group border-border/40 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-300 rounded-[1.25rem] bg-card/60 backdrop-blur-sm relative overflow-hidden animate-fade-in-up"
                                        style={{ animationDelay: `${idx * 60}ms` }}
                                    >
                                        <div className={cn("absolute top-0 left-0 w-1 h-full opacity-50", stage.color)} />
                                        <CardContent className="p-5">
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="w-10 h-10 rounded-xl bg-secondary/80 flex items-center justify-center shrink-0 border border-border/50 group-hover:scale-105 transition-transform shadow-inner">
                                                    <Building2 className="w-5 h-5 text-muted-foreground/50 group-hover:text-primary transition-colors" />
                                                </div>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 rounded-lg opacity-0 group-hover:opacity-100 transition-all hover:bg-destructive/10 hover:text-destructive"
                                                    onClick={() => handleDelete(app.id)}
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                            <h4 className="font-black text-md leading-[1.2] mb-1.5 group-hover:text-primary transition-colors line-clamp-2 tracking-tight">
                                                {app.job?.title}
                                            </h4>
                                            <p className="text-[11px] text-muted-foreground font-black uppercase tracking-widest truncate mb-5 opacity-60">
                                                {app.job?.company?.name || "Unknown Company"}
                                            </p>
                                            <div className="flex items-center justify-between pt-4 border-t border-border/30">
                                                <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-secondary/30 text-[10px] font-bold text-muted-foreground">
                                                    <Clock className="w-3 h-3" />
                                                    {formatDate(app.created_at)}
                                                </div>
                                                <div className="text-[9px] font-black text-muted-foreground/40 uppercase tracking-tighter">
                                                    #{app.id.slice(-6).toUpperCase()}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))
                            ) : (
                                <div className="h-32 rounded-[1.25rem] border-2 border-dashed border-border/30 flex flex-col items-center justify-center text-muted-foreground/20 transition-colors group-hover/column:border-border/50">
                                    <Briefcase className="w-8 h-8 mb-2 opacity-10" />
                                    <span className="text-[10px] font-black uppercase tracking-widest">No Active Entry</span>
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );

    return (
        <DashboardLayout>
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
                <div>
                    <h1 className="text-4xl font-black font-display tracking-tight text-foreground flex items-center gap-4">
                        Pipeline <div className="w-3 h-3 rounded-full bg-primary animate-pulse shadow-[0_0_12px_rgba(var(--primary),0.5)]" />
                    </h1>
                    <p className="text-sm text-muted-foreground mt-3 font-medium max-w-xl leading-relaxed">
                        Strategize your career moves. Track every application from initial contact to the final offer in our AI-driven ecosystem.
                    </p>
                </div>

                <div className="flex items-center gap-4">
                    <Tabs value={viewMode} onValueChange={setViewMode} className="w-fit">
                        <TabsList className="bg-secondary/40 p-1.5 rounded-2xl border border-border/50">
                            <TabsTrigger value="pipeline" className="rounded-xl data-[state=active]:bg-background data-[state=active]:shadow-lg data-[state=active]:text-primary px-6 h-10 font-bold text-xs uppercase tracking-wider transition-all">
                                <LayoutGrid className="w-4 h-4 mr-2" />
                                Pipeline
                            </TabsTrigger>
                            <TabsTrigger value="list" className="rounded-xl data-[state=active]:bg-background data-[state=active]:shadow-lg data-[state=active]:text-primary px-6 h-10 font-bold text-xs uppercase tracking-wider transition-all">
                                <List className="w-4 h-4 mr-2" />
                                Feed
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="space-y-4">
                            <Skeleton className="h-12 w-full rounded-2xl" />
                            <Skeleton className="h-40 w-full rounded-2xl" />
                            <Skeleton className="h-40 w-full rounded-2xl" />
                        </div>
                    ))}
                </div>
            ) : applications.length > 0 ? (
                <div className="relative">
                    {viewMode === "list" ? renderListView() : renderPipelineView()}
                </div>
            ) : (
                <div className="py-12">
                    <EmptyState
                        icon={Briefcase}
                        title="Your pipeline is waiting"
                        description="Launch your career search today. Discover top-tier roles matched perfectly to your ambitions."
                        action={{
                            label: "Launch Search",
                            onClick: () => window.location.href = "/dashboard/jobs",
                            icon: Search,
                        }}
                    />
                </div>
            )}
        </DashboardLayout>
    );
}

