import { useState, useEffect } from "react";
import {
    Bell,
    Search,
    Filter,
    Trash2,
    CheckCheck,
    Briefcase,
    Calendar,
    ShieldAlert,
    MessageSquare,
    Clock,
    ArrowRight
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

export function NotificationScreen() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const navigate = useNavigate();

    const formatDate = (dateString) => {
        if (!dateString) return "Processing...";
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return "Unknown Date";
        return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' at ' +
            date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const result = await api.listNotifications();
            setNotifications(result);
        } catch (err) {
            toast.error("Failed to load notifications");
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id) => {
        try {
            await api.markNotificationRead(id);
            setNotifications(notifications.map(n => n.id === id ? { ...n, read_status: true } : n));
        } catch (err) {
            toast.error("Update failed");
        }
    };

    const clearAll = async () => {
        if (!confirm("Are you sure you want to delete all notifications?")) return;
        try {
            await api.clearAllNotifications();
            setNotifications([]);
            toast.success("Inbox cleared");
        } catch (err) {
            toast.error("Action failed");
        }
    };

    const getTypeIcon = (type) => {
        switch (type) {
            case "transactional": return <ShieldAlert className="w-5 h-5 text-destructive" />;
            case "workflow": return <Briefcase className="w-5 h-5 text-primary" />;
            case "engagement": return <Calendar className="w-5 h-5 text-emerald-500" />;
            case "marketing": return <MessageSquare className="w-5 h-5 text-amber-500" />;
            default: return <Bell className="w-5 h-5" />;
        }
    };

    const filteredNotifications = notifications.filter(n =>
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.message.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-2 border-b border-border/50">
                <div>
                    <h1 className="text-3xl font-black font-display tracking-tight text-foreground flex items-center gap-3">
                        <Bell className="w-8 h-8 text-primary" />
                        Inbox
                    </h1>
                    <p className="text-muted-foreground mt-2 font-medium">Manage your applications, interview invites, and platform updates.</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" className="gap-2 h-11 px-5 rounded-xl font-bold text-xs uppercase tracking-wider shadow-sm" onClick={() => api.markAllNotificationsRead().then(fetchNotifications)}>
                        <CheckCheck className="w-4 h-4 text-emerald-500" /> Mark all read
                    </Button>
                    <Button variant="outline" className="gap-2 h-11 px-5 rounded-xl font-bold text-xs uppercase tracking-wider text-destructive hover:bg-destructive/10 shadow-sm" onClick={clearAll}>
                        <Trash2 className="w-4 h-4" /> Clear inbox
                    </Button>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-4">
                <div className="lg:col-span-1 space-y-6">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                        <Input
                            placeholder="Search history..."
                            className="pl-10 h-12 bg-secondary/30 border-border/50 rounded-xl font-medium focus-visible:ring-primary/20"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <Card className="rounded-2xl border-border/50 shadow-sm overflow-hidden">
                        <CardHeader className="bg-muted/30 pb-4 border-b border-border/50">
                            <CardTitle className="text-[10px] font-black uppercase tracking-[2px] text-muted-foreground">Inbox Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="divide-y divide-border/50">
                                <div className="flex justify-between items-center p-4">
                                    <span className="text-sm font-bold text-muted-foreground">Unread</span>
                                    <Badge variant="destructive" className="font-black px-2 py-0.5 rounded-md">{notifications.filter(n => !n.read_status).length}</Badge>
                                </div>
                                <div className="flex justify-between items-center p-4">
                                    <span className="text-sm font-bold text-muted-foreground">Total Messages</span>
                                    <Badge variant="secondary" className="font-black px-2 py-0.5 rounded-md bg-secondary/80">{notifications.length}</Badge>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="lg:col-span-3">
                    <Tabs defaultValue="all" className="w-full">
                        <TabsList className="mb-8 w-full lg:w-fit justify-start h-auto p-1.5 bg-secondary/30 rounded-2xl border border-border/50">
                            <TabsTrigger value="all" className="px-8 rounded-xl font-bold text-xs uppercase tracking-wider data-[state=active]:bg-background data-[state=active]:shadow-sm py-2.5">All</TabsTrigger>
                            <TabsTrigger value="workflow" className="px-8 rounded-xl font-bold text-xs uppercase tracking-wider data-[state=active]:bg-background data-[state=active]:shadow-sm py-2.5">Applications</TabsTrigger>
                            <TabsTrigger value="engagement" className="px-8 rounded-xl font-bold text-xs uppercase tracking-wider data-[state=active]:bg-background data-[state=active]:shadow-sm py-2.5">Interviews</TabsTrigger>
                            <TabsTrigger value="transactional" className="px-8 rounded-xl font-bold text-xs uppercase tracking-wider data-[state=active]:bg-background data-[state=active]:shadow-sm py-2.5">System</TabsTrigger>
                        </TabsList>

                        <TabsContent value="all" className="mt-0 space-y-4">
                            {loading ? (
                                <div className="flex items-center justify-center p-20">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                                </div>
                            ) : filteredNotifications.length === 0 ? (
                                <Card className="border-dashed py-20 text-center">
                                    <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                                    <p className="text-muted-foreground font-display text-lg">No notifications found</p>
                                </Card>
                            ) : (
                                filteredNotifications.map((n) => (
                                    <Card
                                        key={n.id}
                                        className={cn(
                                            "group transition-all hover:shadow-xl hover:shadow-primary/5 rounded-2xl border-border/50 overflow-hidden",
                                            !n.read_status ? 'border-primary/40 bg-gradient-to-r from-primary/[0.03] to-transparent p-[1px]' : 'bg-card'
                                        )}
                                    >
                                        <CardContent className="p-6 flex items-start gap-5">
                                            <div className={cn(
                                                "p-4 rounded-2xl shadow-inner transition-transform group-hover:scale-105",
                                                !n.read_status ? 'bg-primary/10' : 'bg-secondary/50'
                                            )}>
                                                {getTypeIcon(n.type)}
                                            </div>
                                            <div className="flex-1 space-y-3">
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                                    <h4 className={cn(
                                                        "font-black text-base tracking-tight transition-colors",
                                                        !n.read_status ? 'text-primary' : 'text-foreground'
                                                    )}>
                                                        {n.title}
                                                    </h4>
                                                    <span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest flex items-center gap-1.5 opacity-60">
                                                        <Clock className="w-3.5 h-3.5" />
                                                        {formatDate(n.created_at)}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-muted-foreground/80 leading-relaxed font-medium">
                                                    {n.message}
                                                </p>
                                                <div className="flex items-center gap-6 pt-3">
                                                    {n.action_url && (
                                                        <Button
                                                            variant="link"
                                                            className="p-0 h-auto text-primary font-black text-xs uppercase tracking-widest gap-2 group-hover:gap-3 transition-all"
                                                            onClick={() => {
                                                                markAsRead(n.id);
                                                                navigate(n.action_url);
                                                            }}
                                                        >
                                                            Take Action <ArrowRight className="w-4 h-4" />
                                                        </Button>
                                                    )}
                                                    {!n.read_status && (
                                                        <Button variant="ghost" size="sm" className="h-8 px-3 text-[9px] font-black uppercase tracking-[2px] text-muted-foreground hover:text-primary transition-colors rounded-lg bg-secondary/30" onClick={() => markAsRead(n.id)}>
                                                            Mark Read
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))
                            )}
                        </TabsContent>

                        {/* Filtered TabsContent can be added similarly by using .filter on the map */}
                        {["workflow", "engagement", "transactional"].map(type => (
                            <TabsContent key={type} value={type} className="mt-0 space-y-4">
                                {filteredNotifications.filter(n => n.type === type).map((n) => (
                                    <Card
                                        key={n.id}
                                        className={cn(
                                            "group transition-all hover:shadow-xl hover:shadow-primary/5 rounded-2xl border-border/50 overflow-hidden",
                                            !n.read_status ? 'border-primary/40 bg-gradient-to-r from-primary/[0.03] to-transparent p-[1px]' : 'bg-card'
                                        )}
                                    >
                                        <CardContent className="p-6 flex items-start gap-5">
                                            <div className={cn(
                                                "p-4 rounded-2xl shadow-inner transition-transform group-hover:scale-105",
                                                !n.read_status ? 'bg-primary/10' : 'bg-secondary/50'
                                            )}>
                                                {getTypeIcon(n.type)}
                                            </div>
                                            <div className="flex-1 space-y-3">
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                                    <h4 className={cn(
                                                        "font-black text-base tracking-tight transition-colors",
                                                        !n.read_status ? 'text-primary' : 'text-foreground'
                                                    )}>
                                                        {n.title}
                                                    </h4>
                                                    <span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest flex items-center gap-1.5 opacity-60">
                                                        <Clock className="w-3.5 h-3.5" />
                                                        {formatDate(n.created_at)}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-muted-foreground/80 leading-relaxed font-medium">
                                                    {n.message}
                                                </p>
                                                <div className="flex items-center gap-6 pt-3">
                                                    {n.action_url && (
                                                        <Button
                                                            variant="link"
                                                            className="p-0 h-auto text-primary font-black text-xs uppercase tracking-widest gap-2 group-hover:gap-3 transition-all"
                                                            onClick={() => {
                                                                markAsRead(n.id);
                                                                navigate(n.action_url);
                                                            }}
                                                        >
                                                            Take Action <ArrowRight className="w-4 h-4" />
                                                        </Button>
                                                    )}
                                                    {!n.read_status && (
                                                        <Button variant="ghost" size="sm" className="h-8 px-3 text-[9px] font-black uppercase tracking-[2px] text-muted-foreground hover:text-primary transition-colors rounded-lg bg-secondary/30" onClick={() => markAsRead(n.id)}>
                                                            Mark Read
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                                {filteredNotifications.filter(n => n.type === type).length === 0 && (
                                    <Card className="border-dashed py-20 text-center">
                                        <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                                        <p className="text-muted-foreground font-display text-lg">No {type} updates found</p>
                                    </Card>
                                )}
                            </TabsContent>
                        ))}
                    </Tabs>
                </div>
            </div>
        </div>
    );
}
