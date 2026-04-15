import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/api";
import { Loader2, Briefcase, Video, Calendar, ShieldAlert, CheckCircle2, Clock, ListChecks, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const applicationStatusConfig = {
    new: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    screening: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    interview: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    hired: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    rejected: "bg-destructive/10 text-destructive border-destructive/20",
};

export function UserActivityModal({ user, open, onOpenChange }) {
    const [activity, setActivity] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open && user?.id) {
            fetchActivity();
        }
    }, [open, user?.id]);

    const fetchActivity = async () => {
        try {
            setLoading(true);
            const data = await api.get(`/api/users/${user.id}/activity`);
            setActivity(data);
        } catch (err) {
            console.error("Failed to fetch user activity:", err);
        } finally {
            setLoading(false);
        }
    };

    const renderHRActivity = () => (
        <div className="pb-6">
            <Tabs defaultValue="jobs" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6">
                    <TabsTrigger value="jobs" className="gap-2">
                        <Briefcase className="w-4 h-4" />
                        Job Postings
                        <Badge variant="secondary" className="ml-1 h-5 min-w-[20px] flex items-center justify-center p-0">
                            {activity?.posted_jobs?.length || 0}
                        </Badge>
                    </TabsTrigger>
                    <TabsTrigger value="requests" className="gap-2">
                        <ShieldAlert className="w-4 h-4" />
                        Resume Requests
                        <Badge variant="secondary" className="ml-1 h-5 min-w-[20px] flex items-center justify-center p-0 bg-amber-500/10 text-amber-600">
                            {activity?.resume_requests?.length || 0}
                        </Badge>
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="jobs">
                    <div className="bg-card rounded-xl border border-border overflow-hidden">
                        <div className="max-h-[400px] overflow-y-auto">
                            <Table>
                                <TableHeader className="bg-muted/50 sticky top-0 z-10">
                                    <TableRow>
                                        <TableHead>Title</TableHead>
                                        <TableHead>Location</TableHead>
                                        <TableHead>Applicants</TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {!activity?.posted_jobs?.length ? (
                                        <TableRow>
                                            <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                                                No jobs posted yet.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        activity.posted_jobs.map((job) => (
                                            <TableRow key={job.id}>
                                                <TableCell className="font-medium">{job.title}</TableCell>
                                                <TableCell className="text-muted-foreground">{job.location || "N/A"}</TableCell>
                                                <TableCell>{job.applicant_count || 0}</TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className={cn("capitalize font-normal", job.status === "active" ? "bg-emerald-500/10 text-emerald-500" : "bg-muted")}>
                                                        {job.status}
                                                    </Badge>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="requests">
                    <div className="bg-card rounded-xl border border-border overflow-hidden">
                        <div className="max-h-[400px] overflow-y-auto">
                            <Table>
                                <TableHeader className="bg-muted/50 sticky top-0 z-10">
                                    <TableRow>
                                        <TableHead>Candidate (Masked)</TableHead>
                                        <TableHead>Job</TableHead>
                                        <TableHead>Requested On</TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {!activity?.resume_requests?.length ? (
                                        <TableRow>
                                            <TableCell colSpan={4} className="text-center py-12">
                                                <div className="flex flex-col items-center gap-2 opacity-60">
                                                    <ListChecks className="w-8 h-8 text-muted-foreground" />
                                                    <p className="text-muted-foreground font-medium">No resume requests found.</p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        activity.resume_requests.map((req) => (
                                            <TableRow key={req.application_id}>
                                                <TableCell className="font-mono text-[11px] font-bold text-primary">{req.masked_name}</TableCell>
                                                <TableCell className="text-sm font-medium">{req.job_title}</TableCell>
                                                <TableCell className="text-xs text-muted-foreground">
                                                    {req.requested_at ? new Date(req.requested_at).toLocaleDateString() : "N/A"}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className={cn("gap-1 font-normal", req.status === "unlocked" ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-amber-500/10 text-amber-600 border-amber-500/20")}>
                                                        {req.status === "unlocked" ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                                                        {req.status}
                                                    </Badge>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );

    const renderStudentActivity = () => (
        <div className="pb-6">
            <Tabs defaultValue="applications" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6">
                    <TabsTrigger value="applications" className="gap-2">
                        <Briefcase className="w-4 h-4" />
                        Job Applications
                        <Badge variant="secondary" className="ml-1 h-5 min-w-[20px] flex items-center justify-center p-0">
                            {activity?.applications?.length || 0}
                        </Badge>
                    </TabsTrigger>
                    <TabsTrigger value="webinars" className="gap-2">
                        <Video className="w-4 h-4" />
                        Webinars
                        <Badge variant="secondary" className="ml-1 h-5 min-w-[20px] flex items-center justify-center p-0 bg-primary/10 text-primary">
                            {activity?.webinar_registrations?.length || 0}
                        </Badge>
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="applications">
                    <div className="bg-card rounded-xl border border-border overflow-hidden">
                        <div className="max-h-[400px] overflow-y-auto">
                            <Table>
                                <TableHeader className="bg-muted/50 sticky top-0 z-10">
                                    <TableRow>
                                        <TableHead>Job Title</TableHead>
                                        <TableHead>Location</TableHead>
                                        <TableHead>Applied On</TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {!activity?.applications?.length ? (
                                        <TableRow>
                                            <TableCell colSpan={4} className="text-center py-12">
                                                <div className="flex flex-col items-center gap-2 opacity-60">
                                                    <Briefcase className="w-8 h-8 text-muted-foreground" />
                                                    <p className="text-muted-foreground font-medium">No job applications found.</p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        activity.applications.map((app) => (
                                            <TableRow key={app.id}>
                                                <TableCell className="font-medium">
                                                    {app.job?.title || "Unknown Position"}
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    {app.job?.location || "Remote"}
                                                </TableCell>
                                                <TableCell className="text-sm">
                                                    {new Date(app.created_at).toLocaleDateString()}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className={cn("capitalize font-normal", applicationStatusConfig[app.status] || "bg-muted")}>
                                                        {app.status}
                                                    </Badge>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="webinars">
                    <div className="bg-card rounded-xl border border-border overflow-hidden">
                        <div className="max-h-[400px] overflow-y-auto">
                            <Table>
                                <TableHeader className="bg-muted/50 sticky top-0 z-10">
                                    <TableRow>
                                        <TableHead>Webinar Title</TableHead>
                                        <TableHead>Event Date</TableHead>
                                        <TableHead>Payment</TableHead>
                                        <TableHead>Attendance</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {!activity?.webinar_registrations?.length ? (
                                        <TableRow>
                                            <TableCell colSpan={4} className="text-center py-12">
                                                <div className="flex flex-col items-center gap-2 opacity-60">
                                                    <Video className="w-8 h-8 text-muted-foreground" />
                                                    <p className="text-muted-foreground font-medium">No webinar registrations found.</p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        activity.webinar_registrations.map((reg) => (
                                            <TableRow key={reg.id}>
                                                <TableCell className="font-medium">
                                                    {reg.webinar?.title || "Unknown Webinar"}
                                                </TableCell>
                                                <TableCell className="text-muted-foreground text-sm">
                                                    {reg.webinar ? new Date(reg.webinar.start_datetime).toLocaleDateString() : "N/A"}
                                                </TableCell>
                                                <TableCell className="text-sm">
                                                    <div className="flex flex-col gap-1">
                                                        <Badge
                                                            variant="outline"
                                                            className={cn(
                                                                "w-fit capitalize font-normal text-[10px]",
                                                                reg.payment_status === "completed" ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"
                                                            )}
                                                        >
                                                            {reg.payment_status}
                                                        </Badge>
                                                        <span className="text-[10px] text-muted-foreground ml-1">Paid on {new Date(reg.registered_at).toLocaleDateString()}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant="secondary"
                                                        className={cn(
                                                            "capitalize font-normal",
                                                            reg.attendance_status === "attended" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                                                        )}
                                                    >
                                                        {reg.attendance_status}
                                                    </Badge>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-5xl max-h-[90vh] flex flex-col p-0 overflow-hidden rounded-2xl border-none shadow-2xl">
                <div className="bg-gradient-to-br from-primary/10 via-background to-background p-8 border-b border-border/50">
                    <DialogHeader>
                        <div className="flex items-center gap-4 mb-2">
                            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20">
                                <ListChecks className="w-6 h-6 text-primary" />
                            </div>
                            <div>
                                <DialogTitle className="text-2xl font-black tracking-tight">
                                    {user?.role === 'hr' ? 'Executive Activity' : 'Candidate Progress'}
                                </DialogTitle>
                                <DialogDescription className="text-sm font-medium opacity-70">
                                    Audit logs for <span className="text-primary font-bold">{user?.profile?.full_name || user?.email}</span>
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>
                </div>

                <div className="flex-1 overflow-hidden p-8">
                    <Tabs defaultValue={user?.role === 'hr' ? 'jobs' : 'applications'} className="h-full flex flex-col">
                        <TabsList className="grid w-full max-w-md grid-cols-2 mb-8 bg-secondary/30 p-1.5 rounded-2xl border border-border/50">
                            {user?.role === 'hr' ? (
                                <>
                                    <TabsTrigger value="jobs" className="rounded-xl data-[state=active]:bg-background data-[state=active]:shadow-md gap-2.5 font-bold text-xs uppercase tracking-wider py-2.5 transition-all">
                                        <Briefcase className="w-4 h-4" /> Posted Jobs
                                        <Badge variant="secondary" className="ml-1 h-5 min-w-[20px] bg-primary/10 text-primary border-none text-[10px]">
                                            {activity?.posted_jobs?.length || 0}
                                        </Badge>
                                    </TabsTrigger>
                                    <TabsTrigger value="requests" className="rounded-xl data-[state=active]:bg-background data-[state=active]:shadow-md gap-2.5 font-bold text-xs uppercase tracking-wider py-2.5 transition-all">
                                        <ShieldAlert className="w-4 h-4" /> Requests
                                        <Badge variant="secondary" className="ml-1 h-5 min-w-[20px] bg-amber-500/10 text-amber-600 border-none text-[10px]">
                                            {activity?.resume_requests?.length || 0}
                                        </Badge>
                                    </TabsTrigger>
                                </>
                            ) : (
                                <>
                                    <TabsTrigger value="applications" className="rounded-xl data-[state=active]:bg-background data-[state=active]:shadow-md gap-2.5 font-bold text-xs uppercase tracking-wider py-2.5 transition-all">
                                        <Briefcase className="w-4 h-4" /> Applications
                                        <Badge variant="secondary" className="ml-1 h-5 min-w-[20px] bg-primary/10 text-primary border-none text-[10px]">
                                            {activity?.applications?.length || 0}
                                        </Badge>
                                    </TabsTrigger>
                                    <TabsTrigger value="webinars" className="rounded-xl data-[state=active]:bg-background data-[state=active]:shadow-md gap-2.5 font-bold text-xs uppercase tracking-wider py-2.5 transition-all">
                                        <Video className="w-4 h-4" /> Events
                                        <Badge variant="secondary" className="ml-1 h-5 min-w-[20px] bg-purple-500/10 text-purple-600 border-none text-[10px]">
                                            {activity?.webinar_registrations?.length || 0}
                                        </Badge>
                                    </TabsTrigger>
                                </>
                            )}
                        </TabsList>

                        <div className="flex-1 overflow-hidden relative">
                            {loading ? (
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/50 backdrop-blur-sm z-50">
                                    <Loader2 className="w-12 h-12 animate-spin text-primary mb-4 opacity-40" />
                                    <p className="text-sm font-bold text-muted-foreground animate-pulse uppercase tracking-[2px]">Fetching Records...</p>
                                </div>
                            ) : null}

                            <ScrollArea className="h-full pr-4">
                                {user?.role === 'hr' ? (
                                    <>
                                        <TabsContent value="jobs" className="mt-0 focus-visible:ring-0">
                                            <div className="bg-card rounded-2xl border border-border/60 shadow-sm overflow-hidden mb-4">
                                                <Table>
                                                    <TableHeader className="bg-muted/30">
                                                        <TableRow className="hover:bg-transparent border-b border-border/40">
                                                            <TableHead className="py-4 pl-6 text-[10px] font-bold uppercase tracking-widest">Position Name</TableHead>
                                                            <TableHead className="text-[10px] font-bold uppercase tracking-widest">Work Location</TableHead>
                                                            <TableHead className="text-[10px] font-bold uppercase tracking-widest">Impact</TableHead>
                                                            <TableHead className="text-right pr-6 text-[10px] font-bold uppercase tracking-widest">Status</TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {!activity?.posted_jobs?.length ? (
                                                            <TableRow>
                                                                <TableCell colSpan={4} className="py-20 text-center">
                                                                    <div className="flex flex-col items-center gap-3 opacity-40">
                                                                        <Briefcase className="w-12 h-12 mb-2" />
                                                                        <p className="text-sm font-bold uppercase tracking-widest">No jobs recorded</p>
                                                                    </div>
                                                                </TableCell>
                                                            </TableRow>
                                                        ) : (
                                                            activity.posted_jobs.map((job) => (
                                                                <TableRow key={job.id} className="group hover:bg-muted/30 transition-colors border-b border-border/40 last:border-0">
                                                                    <TableCell className="py-4 pl-6">
                                                                        <span className="font-bold text-sm tracking-tight group-hover:text-primary transition-colors">{job.title}</span>
                                                                    </TableCell>
                                                                    <TableCell className="text-xs font-medium text-muted-foreground">
                                                                        {job.location || "Remote"}
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <div className="flex items-center gap-2">
                                                                            <Users className="w-3.5 h-3.5 text-muted-foreground" />
                                                                            <span className="text-xs font-bold">{job.applicant_count || 0} Applicants</span>
                                                                        </div>
                                                                    </TableCell>
                                                                    <TableCell className="text-right pr-6">
                                                                        <Badge variant="outline" className={cn("px-2.5 py-0.5 font-bold text-[9px] uppercase tracking-wide border-transparent", job.status === "active" ? "bg-emerald-500/10 text-emerald-600" : "bg-muted")}>
                                                                            {job.status}
                                                                        </Badge>
                                                                    </TableCell>
                                                                </TableRow>
                                                            ))
                                                        )}
                                                    </TableBody>
                                                </Table>
                                            </div>
                                        </TabsContent>

                                        <TabsContent value="requests" className="mt-0 focus-visible:ring-0">
                                            <div className="bg-card rounded-2xl border border-border/60 shadow-sm overflow-hidden mb-4">
                                                <Table>
                                                    <TableHeader className="bg-muted/30">
                                                        <TableRow className="hover:bg-transparent border-b border-border/40">
                                                            <TableHead className="py-4 pl-6 text-[10px] font-bold uppercase tracking-widest">Candidate ID</TableHead>
                                                            <TableHead className="text-[10px] font-bold uppercase tracking-widest">Target Job</TableHead>
                                                            <TableHead className="text-[10px] font-bold uppercase tracking-widest">Audit Date</TableHead>
                                                            <TableHead className="text-right pr-6 text-[10px] font-bold uppercase tracking-widest">Decision</TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {!activity?.resume_requests?.length ? (
                                                            <TableRow>
                                                                <TableCell colSpan={4} className="py-20 text-center">
                                                                    <div className="flex flex-col items-center gap-3 opacity-40">
                                                                        <ShieldAlert className="w-12 h-12 mb-2" />
                                                                        <p className="text-sm font-bold uppercase tracking-widest">Security clear: No requests</p>
                                                                    </div>
                                                                </TableCell>
                                                            </TableRow>
                                                        ) : (
                                                            activity.resume_requests.map((req) => (
                                                                <TableRow key={req.application_id} className="group hover:bg-muted/30 transition-colors border-b border-border/40 last:border-0">
                                                                    <TableCell className="py-4 pl-6">
                                                                        <span className="font-mono text-[10px] font-black py-1 px-2 rounded bg-primary/5 text-primary tracking-tighter ring-1 ring-primary/10">
                                                                            {req.masked_name}
                                                                        </span>
                                                                    </TableCell>
                                                                    <TableCell className="text-xs font-bold tracking-tight">
                                                                        {req.job_title}
                                                                    </TableCell>
                                                                    <TableCell className="text-[10px] font-bold text-muted-foreground uppercase opacity-70">
                                                                        {req.requested_at ? new Date(req.requested_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : "N/A"}
                                                                    </TableCell>
                                                                    <TableCell className="text-right pr-6">
                                                                        <Badge variant="outline" className={cn("gap-1.5 px-2.5 py-0.5 font-bold text-[9px] uppercase tracking-wide border-transparent", req.status === "unlocked" ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-600")}>
                                                                            {req.status === "unlocked" ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                                                                            {req.status}
                                                                        </Badge>
                                                                    </TableCell>
                                                                </TableRow>
                                                            ))
                                                        )}
                                                    </TableBody>
                                                </Table>
                                            </div>
                                        </TabsContent>
                                    </>
                                ) : (
                                    <>
                                        <TabsContent value="applications" className="mt-0 focus-visible:ring-0">
                                            <div className="bg-card rounded-2xl border border-border/60 shadow-sm overflow-hidden mb-4">
                                                <Table>
                                                    <TableHeader className="bg-muted/30">
                                                        <TableRow className="hover:bg-transparent border-b border-border/40">
                                                            <TableHead className="py-4 pl-6 text-[10px] font-bold uppercase tracking-widest">Applied to Position</TableHead>
                                                            <TableHead className="text-[10px] font-bold uppercase tracking-widest">Work Location</TableHead>
                                                            <TableHead className="text-[10px] font-bold uppercase tracking-widest">Entry Date</TableHead>
                                                            <TableHead className="text-right pr-6 text-[10px] font-bold uppercase tracking-widest">Stage</TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {!activity?.applications?.length ? (
                                                            <TableRow>
                                                                <TableCell colSpan={4} className="py-20 text-center">
                                                                    <div className="flex flex-col items-center gap-3 opacity-40">
                                                                        <Briefcase className="w-12 h-12 mb-2" />
                                                                        <p className="text-sm font-bold uppercase tracking-widest">No applications started</p>
                                                                    </div>
                                                                </TableCell>
                                                            </TableRow>
                                                        ) : (
                                                            activity.applications.map((app) => (
                                                                <TableRow key={app.id} className="group hover:bg-muted/30 transition-colors border-b border-border/40 last:border-0">
                                                                    <TableCell className="py-4 pl-6">
                                                                        <span className="font-bold text-sm tracking-tight group-hover:text-primary transition-colors">{app.job?.title || "Unknown Position"}</span>
                                                                    </TableCell>
                                                                    <TableCell className="text-xs font-medium text-muted-foreground">
                                                                        {app.job?.location || "Remote"}
                                                                    </TableCell>
                                                                    <TableCell className="text-[10px] font-bold text-muted-foreground uppercase opacity-70">
                                                                        {new Date(app.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                                                    </TableCell>
                                                                    <TableCell className="text-right pr-6">
                                                                        <Badge variant="outline" className={cn("px-2.5 py-0.5 font-bold text-[9px] uppercase tracking-wide border-transparent shadow-sm", applicationStatusConfig[app.status] || "bg-muted")}>
                                                                            {app.status}
                                                                        </Badge>
                                                                    </TableCell>
                                                                </TableRow>
                                                            ))
                                                        )}
                                                    </TableBody>
                                                </Table>
                                            </div>
                                        </TabsContent>

                                        <TabsContent value="webinars" className="mt-0 focus-visible:ring-0">
                                            <div className="bg-card rounded-2xl border border-border/60 shadow-sm overflow-hidden mb-4">
                                                <Table>
                                                    <TableHeader className="bg-muted/30">
                                                        <TableRow className="hover:bg-transparent border-b border-border/40">
                                                            <TableHead className="py-4 pl-6 text-[10px] font-bold uppercase tracking-widest">Webinar Session</TableHead>
                                                            <TableHead className="text-[10px] font-bold uppercase tracking-widest">Session Date</TableHead>
                                                            <TableHead className="text-[10px] font-bold uppercase tracking-widest">Financials</TableHead>
                                                            <TableHead className="text-right pr-6 text-[10px] font-bold uppercase tracking-widest">Engagement</TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {!activity?.webinar_registrations?.length ? (
                                                            <TableRow>
                                                                <TableCell colSpan={4} className="py-20 text-center">
                                                                    <div className="flex flex-col items-center gap-3 opacity-40">
                                                                        <Video className="w-12 h-12 mb-2" />
                                                                        <p className="text-sm font-bold uppercase tracking-widest">Zero events attended</p>
                                                                    </div>
                                                                </TableCell>
                                                            </TableRow>
                                                        ) : (
                                                            activity.webinar_registrations.map((reg) => (
                                                                <TableRow key={reg.id} className="group hover:bg-muted/30 transition-colors border-b border-border/40 last:border-0">
                                                                    <TableCell className="py-4 pl-6">
                                                                        <span className="font-bold text-sm tracking-tight group-hover:text-primary transition-colors">{reg.webinar?.title || "Unknown Webinar"}</span>
                                                                    </TableCell>
                                                                    <TableCell className="text-[10px] font-bold text-muted-foreground uppercase opacity-70">
                                                                        {reg.webinar ? new Date(reg.webinar.start_datetime).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : "N/A"}
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <div className="flex flex-col gap-0.5">
                                                                            <Badge
                                                                                variant="outline"
                                                                                className={cn(
                                                                                    "w-fit px-2 py-0 font-bold text-[8px] uppercase tracking-wide border-transparent",
                                                                                    reg.payment_status === "completed" ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-600"
                                                                                )}
                                                                            >
                                                                                • {reg.payment_status}
                                                                            </Badge>
                                                                            <span className="text-[8px] text-muted-foreground font-medium ml-2">Logged {new Date(reg.registered_at).toLocaleDateString()}</span>
                                                                        </div>
                                                                    </TableCell>
                                                                    <TableCell className="text-right pr-6">
                                                                        <Badge
                                                                            variant="secondary"
                                                                            className={cn(
                                                                                "px-2.5 py-0.5 font-bold text-[9px] uppercase tracking-wide border-none",
                                                                                reg.attendance_status === "attended" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                                                                            )}
                                                                        >
                                                                            {reg.attendance_status}
                                                                        </Badge>
                                                                    </TableCell>
                                                                </TableRow>
                                                            ))
                                                        )}
                                                    </TableBody>
                                                </Table>
                                            </div>
                                        </TabsContent>
                                    </>
                                )}
                            </ScrollArea>
                        </div>
                    </Tabs>
                </div>
            </DialogContent>
        </Dialog>
    );
}
