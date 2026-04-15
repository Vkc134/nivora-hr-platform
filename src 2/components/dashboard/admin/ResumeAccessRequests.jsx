import { useState, useEffect } from "react";
import {
    FileText,
    Loader2,
    CheckCircle2,
    Clock,
    ShieldCheck,
    AlertCircle,
    RefreshCw,
    Lock,
    Unlock,
    Briefcase,
    Calendar,
    User,
    Mail,
    UserCog,
    CheckSquare,
    Trash2,
    ShieldAlert,
    Zap,
    ArrowUpRight
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useUser } from "@/contexts/UserContext";

export function ResumeAccessRequests() {
    const { user } = useUser();
    const isAdmin = user?.role === "admin";
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submittingBulk, setSubmittingBulk] = useState(false);
    const [approvingIds, setApprovingIds] = useState(new Set());

    const fetchRequests = async () => {
        if (!isAdmin) {
            setLoading(false);
            return;
        }
        try {
            setLoading(true);
            const data = await api.fetchResumeRequests();
            setRequests(data);
        } catch (err) {
            toast.error("Failed to load access records: " + err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const handleApprove = async (applicationId) => {
        if (!isAdmin) return;
        setApprovingIds((prev) => new Set(prev).add(applicationId));
        try {
            await api.approveResumeRequest(applicationId);
            toast.success("Access approved successfully");
            setRequests((prev) =>
                prev.filter((r) => r.application_id !== applicationId)
            );
        } catch (err) {
            toast.error("Approval failed: " + err.message);
        } finally {
            setApprovingIds((prev) => {
                const next = new Set(prev);
                next.delete(applicationId);
                return next;
            });
        }
    };

    const handleApproveAll = async () => {
        if (!isAdmin) return;
        if (!confirm("Approve all pending resume access requests?")) return;

        try {
            setSubmittingBulk(true);
            const res = await api.bulkApproveResumeRequests();
            toast.success(res.message);
            setRequests([]);
        } catch (err) {
            toast.error("Bulk approval failed: " + err.message);
        } finally {
            setSubmittingBulk(false);
        }
    };

    const handleClearAll = async () => {
        if (!isAdmin) return;
        if (!confirm("Clear all pending access requests?")) return;

        try {
            setSubmittingBulk(true);
            const res = await api.clearAllResumeRequests();
            toast.success(res.message);
            setRequests([]);
        } catch (err) {
            toast.error("Clear operation failed: " + err.message);
        } finally {
            setSubmittingBulk(false);
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return "N/A";
        return new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        }).format(new Date(dateStr));
    };

    return (
        <TooltipProvider>
            <div className="space-y-6">
                {/* Header Section */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 mb-2">
                            <Badge variant="secondary" className="bg-amber-50 text-amber-700 border-amber-100 font-bold px-2 py-0">
                                Pending Review
                            </Badge>
                            <span className="text-xs text-muted-foreground font-medium">
                                {requests.length} active requests
                            </span>
                        </div>
                        <h2 className="text-3xl font-bold tracking-tight">Resume Access Audit</h2>
                        <p className="text-sm text-muted-foreground max-w-xl">
                            Review and authorize HR requests for candidate contact information.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        {isAdmin && requests.length > 0 && (
                            <div className="flex items-center gap-2 p-1 bg-secondary/50 rounded-lg border border-border">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-9 px-3 text-rose-600 hover:text-rose-700 hover:bg-rose-50 font-semibold text-xs"
                                    onClick={handleClearAll}
                                    disabled={loading || submittingBulk}
                                >
                                    <Trash2 className="w-3.5 h-3.5 mr-2" />
                                    Clear All
                                </Button>
                                <Button
                                    size="sm"
                                    className="h-9 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs"
                                    onClick={handleApproveAll}
                                    disabled={loading || submittingBulk}
                                >
                                    <CheckSquare className="w-3.5 h-3.5 mr-2" />
                                    Approve All
                                </Button>
                            </div>
                        )}
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-10 w-10 rounded-lg"
                            onClick={fetchRequests}
                            disabled={loading || submittingBulk}
                        >
                            <RefreshCw className={cn("w-4 h-4", loading && "animate-spin text-primary")} />
                        </Button>
                    </div>
                </div>

                {/* Information Banner */}
                <div className="flex flex-col sm:flex-row items-center gap-6 p-6 rounded-xl bg-slate-50 border border-slate-100 shadow-sm group">
                    <div className="w-14 h-14 rounded-lg bg-white flex items-center justify-center border border-slate-200 shrink-0 shadow-sm">
                        <Lock className="w-6 h-6 text-slate-600" />
                    </div>
                    <div className="space-y-1 flex-1">
                        <p className="text-xs font-bold text-slate-800 uppercase tracking-wider font-display">Security Policy</p>
                        <p className="text-sm text-muted-foreground">
                            {isAdmin
                                ? "Administrative approval is required to reveal full candidate contact details to HR providers. All actions are logged for security."
                                : "Candidate contact details are hidden until an administrator approves your access request."}
                        </p>
                    </div>
                </div>

                {/* Records Table */}
                <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader className="bg-secondary/30">
                                <TableRow className="hover:bg-transparent border-b border-border">
                                    <TableHead className="py-4 px-6 text-xs font-semibold text-muted-foreground">Candidate</TableHead>
                                    {isAdmin && <TableHead className="py-4 text-xs font-semibold text-rose-600">Identity Details</TableHead>}
                                    <TableHead className="py-4 text-xs font-semibold text-muted-foreground">Requester</TableHead>
                                    <TableHead className="py-4 text-xs font-semibold text-muted-foreground">Job Title</TableHead>
                                    <TableHead className="py-4 text-xs font-semibold text-muted-foreground">Requested At</TableHead>
                                    <TableHead className="py-4 text-xs font-semibold text-muted-foreground text-center">Status</TableHead>
                                    <TableHead className="py-4 px-6 text-right text-xs font-semibold text-muted-foreground">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={isAdmin ? 7 : 6} className="py-32 text-center">
                                            <div className="flex flex-col items-center gap-4">
                                                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                                                <p className="text-sm text-muted-foreground font-medium">Fetching requests...</p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : requests.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={isAdmin ? 7 : 6} className="py-32 text-center">
                                            <div className="flex flex-col items-center gap-4 opacity-50">
                                                <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center">
                                                    <CheckCircle2 className="w-8 h-8 text-muted-foreground" />
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-lg font-semibold">No pending requests</p>
                                                    <p className="text-sm text-muted-foreground">All resume access requests have been processed.</p>
                                                </div>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    requests.map((req, idx) => (
                                        <TableRow
                                            key={req.application_id}
                                            className="group border-b border-border/50 hover:bg-secondary/30 transition-colors"
                                        >
                                            <TableCell className="py-4 px-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-[10px] font-bold text-muted-foreground border border-border">
                                                        CF
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-sm truncate">
                                                            {req.masked_candidate_name || `Candidate-${req.application_id?.toString().slice(-4).toUpperCase()}`}
                                                        </p>
                                                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-medium uppercase tracking-tight">
                                                            <Lock className="w-2.5 h-2.5" /> Hidden
                                                        </div>
                                                    </div>
                                                </div>
                                            </TableCell>

                                            {isAdmin && (
                                                <TableCell className="py-4">
                                                    <div className="space-y-1 p-3 bg-rose-50 rounded-lg border border-rose-100">
                                                        <p className="text-xs font-bold text-rose-700 flex items-center gap-2">
                                                            <User className="w-3 h-3" />
                                                            {req.candidate_full_name || "Unknown"}
                                                        </p>
                                                        <p className="text-[10px] text-rose-600/70 flex items-center gap-2 font-medium">
                                                            <Mail className="w-3 h-3" />
                                                            {req.candidate_email}
                                                        </p>
                                                    </div>
                                                </TableCell>
                                            )}

                                            <TableCell className="py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600 border border-teal-100">
                                                        <UserCog className="w-4 h-4" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-xs font-bold text-foreground truncate">
                                                            {req.hr_requester_name || "HR Member"}
                                                        </p>
                                                        <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-tight opacity-70">HR Provider</p>
                                                    </div>
                                                </div>
                                            </TableCell>

                                            <TableCell className="py-4">
                                                <div className="flex items-center gap-2">
                                                    <Briefcase className="w-3 h-3 text-muted-foreground" />
                                                    <p className="text-xs font-semibold text-foreground/80 truncate max-w-[150px]">
                                                        {req.job_title}
                                                    </p>
                                                </div>
                                            </TableCell>

                                            <TableCell className="py-4">
                                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium tabular-nums">
                                                    <Calendar className="w-3 h-3 opacity-60" />
                                                    {formatDate(req.unlock_requested_at)}
                                                </div>
                                            </TableCell>

                                            <TableCell className="py-4 text-center">
                                                <Badge
                                                    className="inline-flex px-3 py-0.5 rounded-full bg-amber-50 text-amber-700 border-amber-100 font-bold text-[10px] uppercase tracking-wider"
                                                >
                                                    Pending
                                                </Badge>
                                            </TableCell>

                                            <TableCell className="py-4 px-6 text-right">
                                                {isAdmin ? (
                                                    <Button
                                                        size="sm"
                                                        className="h-9 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all"
                                                        disabled={approvingIds.has(req.application_id)}
                                                        onClick={() => handleApprove(req.application_id)}
                                                    >
                                                        {approvingIds.has(req.application_id) ? (
                                                            <Loader2 className="w-4 h-4 animate-spin" />
                                                        ) : (
                                                            <>
                                                                <Unlock className="w-3.5 h-3.5 mr-2" />
                                                                Approve
                                                            </>
                                                        )}
                                                    </Button>
                                                ) : (
                                                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider opacity-60">Pending Admin Review</span>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </div>
        </TooltipProvider>
    );
}
