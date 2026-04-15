//src/components/dashboard/admin/PlatformAnalytics.jsx
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
    Users,
    Briefcase,
    TrendingUp,
    DollarSign,
    Activity,
    ShieldCheck,
    Loader2,
    Zap,
    ArrowUpRight,
    MousePointer2,
    PieChart as PieChartIcon,
    BarChart3,
    Globe
} from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    BarChart,
    Bar,
    Cell
} from "recharts";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export function PlatformAnalytics() {
    const [platformData, setPlatformData] = useState(null);
    const [distributionData, setDistributionData] = useState(null);
    const [trendData, setTrendData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [timeframe, setTimeframe] = useState("monthly");

    const fetchData = async (period = timeframe) => {
        try {
            setLoading(true);
            const [p, d, t] = await Promise.all([
                api.getAnalyticsPlatform(period),
                api.getAnalyticsUserDistribution(),
                api.getAnalyticsApplicationTrend()
            ]);
            setPlatformData(p);
            setDistributionData(d);
            setTrendData(t);
        } catch (err) {
            console.error(err);
            toast.error("Failed to load analytics: " + err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData(timeframe);
    }, [timeframe]);

    if (loading) {
        return (
            <div className="space-y-10 animate-pulse">
                <div className="flex justify-between items-end gap-6 mb-12">
                    <div className="space-y-3">
                        <Skeleton className="h-12 w-80 rounded-2xl" />
                        <Skeleton className="h-4 w-64 rounded-lg" />
                    </div>
                    <Skeleton className="h-12 w-48 rounded-2xl" />
                </div>
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
                    {Array(4).fill(0).map((_, i) => (
                        <Skeleton key={i} className="h-44 rounded-[2.5rem]" />
                    ))}
                </div>
                <div className="grid gap-8 lg:grid-cols-2">
                    <Skeleton className="h-[500px] rounded-[3rem]" />
                    <Skeleton className="h-[500px] rounded-[3rem]" />
                </div>
            </div>
        );
    }

    const adminStats = [
        {
            label: "Platform Revenue",
            value: platformData?.total_revenue !== undefined ? `$${platformData.total_revenue.toLocaleString()}` : "$0",
            change: "+24.8%",
            icon: DollarSign,
            color: "text-emerald-500",
            bg: "bg-emerald-500/10"
        },
        {
            label: "Active Mandates",
            value: platformData?.active_jobs !== undefined ? platformData.active_jobs.toLocaleString() : "0",
            change: "+12.5%",
            icon: Briefcase,
            color: "text-blue-500",
            bg: "bg-blue-500/10"
        },
        {
            label: "Ecosystem Size",
            value: distributionData ? ((distributionData.students || 0) + (distributionData.jobseekers || 0)).toLocaleString() : "0",
            change: "+8.2%",
            icon: Users,
            color: "text-primary",
            bg: "bg-primary/10"
        },
        {
            label: "Active Protocols",
            value: platformData?.total_subscriptions !== undefined ? platformData.total_subscriptions.toLocaleString() : "0",
            change: "+18.4%",
            icon: ShieldCheck,
            color: "text-purple-500",
            bg: "bg-purple-500/10"
        }
    ];

    const calculatePercent = (count) => {
        if (!distributionData || !distributionData.total) return 0;
        return Math.round(((count || 0) / distributionData.total) * 100);
    };

    const userDistribution = [
        { role: "Academic Candidates", count: distributionData?.students || 0, percent: calculatePercent(distributionData?.students), color: "bg-primary" },
        { role: "Active Professionals", count: distributionData?.jobseekers || 0, percent: calculatePercent(distributionData?.jobseekers), color: "bg-blue-500" },
        { role: "Recruitment Units", count: distributionData?.hr || 0, percent: calculatePercent(distributionData?.hr), color: "bg-emerald-500" },
        { role: "System Operators", count: distributionData?.admin || 0, percent: calculatePercent(distributionData?.admin), color: "bg-amber-500" }
    ];

    return (
        <div className="space-y-12 pb-12 animate-in fade-in slide-in-from-bottom-6 duration-1000">
            {/* Premium Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-black uppercase tracking-[2px] border border-emerald-500/20">
                            Command Center
                        </span>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">System Online</span>
                        </div>
                    </div>
                    <h2 className="text-5xl font-black font-display tracking-tight bg-gradient-to-br from-foreground via-foreground/80 to-foreground/40 bg-clip-text text-transparent uppercase">
                        Platform <span className="text-primary">Telemetry</span>
                    </h2>
                    <p className="text-sm font-medium text-muted-foreground max-w-xl leading-relaxed uppercase tracking-widest opacity-80">
                        Real-time multi-tenant orchestration and ecosystem health monitoring.
                    </p>
                </div>

                <div className="flex items-center p-1.5 bg-secondary/30 backdrop-blur-3xl rounded-[2rem] border border-border/50 shadow-inner">
                    {["daily", "monthly", "yearly"].map((p) => (
                        <button
                            key={p}
                            onClick={() => setTimeframe(p)}
                            className={cn(
                                "px-8 py-3 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all duration-500",
                                timeframe === p
                                    ? "bg-background text-primary shadow-xl shadow-primary/10"
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            {p}
                        </button>
                    ))}
                </div>
            </div>

            {/* KPI Grid */}
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
                {adminStats.map((stat, i) => (
                    <div
                        key={i}
                        className="group relative bg-card/40 backdrop-blur-md p-8 rounded-[2.5rem] border border-border/50 shadow-2xl shadow-primary/5 hover:shadow-primary/15 transition-all duration-700 overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-primary/10 transition-colors" />
                        <div className="flex items-start justify-between mb-10 relative z-10">
                            <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center border transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 shadow-lg", stat.bg, `border-${stat.color.split('-')[1]}/20`)}>
                                <stat.icon className={cn("w-8 h-8", stat.color)} />
                            </div>
                            <Badge variant="outline" className="h-8 px-4 rounded-xl gap-2 bg-background/50 border-border/50 text-[10px] font-black uppercase tracking-widest">
                                <TrendingUp className="w-3 h-3 text-emerald-500" />
                                {stat.change}
                            </Badge>
                        </div>
                        <div className="space-y-1 relative z-10">
                            <p className="text-[11px] font-black text-muted-foreground uppercase tracking-[3px] opacity-60">
                                {stat.label}
                            </p>
                            <h3 className="text-3xl font-black tracking-tight text-foreground group-hover:text-primary transition-colors">
                                {stat.value}
                            </h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* 5. PREMIUM ANALYTICS GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* User Trajectory (Growth) Chart */}
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-10 space-y-8 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-indigo-500/10 group">
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <h3 className="text-2xl font-black tracking-tight text-foreground group-hover:text-indigo-400 transition-colors">User Trajectory</h3>
                            <p className="text-[10px] font-black uppercase tracking-[3px] text-muted-foreground/50">Subscription Expansion / 6 Months</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-500">
                            <TrendingUp className="w-6 h-6" />
                        </div>
                    </div>
                    <div className="h-[380px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={trendData}>
                                <defs>
                                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                <XAxis
                                    dataKey="month"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10, fontWeight: 900 }}
                                    dy={10}
                                />
                                <YAxis hide />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '16px',
                                        backdropFilter: 'blur(12px)',
                                        boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                                        fontSize: '10px',
                                        fontWeight: '900',
                                        textTransform: 'uppercase'
                                    }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="count"
                                    stroke="#6366f1"
                                    strokeWidth={4}
                                    fillOpacity={1}
                                    fill="url(#colorUsers)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Market Activity (Bar) Chart */}
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-10 space-y-8 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-emerald-500/10 group">
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <h3 className="text-2xl font-black tracking-tight text-foreground group-hover:text-emerald-400 transition-colors">Market Activity</h3>
                            <p className="text-[10px] font-black uppercase tracking-[3px] text-muted-foreground/50">Application Velocity / 6 Months</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500">
                            <Zap className="w-6 h-6" />
                        </div>
                    </div>
                    <div className="h-[380px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={trendData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                <XAxis
                                    dataKey="month"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10, fontWeight: 900 }}
                                    dy={10}
                                />
                                <YAxis hide />
                                <Tooltip
                                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                    contentStyle={{
                                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '16px',
                                        backdropFilter: 'blur(12px)',
                                        fontSize: '10px',
                                        fontWeight: '900',
                                        textTransform: 'uppercase'
                                    }}
                                />
                                <Bar dataKey="count" fill="#10b981" radius={[8, 8, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Platform Matrix Tier */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 pb-10">
                <div className="xl:col-span-2 bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-10 space-y-8 opacity-90 transition-opacity hover:opacity-100">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-[11px] font-black uppercase tracking-[4px] text-foreground/80">Global Ecosystem Matrix</h3>
                        <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest bg-emerald-500/5 text-emerald-400 border-emerald-500/20 border-dashed">
                            Node Frequency Optimal
                        </Badge>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {[
                            { label: "Session Duration", val: "14.2m", change: "+12%" },
                            { label: "Bounce Velocity", val: "22.4%", change: "-5%" },
                            { label: "Conversion Rate", val: "8.9%", change: "+24%" },
                            { label: "Node Latency", val: "42ms", change: "-8%" }
                        ].map((stat, i) => (
                            <div key={i} className="space-y-3 p-6 rounded-2xl bg-white/5 border border-white/5 group/tile hover:bg-white/[0.08] transition-all">
                                <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40 group-hover/tile:text-indigo-400 transition-colors">{stat.label}</p>
                                <div className="flex items-end justify-between">
                                    <h4 className="text-2xl font-black">{stat.val}</h4>
                                    <span className={cn("text-[10px] font-black px-2 py-0.5 rounded-lg", stat.change.startsWith('+') ? 'text-emerald-500 bg-emerald-500/10' : 'text-rose-500 bg-rose-500/10')}>{stat.change}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-[2.5rem] p-12 relative overflow-hidden group shadow-2xl shadow-indigo-600/20 transition-all hover:-translate-y-1">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full -mr-40 -mt-40 blur-3xl group-hover:bg-white/20 transition-all duration-1000" />
                    <div className="relative z-10 h-full flex flex-col justify-between space-y-8">
                        <div className="space-y-6">
                            <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20">
                                <Activity className="w-7 h-7 text-white animate-pulse" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-3xl font-black text-white leading-tight">Intelligence Report</h3>
                                <p className="text-indigo-100/70 text-xs font-medium leading-relaxed uppercase tracking-wider">Synthesize cross-platform telemetry data for audit.</p>
                            </div>
                        </div>
                        <Button className="h-16 bg-white text-indigo-600 hover:bg-indigo-50 rounded-2xl font-black uppercase text-[11px] tracking-widest shadow-2xl transition-all hover:scale-[1.02]">
                            Generate System Log
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function CustomTooltip({ active, payload, label }) {
    if (active && payload && payload.length) {
        return (
            <div className="bg-background/90 backdrop-blur-2xl border border-border/50 p-6 rounded-[1.5rem] shadow-3xl animate-in zoom-in-95 duration-200">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-3 border-b border-border/50 pb-2">{label}</p>
                <div className="flex items-center gap-4">
                    <div className="w-3 h-3 rounded-full bg-primary shadow-lg shadow-primary/40" />
                    <p className="text-sm font-black text-foreground">
                        {payload[0].value} <span className="text-[10px] text-muted-foreground/60 font-bold uppercase tracking-tighter">Event Logs</span>
                    </p>
                </div>
            </div>
        );
    }
    return null;
}
