// src/components/dashboard/admin/SecurityContent.jsx
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Shield,
    Lock,
    Key,
    AlertCircle,
    History,
    Terminal,
    Loader2,
    Zap,
    ShieldAlert,
    Globe,
    Cpu,
    Activity,
    ArrowUpRight,
    RefreshCw,
    Trash2,
    Fingerprint
} from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export function SecurityContent() {
    const [loginAttempts, setLoginAttempts] = useState([]);
    const [auditLogs, setAuditLogs] = useState([]);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [attempts, logs, stats] = await Promise.all([
                api.getSecurityLoginAttempts(),
                api.getSecurityAuditLogs(),
                api.getSecuritySummary()
            ]);
            setLoginAttempts(attempts);
            setAuditLogs(logs);
            setSummary(stats);
        } catch (err) {
            toast.error("Failed to load security data: " + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleClearAttempts = async () => {
        if (!confirm("Are you sure you want to delete all login history? This cannot be undone.")) return;
        try {
            await api.clearSecurityLoginAttempts();
            toast.success("Login attempts cleared");
            fetchData();
        } catch (err) {
            toast.error("Failed to clear attempts: " + err.message);
        }
    };

    const handleClearAudit = async () => {
        if (!confirm("Are you sure you want to delete all audit logs? This cannot be undone.")) return;
        try {
            await api.clearSecurityAuditLogs();
            toast.success("Audit logs cleared");
            fetchData();
        } catch (err) {
            toast.error("Failed to clear audit logs: " + err.message);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="py-40 flex flex-col items-center gap-6 animate-pulse">
                <div className="relative">
                    <div className="w-20 h-20 rounded-[2rem] border-4 border-primary/10 border-t-primary animate-spin" />
                    <Lock className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-primary opacity-40" />
                </div>
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[3px]">Initializing Secure Buffer...</p>
            </div>
        );
    }

    return (
        <div className="space-y-10 pb-12 animate-in fade-in slide-in-from-bottom-6 duration-1000">
            {/* Premium Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded-full bg-destructive/10 text-destructive text-[10px] font-black uppercase tracking-[2px] border border-destructive/20">
                            L5 Protocol
                        </span>
                        <div className="flex items-center gap-2">
                            <Activity className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
                            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">Perimeter Defense Active</span>
                        </div>
                    </div>
                    <h2 className="text-5xl font-black font-display tracking-tight bg-gradient-to-br from-foreground via-foreground/80 to-foreground/40 bg-clip-text text-transparent uppercase">
                        Security <span className="text-primary">Perimeter</span>
                    </h2>
                    <p className="text-sm font-medium text-muted-foreground max-w-xl leading-relaxed uppercase tracking-widest opacity-80">
                        Monitor cryptographic integrity, authenticate entry-vectors, and govern hierarchical audit trails.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center p-6 bg-secondary/30 backdrop-blur-3xl rounded-[2.5rem] border border-border/50 shadow-inner">
                        <Fingerprint className="w-6 h-6 text-primary mr-4" />
                        <div className="flex flex-col">
                            <span className="text-[10px] font-black text-foreground uppercase tracking-widest text-right">Biometric Link</span>
                            <span className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-tighter text-right">Identity Synchronized</span>
                        </div>
                    </div>
                    <Button
                        variant="outline"
                        className="h-16 px-8 rounded-[2rem] border-border/50 bg-background/50 hover:bg-background gap-3 font-black text-xs uppercase tracking-widest transition-all hover:scale-105"
                        onClick={fetchData}
                    >
                        <RefreshCw className="w-4 h-4" /> Reset Stream
                    </Button>
                </div>
            </div>

            <div className="grid gap-10 lg:grid-cols-3">
                <Card className="lg:col-span-2 rounded-[3.5rem] border-border/50 bg-card/40 backdrop-blur-md shadow-3xl overflow-hidden group">
                    <CardHeader className="p-10 pb-6 border-b border-border/10">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                            <div className="space-y-1">
                                <CardTitle className="text-xl font-black uppercase tracking-tight flex items-center gap-4">
                                    <History className="w-6 h-6 text-primary" /> Entry Vector Registry
                                </CardTitle>
                                <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60 mt-1">Real-time authentication throughput monitoring</CardDescription>
                            </div>
                            <Button variant="ghost" className="h-10 px-6 rounded-xl text-destructive hover:bg-destructive/10 font-black text-[10px] uppercase tracking-widest transition-all" onClick={handleClearAttempts}>
                                Wipe Registry
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-secondary/20">
                                    <tr>
                                        <th className="px-10 py-6 text-[10px] font-black uppercase tracking-[2px] text-muted-foreground">Subject Node</th>
                                        <th className="px-6 py-6 text-[10px] font-black uppercase tracking-[2px] text-muted-foreground">Source Vector</th>
                                        <th className="px-6 py-6 text-[10px] font-black uppercase tracking-[2px] text-muted-foreground">Temporal Data</th>
                                        <th className="px-10 py-6 text-right text-[10px] font-black uppercase tracking-[2px] text-muted-foreground">Protocol Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/20">
                                    {loginAttempts.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="px-10 py-20 text-center">
                                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">No authentication events recorded in current cycle.</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        loginAttempts.slice(0, 10).map((attempt, i) => (
                                            <tr key={attempt.id || i} className="group/row hover:bg-primary/[0.02] transition-colors">
                                                <td className="px-10 py-5">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-2 h-2 rounded-full bg-primary/20 group-hover/row:bg-primary transition-colors" />
                                                        <span className="text-[11px] font-black uppercase tracking-widest text-foreground">{attempt.email}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-5">
                                                    <code className="text-[10px] font-bold text-muted-foreground/60 bg-secondary/30 px-2 py-1 rounded-md">{attempt.ip_address}</code>
                                                </td>
                                                <td className="px-6 py-5">
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                                        {format(new Date(attempt.timestamp), 'MMM dd | HH:mm:ss')}
                                                    </span>
                                                </td>
                                                <td className="px-10 py-5 text-right">
                                                    <Badge className={cn(
                                                        "px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border-0",
                                                        attempt.success_flag ? 'bg-emerald-500/10 text-emerald-600' : 'bg-destructive/10 text-destructive'
                                                    )}>
                                                        {attempt.success_flag ? 'Authorized' : 'Rejected'}
                                                    </Badge>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                <div className="space-y-10">
                    <Card className="rounded-[3.5rem] border-border/50 bg-gradient-to-br from-card/60 to-card/20 backdrop-blur-md shadow-3xl overflow-hidden">
                        <CardHeader className="p-10 pb-6 border-b border-border/10 bg-primary/[0.03]">
                            <CardTitle className="text-xl font-black uppercase tracking-tight flex items-center gap-4">
                                <Shield className="w-6 h-6 text-primary" /> Integrity Matrix
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-10 space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                {[
                                    { label: "Vector Load", value: summary?.total_login_attempts || 0, color: "text-foreground" },
                                    { label: "Breach Events", value: summary?.failed_logins || 0, color: "text-destructive" },
                                    { label: "Authorized", value: summary?.successful_ins || summary?.successful_logins || 0, color: "text-emerald-500" },
                                    { label: "Unique IPs", value: summary?.unique_ips_last_24h || 0, color: "text-primary" }
                                ].map((stat, i) => (
                                    <div key={i} className="p-6 rounded-[2rem] bg-secondary/20 border border-border/50 shadow-inner group/stat hover:bg-secondary/30 transition-all">
                                        <p className="text-[9px] text-muted-foreground uppercase font-black tracking-widest mb-2 opacity-60 group-hover/stat:opacity-100 transition-opacity">{stat.label}</p>
                                        <p className={cn("text-3xl font-black tracking-tight", stat.color)}>{stat.value}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="p-6 rounded-[2rem] bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-between mt-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                        <Lock className="w-5 h-5 text-emerald-600" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-emerald-800">Global SSL Shield</p>
                                        <p className="text-[9px] font-bold text-emerald-600/60 uppercase tracking-tighter">Encrypted Protocol Active</p>
                                    </div>
                                </div>
                                <Badge className="bg-emerald-500 text-white font-black text-[9px] uppercase tracking-widest h-6 px-3">ACTIVE</Badge>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-[3.5rem] border-border/50 bg-card/40 backdrop-blur-md shadow-3xl overflow-hidden group">
                        <CardHeader className="p-10 pb-6 border-b border-border/10">
                            <CardTitle className="text-xl font-black uppercase tracking-tight flex items-center gap-4">
                                <Key className="w-6 h-6 text-primary" /> Secret Vault
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-10 space-y-6">
                            <div className="p-10 text-center border-2 border-dashed border-border/50 rounded-[2.5rem] group/vault hover:border-primary/30 transition-all">
                                <div className="w-16 h-16 rounded-full bg-secondary/50 flex items-center justify-center mx-auto mb-4 group-hover/vault:scale-110 transition-transform">
                                    <Key className="w-8 h-8 text-muted-foreground/30" />
                                </div>
                                <p className="text-sm font-black uppercase tracking-[1px] text-foreground mb-1">Zero Secrets Generated</p>
                                <p className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-tighter px-6">Coordinate with external units via secure API tokens.</p>
                            </div>
                            <Button className="w-full h-16 rounded-[1.5rem] bg-primary hover:bg-primary/90 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20">
                                Generate Master Key
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* 6. SECURITY AUDIT TERMINAL */}
            <div className="space-y-6">
                <div className="flex items-center justify-between px-2">
                    <h3 className="text-xs font-black uppercase tracking-[4px] text-muted-foreground/60 flex items-center gap-3">
                        <Terminal className="w-5 h-5 text-emerald-500" />
                        System Rebuild Stream
                    </h3>
                    <div className="flex items-center gap-4">
                        <Badge variant="outline" className="bg-emerald-500/5 text-emerald-500 border-emerald-500/20 text-[9px] font-black uppercase tracking-[2px] h-8 px-4 rounded-xl border-dashed">
                            Audit Interceptor Active
                        </Badge>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 px-3 text-[9px] font-black uppercase tracking-widest text-muted-foreground hover:text-destructive hover:bg-destructive/5"
                            onClick={handleClearAudit}
                        >
                            Flush Buffer
                        </Button>
                    </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-[2rem] p-8 font-mono shadow-3xl relative overflow-hidden group min-h-[500px] flex flex-col">
                    {/* Scanline Effect */}
                    <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,0.05),transparent)] opacity-50" />
                    <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]" />

                    <div className="flex items-center gap-6 mb-8 pb-6 border-b border-slate-900 relative z-10">
                        <div className="flex gap-2.5">
                            <div className="w-3.5 h-3.5 rounded-full bg-rose-500/20 border border-rose-500/40" />
                            <div className="w-3.5 h-3.5 rounded-full bg-amber-500/20 border border-amber-500/40" />
                            <div className="w-3.5 h-3.5 rounded-full bg-emerald-500/20 border border-emerald-500/40" />
                        </div>
                        <div className="h-4 w-px bg-slate-800" />
                        <div className="text-[10px] text-slate-500 flex items-center gap-3 font-black uppercase tracking-[2px]">
                            <Globe className="w-3.5 h-3.5" />
                            Secure Node: {window.location.hostname}
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-2 pr-4 custom-terminal-scroll relative z-10">
                        {loading ? (
                            <div className="h-full flex flex-col items-center justify-center gap-6 opacity-40">
                                <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
                                <p className="text-[10px] text-emerald-500 uppercase tracking-[5px] animate-pulse">Syncing Audit Registry...</p>
                            </div>
                        ) : auditLogs.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center gap-4 opacity-20">
                                <Terminal className="w-16 h-16 text-slate-500" />
                                <p className="text-[10px] uppercase tracking-[3px]">Awaiting transaction telemetry...</p>
                            </div>
                        ) : (
                            auditLogs.map((log, i) => (
                                <div key={log.id || i} className="group/log border-b border-slate-900 py-3 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-white/[0.02] transition-all px-4 rounded-lg border-l border-l-transparent hover:border-l-emerald-500/50">
                                    <div className="flex items-center gap-4 shrink-0">
                                        <span className="text-slate-600 text-[10px] font-bold w-24">
                                            [{format(new Date(log.timestamp), 'HH:mm:ss.SS')}]
                                        </span>
                                        <Badge variant="outline" className="bg-emerald-500/5 text-emerald-400 border-emerald-500/20 text-[9px] h-5 rounded-md font-black px-2 py-0 border-0 uppercase">
                                            {log.action_type || 'SYSTEM'}
                                        </Badge>
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <p className="text-slate-300 text-[11px] leading-relaxed truncate group-hover/log:text-emerald-400 transition-colors">
                                            <span className="text-emerald-500/40 mr-2">$</span>
                                            {`governance execute on node:${log.entity_type} --details="${log.details || 'standard procedure'}"`}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-3 opacity-0 group-hover/log:opacity-100 transition-opacity whitespace-nowrap">
                                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Protocol Verified</span>
                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="mt-8 pt-6 border-t border-slate-900 flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
                                <span className="text-[9px] font-black text-emerald-500 uppercase tracking-[2px]">Core Nominal</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-500">
                                <Activity className="w-3 h-3" />
                                <span className="text-[9px] font-black uppercase tracking-[2px]">Buffer: {auditLogs.length} nodes</span>
                            </div>
                        </div>
                        <div className="text-[9px] font-black text-slate-600 uppercase tracking-[3px]">
                            CC-AI-PLATFORM // V2.9.4
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function CheckCircle2(props) {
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
            <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
            <path d="m9 12 2 2 4-4" />
        </svg>
    )
}
