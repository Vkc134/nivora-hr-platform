import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Loader2,
    Search,
    CreditCard,
    TrendingUp,
    Zap,
    ShieldCheck,
    Users,
    Building2,
    ArrowUpRight,
    Clock,
    Shield,
    Briefcase
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export function AdminSubscriptions() {
    const [loading, setLoading] = useState(true);
    const [subscriptions, setSubscriptions] = useState([]);
    const [search, setSearch] = useState("");

    useEffect(() => {
        fetchSubs();
    }, []);

    const fetchSubs = async () => {
        try {
            setLoading(true);
            const data = await api.adminGetAllSubscriptions();
            setSubscriptions(data);
        } catch (err) {
            toast.error("Failed to load subscriptions");
        } finally {
            setLoading(false);
        }
    };

    const filteredSubs = subscriptions.filter(sub =>
        sub.email.toLowerCase().includes(search.toLowerCase()) ||
        sub.plan_name.toLowerCase().includes(search.toLowerCase()) ||
        (sub.company && sub.company.toLowerCase().includes(search.toLowerCase()))
    );

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-1000">
            {/* Premium Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-600 text-[10px] font-black uppercase tracking-[2px] border border-purple-500/20">
                            Fiscal Oversight
                        </span>
                        <div className="flex items-center gap-2">
                            <Zap className="w-3.5 h-3.5 text-primary animate-pulse" />
                            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">
                                {subscriptions.length} Active Revenue Nodes
                            </span>
                        </div>
                    </div>
                    <h2 className="text-5xl font-black font-display tracking-tight bg-gradient-to-br from-foreground via-foreground/80 to-foreground/40 bg-clip-text text-transparent uppercase">
                        Platform <span className="text-primary">Billing</span>
                    </h2>
                    <p className="text-sm font-medium text-muted-foreground max-w-xl leading-relaxed uppercase tracking-widest opacity-80">
                        Monitor HR tier deployments, resource utilization, and ecosystem monetization throughput.
                    </p>
                </div>

                {/* Billing Overview Card */}
                <div className="flex items-center p-8 bg-secondary/30 backdrop-blur-3xl rounded-[2.5rem] border border-border/50 shadow-2xl group transition-all hover:bg-secondary/40 min-w-[320px]">
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mr-6 border border-primary/20">
                        <CreditCard className="w-6 h-6 text-primary group-hover:scale-110 transition-transform" />
                    </div>
                    <div className="space-y-1">
                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[3px]">System Status</span>
                        <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-black text-foreground">Operational</span>
                            <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">Active</span>
                        </div>
                        <div className="mt-2 text-[9px] font-bold text-muted-foreground/60 uppercase">Next Sync: Today, 11:59 PM</div>
                    </div>
                </div>
            </div>

            {/* Platform Tier Structure (Summary Row) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { name: 'Free Plan', users: '64%', icon: Users, color: 'text-slate-400' },
                    { name: 'Basic Tier', users: '28%', icon: Zap, color: 'text-indigo-400' },
                    { name: 'Pro Enterprise', users: '8%', icon: ShieldCheck, color: 'text-amber-400' },
                ].map((tier, i) => (
                    <div key={i} className="bg-white/5 border border-white/10 p-6 rounded-[2rem] flex items-center justify-between hover:bg-white/[0.08] transition-all cursor-pointer">
                        <div className="flex items-center gap-4">
                            <div className={cn("p-3 rounded-xl bg-white/5", tier.color)}>
                                <tier.icon className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-sm font-black uppercase text-foreground">{tier.name}</p>
                                <p className="text-[9px] font-bold text-muted-foreground uppercase">{tier.users} Adoption</p>
                            </div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-muted-foreground opacity-30" />
                    </div>
                ))}
            </div>

            {/* List Table */}
            <div className="bg-card/40 backdrop-blur-md rounded-[2.5rem] border border-border/50 shadow-3xl overflow-hidden">
                <div className="p-8 border-b border-border/10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-secondary/10">
                    <div className="space-y-1">
                        <h3 className="text-xl font-black uppercase tracking-tight text-foreground">Active Subscriptions</h3>
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Comprehensive billing registry across all HR tenants</p>
                    </div>
                    <div className="relative w-full sm:max-w-md group/search">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground group-focus-within/search:text-primary transition-all duration-300" />
                        <Input
                            type="search"
                            placeholder="Identify tenant by email or company..."
                            className="h-14 pl-12 pr-6 bg-background/50 border-border/50 focus-visible:ring-2 focus-visible:ring-primary/20 transition-all rounded-2xl font-bold tracking-tight shadow-inner"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader className="bg-secondary/20">
                            <TableRow className="hover:bg-transparent border-b border-border/50">
                                <TableHead className="w-[300px] py-8 pl-10 text-[10px] uppercase tracking-[2px] font-black text-muted-foreground">Subscriber Identification</TableHead>
                                <th className="px-6 py-8 text-[10px] uppercase tracking-[2px] font-black text-muted-foreground text-left">Plan Tier</th>
                                <th className="px-6 py-8 text-[10px] uppercase tracking-[2px] font-black text-muted-foreground text-left">Resource Usage</th>
                                <th className="px-6 py-8 text-[10px] uppercase tracking-[2px] font-black text-muted-foreground text-left">Network Status</th>
                                <th className="px-6 py-8 text-[10px] uppercase tracking-[1px] font-black text-muted-foreground text-right pr-10">Period Expiration</th>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="py-40 text-center">
                                        <div className="flex flex-col items-center gap-6">
                                            <div className="relative">
                                                <div className="w-20 h-20 rounded-[2rem] border-4 border-primary/10 border-t-primary animate-spin" />
                                                <Shield className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-primary animate-pulse" />
                                            </div>
                                            <p className="text-xs font-black text-muted-foreground uppercase tracking-[3px] animate-pulse">Synchronizing Ledger Protocol...</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : filteredSubs.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="py-40 text-center">
                                        <div className="flex flex-col items-center gap-6 opacity-40">
                                            <div className="w-24 h-24 rounded-full bg-secondary/50 flex items-center justify-center">
                                                <Briefcase className="w-12 h-12 text-muted-foreground" />
                                            </div>
                                            <div className="space-y-2">
                                                <p className="text-2xl font-black uppercase tracking-tight text-foreground">Zero Deployments</p>
                                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Registry scan returned empty monetization set.</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredSubs.map((sub, idx) => (
                                    <TableRow key={sub.id || `sub-${idx}`} className="group hover:bg-primary/[0.02] transition-colors border-b border-border/40 last:border-0 hover:shadow-inner">
                                        <TableCell className="pl-10 py-8">
                                            <div className="flex items-center gap-6">
                                                <div className="w-14 h-14 rounded-2xl bg-secondary/50 flex items-center justify-center shrink-0 border border-border/50 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-xl">
                                                    <Users className="w-7 h-7 text-muted-foreground/60 group-hover:text-primary transition-colors" />
                                                </div>
                                                <div className="space-y-1.5 min-w-0">
                                                    <p className="font-black text-base tracking-tight text-foreground group-hover:text-primary transition-colors uppercase">
                                                        {sub.email}
                                                    </p>
                                                    <p className="text-[10px] font-black text-muted-foreground/60 flex items-center gap-2 uppercase tracking-widest bg-secondary/30 px-3 py-1 rounded-xl w-fit">
                                                        <Building2 className="w-3.5 h-3.5 text-primary/50" />
                                                        {sub.company || 'Corporate Unassigned'}
                                                    </p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="px-6">
                                            <Badge variant="outline" className="px-5 py-2 rounded-xl bg-purple-500/5 text-purple-600 border-purple-500/20 font-black text-[11px] uppercase tracking-widest shadow-sm">
                                                {sub.plan_name}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="px-6">
                                            <div className="space-y-2">
                                                <div className="flex justify-between items-end">
                                                    <span className="text-[11px] font-black text-foreground">{sub.resume_usage || 0} / {sub.resume_limit === -1 ? "∞" : (sub.resume_limit || 30)}</span>
                                                    <span className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-tighter">Quota Usage</span>
                                                </div>
                                                <div className="h-2 w-32 bg-secondary/30 rounded-full overflow-hidden p-0.5 border border-border/20">
                                                    <div
                                                        className={cn(
                                                            "h-full rounded-full transition-all duration-1000",
                                                            (sub.resume_usage / (sub.resume_limit === -1 ? 100 : sub.resume_limit)) > 0.8 ? "bg-amber-500" : "bg-primary"
                                                        )}
                                                        style={{ width: `${Math.min(100, (sub.resume_usage / (sub.resume_limit === -1 ? 100 : (sub.resume_limit || 30))) * 100)}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="px-6">
                                            <div className="flex items-center gap-3">
                                                <div className={cn(
                                                    "w-2.5 h-2.5 rounded-full shadow-lg",
                                                    sub.status === "active" ? "bg-emerald-500 shadow-emerald-500/40" : "bg-muted shadow-muted/40"
                                                )} />
                                                <span className={cn(
                                                    "text-[10px] font-black uppercase tracking-widest",
                                                    sub.status === "active" ? "text-emerald-600" : "text-muted-foreground"
                                                )}>
                                                    {sub.status}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="px-6 text-right pr-10">
                                            <div className="flex flex-col items-end gap-1">
                                                <span className="text-[11px] font-black uppercase tracking-widest text-muted-foreground">
                                                    {new Date(sub.current_period_end).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </span>
                                                <span className="text-[9px] font-bold text-muted-foreground/30 uppercase tracking-tighter italic">End of Lifecycle</span>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </div>
    );
}
