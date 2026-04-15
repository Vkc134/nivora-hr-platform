import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Users, Clock, Target, Calendar, BarChart3, TrendingUp, Zap, ArrowUpRight, MousePointer2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    ResponsiveContainer,
    Cell,
    Tooltip,
    AreaChart,
    Area
} from "recharts";
import { cn } from "@/lib/utils";

export function AnalyticsContent() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHRStats = async () => {
            try {
                const data = await api.get("/api/admin/analytics/hr");
                setStats(data);
            } catch (err) {
                console.error("Failed to fetch HR analytics:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchHRStats();
    }, []);

    if (loading) {
        return (
            <div className="space-y-8 animate-pulse">
                <div className="flex justify-between items-end gap-6 mb-12">
                    <div className="space-y-3">
                        <Skeleton className="h-12 w-64 rounded-2xl" />
                        <Skeleton className="h-4 w-48 rounded-lg" />
                    </div>
                    <Skeleton className="h-12 w-40 rounded-2xl" />
                </div>
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
                    {Array(4).fill(0).map((_, i) => (
                        <Skeleton key={i} className="h-44 rounded-[2rem]" />
                    ))}
                </div>
                <div className="grid gap-6 lg:grid-cols-3">
                    <Skeleton className="lg:col-span-2 h-[450px] rounded-[2.5rem]" />
                    <Skeleton className="h-[450px] rounded-[2.5rem]" />
                </div>
            </div>
        );
    }

    const metaStats = [
        {
            label: "Talent Pool",
            value: stats?.total_candidates?.toLocaleString() || "0",
            change: "+14.2%",
            trendingUp: true,
            icon: Users,
            color: "text-primary",
            bg: "bg-primary/10"
        },
        {
            label: "Velocity Index",
            value: stats?.avg_time_to_hire || "12d",
            change: "-2.4d",
            trendingUp: true,
            icon: Clock,
            color: "text-purple-500",
            bg: "bg-purple-500/10"
        },
        {
            label: "Acquisition Rate",
            value: stats?.hire_rate || "82%",
            change: "+5.1%",
            trendingUp: true,
            icon: Target,
            color: "text-emerald-500",
            bg: "bg-emerald-500/10"
        },
        {
            label: "Engagement",
            value: stats?.interviews_scheduled?.toString() || "48",
            change: "+12",
            trendingUp: true,
            icon: Calendar,
            color: "text-amber-500",
            bg: "bg-amber-500/10"
        }
    ];

    const trendData = [
        { name: "Mon", apps: 12, quality: 85 },
        { name: "Tue", apps: 18, quality: 78 },
        { name: "Wed", apps: 15, quality: 92 },
        { name: "Thu", apps: 24, quality: 88 },
        { name: "Fri", apps: 21, quality: 81 },
        { name: "Sat", apps: 10, quality: 95 },
        { name: "Sun", apps: 8, quality: 90 },
    ];

    return (
        <div className="space-y-10 pb-12 animate-in fade-in slide-in-from-bottom-6 duration-1000">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div>
                    <div className="flex items-center gap-3 mb-3">
                        <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-[2px] border border-primary/20">
                            Executive Suite
                        </span>
                        <span className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-[2px]">
                            Live Engine Connected
                        </span>
                    </div>
                    <h2 className="text-5xl font-black font-display tracking-tight bg-gradient-to-br from-foreground via-foreground/80 to-foreground/40 bg-clip-text text-transparent uppercase">
                        Recruitment <span className="text-primary">Intelligence</span>
                    </h2>
                    <p className="text-sm font-medium text-muted-foreground mt-3 max-w-lg opacity-80 leading-relaxed uppercase tracking-widest">
                        Analyzing high-fidelity talent data to optimize organizational throughput.
                    </p>
                </div>
                <div className="flex items-center gap-4 bg-secondary/20 backdrop-blur-3xl px-6 py-4 rounded-[2rem] border border-border/50 shadow-2xl shadow-primary/5 group transition-all hover:bg-secondary/30">
                    <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_12px_rgba(16,185,129,0.5)]" />
                    <div className="flex flex-col">
                        <span className="text-[10px] font-black text-foreground uppercase tracking-widest">Sync Active</span>
                        <span className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-tighter">Real-time Telemetry</span>
                    </div>
                    <Zap className="w-5 h-5 text-amber-500 ml-4 group-hover:scale-110 transition-transform" />
                </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
                {metaStats.map((stat, i) => (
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

            <div className="grid gap-8 lg:grid-cols-3">
                <Card className="lg:col-span-2 rounded-[3rem] border-border/50 bg-card/40 backdrop-blur-md shadow-3xl overflow-hidden group">
                    <CardHeader className="p-10 pb-0">
                        <div className="flex items-center justify-between mb-2">
                            <CardTitle className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                                <BarChart3 className="w-6 h-6 text-primary" />
                                Pipeline Velocity
                            </CardTitle>
                            <Button variant="ghost" size="icon" className="rounded-xl opacity-0 group-hover:opacity-100 transition-opacity">
                                <ArrowUpRight className="w-5 h-5" />
                            </Button>
                        </div>
                        <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
                            Current lifecycle volume distribution across active mandates
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-10 pt-4">
                        <div className="h-[350px] w-full mt-6">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={trendData}>
                                    <defs>
                                        <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10, fontWeight: 900 }}
                                        dy={15}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10, fontWeight: 900 }}
                                    />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Area
                                        type="monotone"
                                        dataKey="apps"
                                        stroke="hsl(var(--primary))"
                                        strokeWidth={4}
                                        fillOpacity={1}
                                        fill="url(#colorApps)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                <Card className="rounded-[3rem] border-border/50 bg-gradient-to-br from-card/60 to-card/20 backdrop-blur-md shadow-3xl overflow-hidden flex flex-col">
                    <CardHeader className="p-10 pb-6 border-b border-border/10 bg-primary/5">
                        <CardTitle className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                            <Zap className="w-6 h-6 text-amber-500" />
                            Efficiency Protocol
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-10 flex-1 flex flex-col justify-between">
                        <div className="space-y-8">
                            {[
                                { label: "Sourcing Efficiency", value: 88, color: "bg-primary" },
                                { label: "Screening Velocity", value: 65, color: "bg-purple-500" },
                                { label: "Interview Conversion", value: 42, color: "bg-emerald-500" },
                                { label: "Offer Acceptance", value: 94, color: "bg-amber-500" }
                            ].map((item, i) => (
                                <div key={i} className="space-y-3">
                                    <div className="flex justify-between items-end">
                                        <span className="text-[10px] font-black uppercase tracking-[2px] text-muted-foreground">{item.label}</span>
                                        <span className="text-sm font-black text-foreground">{item.value}%</span>
                                    </div>
                                    <div className="h-2 w-full bg-secondary/50 rounded-full overflow-hidden p-[1px] border border-border/30">
                                        <div
                                            className={cn("h-full rounded-full transition-all duration-1000 ease-out shadow-sm", item.color)}
                                            style={{ width: `${item.value}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-12 p-6 rounded-2xl bg-secondary/20 border border-border/50 border-dashed">
                            <div className="flex items-start gap-4">
                                <MousePointer2 className="w-5 h-5 text-primary mt-1" />
                                <div>
                                    <h4 className="text-[11px] font-black uppercase tracking-widest mb-1">AI Recommendation</h4>
                                    <p className="text-[10px] font-medium text-muted-foreground/80 leading-relaxed uppercase">
                                        Increase sourcing depth in "Engineering" division to stabilize pipeline conversion rates.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

function CustomTooltip({ active, payload, label }) {
    if (active && payload && payload.length) {
        return (
            <div className="bg-background/80 backdrop-blur-xl border border-border/50 p-6 rounded-2xl shadow-3xl">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-3 border-b border-border/50 pb-2">{label}</p>
                <div className="space-y-2">
                    <div className="flex items-center gap-3">
                        <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                        <p className="text-sm font-black text-foreground">
                            {payload[0].value} <span className="text-[10px] text-muted-foreground/60 font-bold uppercase tracking-tighter">Acquisitions</span>
                        </p>
                    </div>
                </div>
            </div>
        );
    }
    return null;
}
