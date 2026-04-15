import { useState, useEffect } from "react";
import {
    UserCheck,
    XCircle,
    Loader2,
    Building2,
    Mail,
    Calendar,
    CheckCircle2,
    Zap,
    ShieldAlert,
    Clock,
    ArrowUpRight,
    Search,
    Shield
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export function HRApprovals() {
    const [pendingHR, setPendingHR] = useState([]);
    const [approvedHR, setApprovedHR] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);
    const [activeTab, setActiveTab] = useState("pending");
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const fetchData = async () => {
        try {
            setLoading(true);
            const [pending, approved] = await Promise.all([
                api.listPendingHR(),
                api.listHRAccounts()
            ]);
            setPendingHR(pending);
            setApprovedHR(approved);
        } catch (err) {
            toast.error("Failed to load HR data: " + err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filteredData = (activeTab === "pending" ? pendingHR :
        activeTab === "approved" ? approvedHR : []).filter(hr =>
            hr.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            hr.company_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            hr.email?.toLowerCase().includes(searchTerm.toLowerCase())
        );

    const paginatedData = filteredData.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const handleApprove = async (id) => {
        try {
            setProcessingId(id);
            await api.approveHR(id);
            const approvedItem = pendingHR.find(h => h.id === id);
            setPendingHR((prev) => prev.filter((h) => h.id !== id));
            if (approvedItem) setApprovedHR(prev => [approvedItem, ...prev]);
            toast.success("HR account approved successfully");
        } catch (err) {
            toast.error("Failed to approve HR: " + err.message);
        } finally {
            setProcessingId(null);
        }
    };

    const handleReject = async (id) => {
        if (!confirm("Are you sure you want to reject this HR account? It will be removed from the system.")) return;
        try {
            setProcessingId(id);
            await api.rejectHR(id);
            setPendingHR((prev) => prev.filter((h) => h.id !== id));
            toast.success("HR account rejected and removed");
        } catch (err) {
            toast.error("Failed to reject HR: " + err.message);
        } finally {
            setProcessingId(null);
        }
    };

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-1000">
            {/* Premium Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 text-[10px] font-black uppercase tracking-[2px] border border-amber-500/20">
                            Verification Protocol
                        </span>
                        <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-muted-foreground animate-spin-slow" />
                            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">
                                {pendingHR.length} Pending Clearances
                            </span>
                        </div>
                    </div>
                    <h2 className="text-5xl font-black font-display tracking-tight bg-gradient-to-br from-foreground via-foreground/80 to-foreground/40 bg-clip-text text-transparent uppercase">
                        HR Gatekeeper <span className="text-primary">Approvals</span>
                    </h2>
                    <p className="text-sm font-medium text-muted-foreground max-w-xl leading-relaxed uppercase tracking-widest opacity-80">
                        Review and authorize corporate recruitment identities before ecosystem access is granted.
                    </p>
                </div>

                <div className="flex items-center p-6 bg-secondary/30 backdrop-blur-3xl rounded-[2.5rem] border border-border/50 shadow-inner group transition-all hover:bg-secondary/40">
                    <ShieldCheck className="w-6 h-6 text-emerald-500 mr-4 group-hover:scale-110 transition-transform" />
                    <div className="flex flex-col">
                        <span className="text-[10px] font-black text-foreground uppercase tracking-widest text-right">Entity Security</span>
                        <span className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-tighter text-right">L4 Authorization Required</span>
                    </div>
                </div>
            </div>

            {/* 4. MANAGEMENT CONSOLE TIER */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 space-y-8 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-primary/10 transition-colors" />

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                    <div className="flex items-center p-1.5 bg-secondary/30 backdrop-blur-3xl rounded-[1.5rem] border border-border/50 shadow-inner w-fit">
                        {[
                            { id: "pending", label: "Pending", icon: Clock },
                            { id: "approved", label: "Approved", icon: CheckCircle2 },
                            { id: "rejected", label: "Rejected", icon: XCircle },
                        ].map((t) => (
                            <button
                                key={t.id}
                                onClick={() => { setActiveTab(t.id); setCurrentPage(1); }}
                                className={cn(
                                    "px-6 py-2.5 rounded-[1.2rem] text-[10px] font-black uppercase tracking-widest transition-all duration-500 flex items-center gap-2",
                                    activeTab === t.id
                                        ? "bg-background text-primary shadow-xl shadow-primary/10"
                                        : "text-muted-foreground hover:text-foreground"
                                )}
                            >
                                <t.icon className="w-3.5 h-3.5" />
                                {t.label}
                            </button>
                        ))}
                    </div>

                    <div className="relative w-full md:w-80 group/search">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within/search:text-primary" />
                        <Input
                            placeholder="Search identities..."
                            className="pl-12 h-12 bg-secondary/30 border-border/50 rounded-xl font-medium placeholder:text-muted-foreground/40 focus:ring-primary/20"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="rounded-[2rem] border border-border/10 overflow-hidden relative z-10 transition-all">
                    <Table>
                        <TableHeader className="bg-secondary/20">
                            <TableRow className="hover:bg-transparent border-border/10">
                                <TableHead className="px-8 h-16 text-[9px] font-black uppercase tracking-[3px] text-muted-foreground">Entity / Company</TableHead>
                                <TableHead className="px-6 h-16 text-[9px] font-black uppercase tracking-[3px] text-muted-foreground">Contact Node</TableHead>
                                <TableHead className="px-6 h-16 text-[9px] font-black uppercase tracking-[3px] text-muted-foreground">Coordinates</TableHead>
                                <TableHead className="px-6 h-16 text-[9px] font-black uppercase tracking-[3px] text-muted-foreground">Temporal Data</TableHead>
                                <TableHead className="px-6 h-16 text-[9px] font-black uppercase tracking-[3px] text-muted-foreground">Registry Status</TableHead>
                                <TableHead className="px-8 h-16 text-right text-[9px] font-black uppercase tracking-[3px] text-muted-foreground">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-64 text-center">
                                        <div className="flex flex-col items-center gap-4 py-12">
                                            <Loader2 className="w-10 h-10 text-primary animate-spin" />
                                            <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Decrypting registry buffer...</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : paginatedData.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-64 text-center">
                                        <div className="flex flex-col items-center gap-4 py-12 opacity-30">
                                            <ShieldAlert className="w-12 h-12" />
                                            <p className="text-[10px] font-black uppercase tracking-widest leading-relaxed">
                                                Zero entities detected in current vector search.
                                            </p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                paginatedData.map((hr, i) => (
                                    <TableRow key={hr.id || i} className="group/row hover:bg-white/[0.02] border-border/5 transition-all">
                                        <TableCell className="px-8 py-5">
                                            <div className="flex items-center gap-4">
                                                <Avatar className="w-10 h-10 rounded-xl border border-border/50 bg-secondary/30">
                                                    <AvatarFallback className="text-primary font-black text-xs">
                                                        {hr.full_name?.charAt(0)}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="space-y-0.5">
                                                    <p className="text-sm font-black text-foreground">{hr.full_name}</p>
                                                    <p className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-widest">{hr.company_name || 'Individual Entity'}</p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="px-6 py-5">
                                            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                                                <Mail className="w-3.5 h-3.5 opacity-40" />
                                                {hr.email}
                                            </div>
                                        </TableCell>
                                        <TableCell className="px-6 py-5">
                                            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground/80 lowercase italic opacity-60">
                                                <MapPin className="w-3.5 h-3.5" />
                                                {hr.profile?.location || "Node Local"}
                                            </div>
                                        </TableCell>
                                        <TableCell className="px-6 py-5">
                                            <div className="flex flex-col space-y-0.5">
                                                {hr.created_at ? (
                                                    <>
                                                        <span className="text-[10px] font-black uppercase tracking-widest text-foreground">
                                                            {format(new Date(hr.created_at), 'HH:mm:ss')}
                                                        </span>
                                                        <span className="text-[9px] font-bold text-muted-foreground/50 uppercase tracking-tighter">
                                                            {format(new Date(hr.created_at), 'MMM dd, yyyy')}
                                                        </span>
                                                    </>
                                                ) : (
                                                    <span className="text-[9px] font-bold text-muted-foreground/30 uppercase">Timestamp Missing</span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="px-6 py-5">
                                            <Badge variant="outline" className={cn(
                                                "px-3 py-1 rounded-lg font-black text-[9px] uppercase tracking-widest border-0 transition-colors",
                                                activeTab === 'pending' ? 'bg-amber-500/10 text-amber-500' :
                                                    activeTab === 'approved' ? 'bg-emerald-500/10 text-emerald-500' :
                                                        'bg-rose-500/10 text-rose-500'
                                            )}>
                                                {activeTab}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="px-8 py-5 text-right">
                                            {activeTab === 'pending' ? (
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button
                                                        size="sm"
                                                        onClick={() => handleApprove(hr.id)}
                                                        disabled={processingId === hr.id}
                                                        className="h-10 px-5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black uppercase text-[9px] tracking-widest shadow-lg shadow-emerald-500/10"
                                                    >
                                                        {processingId === hr.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserCheck className="w-3.5 h-3.5 mr-2" />}
                                                        Approve
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => handleReject(hr.id)}
                                                        className="h-10 px-5 border-rose-500/20 text-rose-500 bg-rose-500/5 hover:bg-rose-500 hover:text-white rounded-xl font-black uppercase text-[9px] tracking-widest"
                                                    >
                                                        Reject
                                                    </Button>
                                                </div>
                                            ) : (
                                                <Button size="icon" variant="ghost" className="rounded-full w-9 h-9 opacity-20 hover:opacity-100 transition-opacity">
                                                    <ArrowUpRight className="w-4 h-4" />
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>

                {/* Pagination Matrix */}
                {filteredData.length > itemsPerPage && (
                    <div className="flex items-center justify-between pt-4 px-2 relative z-10">
                        <p className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest">
                            Showing <span className="text-foreground">{Math.min(filteredData.length, (currentPage - 1) * itemsPerPage + 1)}</span> - <span className="text-foreground">{Math.min(filteredData.length, currentPage * itemsPerPage)}</span> of <span className="text-foreground">{filteredData.length}</span> entities
                        </p>
                        <div className="flex items-center gap-3">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="h-10 px-5 rounded-xl border-border/50 text-[10px] font-black uppercase tracking-widest hover:bg-white/5 disabled:opacity-30 transition-all"
                            >
                                Back
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentPage(p => p + 1)}
                                disabled={currentPage * itemsPerPage >= filteredData.length}
                                className="h-10 px-5 rounded-xl border-border/50 text-[10px] font-black uppercase tracking-widest hover:bg-white/5 disabled:opacity-30 transition-all"
                            >
                                Advance
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function MapPin(props) {
    return (
        <svg
            {...props}
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
            <circle cx="12" cy="10" r="3" />
        </svg>
    )
}

function ShieldCheck(props) {
    return (
        <svg
            {...props}
            // xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
            <path d="m9 12 2 2 4-4" />
        </svg>
    )
}
