import { useState, useEffect } from "react";
import { useUser } from "@/contexts/UserContext";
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { InterviewDetailsCard } from "@/components/dashboard/InterviewDetailsCard";
import { OfferLetterCard } from "@/components/dashboard/OfferLetterCard";
import { CandidateChat } from "@/components/dashboard/CandidateChat";
import { Zap, MessageSquare } from "lucide-react";

const STAGES = [
    { id: "applied", label: "Applied", color: "bg-blue-500", icon: Clock },
    { id: "screening", label: "Screening", color: "bg-purple-500", icon: Search },
    { id: "interview", label: "Interview", color: "bg-amber-500", icon: Calendar },
    { id: "offer", label: "Offer", color: "bg-emerald-500", icon: Briefcase },
    { id: "rejected", label: "Rejected", color: "bg-muted", icon: AlertCircle },
];

const stageConfig = {
    new: { label: "Shortlisted", className: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
    applied: { label: "Applied", className: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
    screening: { label: "Screening", className: "bg-purple-500/10 text-purple-600 border-purple-500/20" },
    interview: { label: "Interviewing", className: "bg-indigo-500/10 text-indigo-600 border-indigo-500/20" },
    offer: { label: "Offer Sent", className: "bg-teal-500/10 text-teal-600 border-teal-500/20" },
    hired: { label: "Hired", className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" },
    rejected: { label: "Rejected", className: "bg-rose-500/10 text-rose-600 border-rose-500/20" },
    pending_admin_review: { label: "Pending Review", className: "bg-amber-500/10 text-amber-600 border-amber-500/20" },
};

export default function MyApplications() {
    const { user } = useUser();
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState("pipeline"); // "list" or "pipeline"
    const [selectedApp, setSelectedApp] = useState(null);
    const [detailOpen, setDetailOpen] = useState(false);
    const [selectedAppInterviews, setSelectedAppInterviews] = useState([]);
    const [selectedAppOffer, setSelectedAppOffer] = useState(null);
    const [loadingDetails, setLoadingDetails] = useState(false);

    useEffect(() => {
        if (selectedApp && detailOpen) {
            const fetchDetails = async () => {
                setLoadingDetails(true);
                try {
                    const [interviews, offer] = await Promise.all([
                        api.getApplicationInterviewSlots(selectedApp.id),
                        api.getOfferForApplication(selectedApp.id).catch(() => null)
                    ]);
                    setSelectedAppInterviews(interviews);
                    setSelectedAppOffer(offer);
                } catch (err) {
                    console.error("Error fetching details:", err);
                } finally {
                    setLoadingDetails(false);
                }
            };
            fetchDetails();
        }
    }, [selectedApp, detailOpen]);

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

                                <div className="flex items-center justify-between md:justify-end gap-3 shrink-0 border-t md:border-t-0 pt-6 md:pt-0">
                                    {status.label !== "Applied" && app.status !== "applied" && app.status !== "new" && (
                                        <Button 
                                            onClick={() => {
                                                setSelectedApp(app);
                                                setDetailOpen(true);
                                            }}
                                            className="h-10 px-6 rounded-xl gap-2 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 font-bold text-xs uppercase tracking-wider transition-all"
                                        >
                                            <Zap className="w-4 h-4" />
                                            View Details
                                        </Button>
                                    )}
                                    <Badge variant="outline" className={cn("px-6 py-2 font-black text-[10px] uppercase tracking-[2px] shadow-sm rounded-xl border transition-all", status.className)}>
                                        {status.label}
                                    </Badge>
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
                                stageApps.map((app, idx) => {
                                    const status = stageConfig[app.status] || stageConfig.new;
                                    return (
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
                                                    </div>
                                                    <h4 className="font-black text-md leading-[1.2] mb-1.5 group-hover:text-primary transition-colors line-clamp-2 tracking-tight">
                                                        {app.job?.title}
                                                    </h4>
                                                    <p className="text-[11px] text-muted-foreground font-black uppercase tracking-widest truncate mb-5 opacity-60">
                                                        {app.job?.company?.name || "Unknown Company"}
                                                    </p>
    
                                                    {status.label !== "Applied" && app.status !== "applied" && app.status !== "new" && (
                                                        <Button 
                                                            onClick={() => {
                                                                setSelectedApp(app);
                                                                setDetailOpen(true);
                                                            }}
                                                            className="w-full mb-4 h-9 rounded-xl gap-2 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 font-bold text-[10px] uppercase tracking-wider transition-all"
                                                        >
                                                            <Zap className="w-3 h-3" />
                                                            Recruitment Node
                                                        </Button>
                                                    )}
    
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
                                        );
                                    })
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

            {/* Application Detail Modal - Refactored to match screenshot */}
            <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
                <DialogContent className="max-w-2xl p-0 overflow-hidden max-h-[90vh] bg-[#0A0D14] border-border/20 rounded-[2rem] shadow-4xl text-white">
                    <div className="p-8 overflow-y-auto max-h-[90vh] custom-scrollbar">
                        {/* Header Section */}
                        <div className="relative mb-8 pt-4">
                            <div className="w-14 h-14 rounded-2xl bg-secondary/10 flex items-center justify-center border border-border/20 mb-6 shadow-xl">
                                <Briefcase className="w-7 h-7 text-muted-foreground/60" />
                            </div>
                            
                            <DialogTitle className="text-3xl font-black tracking-tight text-white mb-1">
                                {selectedApp?.job?.title || "Role Title"}
                            </DialogTitle>
                            <DialogDescription className="text-xs font-black uppercase tracking-[3px] text-muted-foreground opacity-60">
                                {selectedApp?.job?.company?.name || "UNKNOWN COMPANY"}
                            </DialogDescription>

                            <div className="flex items-center justify-between mt-8 pt-6 border-t border-border/10">
                                <div className="flex items-center gap-2 text-muted-foreground text-[11px] font-bold">
                                    <Clock className="w-3.5 h-3.5 opacity-40" />
                                    <span>{selectedApp ? formatDate(selectedApp.created_at) : ""}</span>
                                </div>
                                <span className="text-[11px] font-black text-muted-foreground/30 uppercase tracking-widest">
                                    #{selectedApp?.id?.slice(-6).toUpperCase()}
                                </span>
                            </div>
                        </div>

                        <div className="space-y-10">
                            {/* Scheduled Interviews Section */}
                            <section>
                                <div className="flex items-center gap-2 mb-6 text-amber-500/80">
                                    <Calendar className="w-4 h-4" />
                                    <h4 className="text-[10px] font-black uppercase tracking-[3.5px]">
                                        Interview Slots
                                    </h4>
                                </div>

                                <div className="space-y-4">
                                    {loadingDetails ? (
                                        <div className="p-12 flex items-center justify-center border border-dashed border-border/20 rounded-3xl opacity-20">
                                            <Zap className="w-8 h-8 animate-pulse" />
                                        </div>
                                    ) : selectedAppInterviews.length > 0 ? (
                                        selectedAppInterviews.map((interview) => (
                                            <InterviewDetailsCard 
                                               key={interview.id} 
                                               interview={interview} 
                                               onBooked={() => api.getApplicationInterviewSlots(selectedApp.id).then(setSelectedAppInterviews)}
                                             />
                                         ))
                                    ) : (
                                        <div className="p-8 rounded-3xl border border-dashed border-border/20 flex flex-col items-center justify-center text-muted-foreground/20 italic">
                                            <p className="text-[10px] font-black uppercase tracking-widest">No interviews scheduled yet</p>
                                        </div>
                                    )}
                                </div>
                            </section>

                            {/* Offer Section if exists */}
                            {selectedAppOffer && (
                                <section>
                                    <div className="flex items-center gap-2 mb-6 text-emerald-500/80">
                                        <Briefcase className="w-4 h-4" />
                                        <h4 className="text-[10px] font-black uppercase tracking-[3.5px]">
                                            Offer Letter
                                        </h4>
                                    </div>
                                    <OfferLetterCard 
                                        offer={selectedAppOffer} 
                                        onUpdate={() => api.getOfferForApplication(selectedApp.id).then(setSelectedAppOffer)} 
                                    />
                                </section>
                            )}

                            {/* Chat Section */}
                            <section className="bg-secondary/5 rounded-[2rem] border border-border/10 overflow-hidden">
                                <div className="p-6 flex items-center justify-between bg-primary/[0.02]">
                                    <div className="flex items-center gap-3">
                                        <MessageSquare className="w-5 h-5 text-primary" />
                                        <h4 className="text-[13px] font-bold text-primary/90">
                                            Messages with Recruiter
                                        </h4>
                                    </div>
                                    <ChevronRight className="w-4 h-4 text-muted-foreground/40 -rotate-90" />
                                </div>
                                <div className="h-[400px]">
                                    {selectedApp && user && (
                                        <CandidateChat 
                                            applicationId={selectedApp.id} 
                                            currentUser={user}
                                            isFloating={false}
                                        />
                                    )}
                                </div>
                            </section>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
}

