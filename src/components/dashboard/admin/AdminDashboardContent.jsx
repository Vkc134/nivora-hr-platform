import { useState, useEffect } from "react";
import {
    Users as UsersIcon,
    Video,
    ClipboardList,
    TrendingUp,
    LayoutDashboard,
    UserCheck,
    Mail,
    Shield,
    Trash2,
    Loader2,
    Search,
    Filter,
    Plus,
    CheckCircle2,
    FileKey,
    MoreVertical,
    Zap,
    ArrowUpRight,
    MapPin,
    Calendar,
    Settings2,
    ShieldAlert,
    UserCog,
    Activity,
    Globe,
    Lock,
    Unlock,
    ChevronRight,
    MoreHorizontal,
    Building,
    Building2
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { WebinarManagement } from "./WebinarManagement";
import { TaskManagement } from "./TaskManagement";
import { UserActivityModal } from "./UserActivityModal";
import { ResumeAccessRequests } from "./ResumeAccessRequests";
import { AddUserDialog } from "./AddUserDialog";

const roleConfig = {
    student: {
        label: "Student",
        className: "bg-purple-50 text-purple-700 border-purple-100",
        icon: UsersIcon,
    },
    jobseeker: {
        label: "Job Seeker",
        className: "bg-blue-50 text-blue-700 border-blue-100",
        icon: TrendingUp,
    },
    hr: {
        label: "HR Provider",
        className: "bg-emerald-50 text-emerald-700 border-emerald-100",
        icon: UserCheck,
    },
    admin: {
        label: "Administrator",
        className: "bg-slate-50 text-slate-700 border-slate-100",
        icon: Shield,
    },
};

export function AdminDashboardContent({ defaultRole = "all" }) {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState(defaultRole);
    const [analytics, setAnalytics] = useState(null);
    const [pendingHR, setPendingHR] = useState([]);
    const [resumeRequests, setResumeRequests] = useState([]);
    const [recentJobs, setRecentJobs] = useState([]);
    const [selectedUserForActivity, setSelectedUserForActivity] = useState(null);
    const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
    const [isAddUserOpen, setIsAddUserOpen] = useState(false);

    const fetchUsers = async () => {
        // Guard: ensure token is available before making authenticated request
        if (!api.getToken()) {
            return;
        }
        try {
            setLoading(true);
            let data;
            if (defaultRole === "student") {
                data = await api.listStudents();
            } else if (defaultRole === "jobseeker") {
                data = await api.listJobSeekers();
            } else if (defaultRole === "hr") {
                data = await api.listHRAccounts();
            } else {
                data = await api.listUsers();
            }
            setUsers(data);
        } catch (err) {
            // Silently ignore 401 — happens during brief auth initialization window
            if (!err.message?.includes("401") && !err.message?.includes("Unauthorized") && !err.message?.includes("Could not validate")) {
                toast.error("Failed to load users: " + err.message);
            }
        } finally {
            setLoading(false);
        }
    };

    const fetchAnalytics = async () => {
        try {
            const [pData, hrData, rData, jData] = await Promise.all([
                api.get("/api/admin/analytics/platform"),
                api.listPendingHR(),
                api.fetchResumeRequests(),
                api.listJobs()
            ]);
            setAnalytics(pData);
            setPendingHR(hrData);
            setResumeRequests(rData);
            setRecentJobs(jData.slice(0, 5)); // Latest 5 for dashboard
        } catch (err) {
            console.error("Failed to load dashboard data");
        }
    };

    useEffect(() => {
        setRoleFilter(defaultRole);
        // Small delay to allow auth context to fully initialize before fetching
        const timer = setTimeout(() => {
            fetchUsers();
            fetchAnalytics();
        }, 100);
        return () => clearTimeout(timer);
    }, [defaultRole]);

    const handleDeleteUser = async (id) => {
        if (!confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;
        try {
            await api.deleteUser(id);
            setUsers((prev) => prev.filter((u) => u.id !== id));
            toast.success("User deleted successfully");
        } catch (err) {
            toast.error("Failed to delete user: " + err.message);
        }
    };

    const handleUpdateRole = async (id, newRole) => {
        try {
            await api.updateUserRole(id, newRole);
            setUsers((prev) =>
                prev.map((u) => (u.id === id ? { ...u, role: newRole } : u))
            );
            toast.success(`Role updated to ${newRole}`);
        } catch (err) {
            toast.error("Failed to update role: " + err.message);
        }
    };

    const filteredUsers = users.filter((u) => {
        const matchesSearch =
            u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.profile?.full_name?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = roleFilter === "all" || u.role === roleFilter;
        return matchesSearch && matchesRole;
    });

    const kpiData = [
        { label: "Pending HR Approvals", value: pendingHR.length.toString(), icon: UserCheck, color: "text-amber-500" },
        { label: "Resume Access Requests", value: resumeRequests.length.toString(), icon: FileKey, color: "text-indigo-500" },
        { label: "New Users Today", value: analytics?.new_users?.toString() || "12", icon: UsersIcon, color: "text-emerald-500" },
        { label: "Active Jobs", value: analytics?.active_jobs?.toLocaleString() || "0", icon: TrendingUp, color: "text-teal-500" },
    ];

    return (
        <div className="space-y-12 animate-in fade-in duration-700">
            {/* 1. TOP ROW - ACTIONABLE METRICS */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                {kpiData.map((kpi, i) => (
                    <div
                        key={i}
                        className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-indigo-500/20 group cursor-pointer"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className={cn("p-3 rounded-xl bg-white/5 border border-white/10 transition-colors group-hover:bg-indigo-500/10", kpi.color)}>
                                <kpi.icon className="w-6 h-6" />
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-muted-foreground opacity-30 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-[10px] font-black uppercase tracking-[3px] text-muted-foreground/60">{kpi.label}</p>
                            <h3 className="text-3xl font-black tracking-tighter">{kpi.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* TAB NAVIGATION CONTENT AREA */}
            <div className="xl:col-span-2 space-y-6">
                <Tabs defaultValue="users" className="w-full">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
                        <TabsList className="bg-white/5 p-1 rounded-xl border border-white/10 backdrop-blur-xl">
                            <TabsTrigger
                                value="users"
                                className="rounded-lg data-[state=active]:bg-indigo-600 data-[state=active]:text-white px-6 py-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all"
                            >
                                <UsersIcon className="w-3.5 h-3.5" /> Users
                            </TabsTrigger>
                            <TabsTrigger
                                value="webinars"
                                className="rounded-lg data-[state=active]:bg-indigo-600 data-[state=active]:text-white px-6 py-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all"
                            >
                                <Video className="w-3.5 h-3.5" /> Webinars
                            </TabsTrigger>
                            <TabsTrigger
                                value="tasks"
                                className="rounded-lg data-[state=active]:bg-indigo-600 data-[state=active]:text-white px-6 py-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all"
                            >
                                <ClipboardList className="w-3.5 h-3.5" /> Lab
                            </TabsTrigger>
                            <TabsTrigger
                                value="resume-requests"
                                className="rounded-lg data-[state=active]:bg-indigo-600 data-[state=active]:text-white px-6 py-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all"
                            >
                                <FileKey className="w-3.5 h-3.5" /> Requests
                            </TabsTrigger>
                        </TabsList>

                        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 shadow-lg shadow-emerald-500/5">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
                            <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[2px] leading-none">Control Active</span>
                        </div>
                    </div>

                    <TabsContent value="users" className="mt-0 focus-visible:ring-0">
                        <div className="space-y-6">
                            {/* Control Bar */}
                            <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-all">
                                <div className="relative flex-1 max-w-xl group/search">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within/search:text-indigo-500 transition-colors" />
                                    <Input
                                        placeholder="Search IDs, names, or vectors..."
                                        className="h-12 pl-12 pr-4 bg-white/5 border-transparent focus:bg-background/20 focus:border-white/20 transition-all rounded-xl font-bold text-xs"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                                <div className="flex flex-wrap items-center gap-3">
                                    <div className="flex items-center gap-2 bg-white/5 px-4 h-12 rounded-xl border border-white/10 hover:border-white/20 transition-all text-xs font-black uppercase tracking-widest cursor-pointer">
                                        <Filter className="w-3.5 h-3.5 text-muted-foreground" />
                                        <select
                                            className="bg-transparent border-none focus:outline-none focus:ring-0 cursor-pointer text-foreground"
                                            value={roleFilter}
                                            onChange={(e) => setRoleFilter(e.target.value)}
                                        >
                                            <option value="all" className="bg-slate-900">All Users</option>
                                            <option value="student" className="bg-slate-900">Student Base</option>
                                            <option value="jobseeker" className="bg-slate-900">Job Seekers</option>
                                            <option value="hr" className="bg-slate-900">Companies / HR</option>
                                            <option value="admin" className="bg-slate-900">Admins</option>
                                        </select>
                                    </div>
                                    <Button
                                        className="h-12 px-6 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl gap-2 shadow-xl shadow-indigo-500/20 transition-all font-black uppercase text-[10px] tracking-widest"
                                        onClick={() => setIsAddUserOpen(true)}
                                    >
                                        <Plus className="w-4 h-4" />
                                        Initialize User
                                    </Button>
                                </div>
                            </div>

                            {/* 3. USER MANAGEMENT TABLE */}
                            <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
                                <div className="overflow-x-auto">
                                    <Table>
                                        <TableHeader className="bg-white/5 sticky top-0 z-10">
                                            <TableRow className="hover:bg-transparent border-b border-white/10">
                                                <TableHead className="py-6 pl-8 text-[10px] font-black uppercase tracking-[3px] text-muted-foreground">User Node</TableHead>
                                                <TableHead className="py-6 text-[10px] font-black uppercase tracking-[3px] text-muted-foreground">Access Role</TableHead>
                                                <TableHead className="py-6 text-[10px] font-black uppercase tracking-[3px] text-muted-foreground">Location</TableHead>
                                                <TableHead className="py-6 text-[10px] font-black uppercase tracking-[3px] text-muted-foreground">Registry Date</TableHead>
                                                <TableHead className="py-6 text-right pr-8 text-[10px] font-black uppercase tracking-[3px] text-muted-foreground">Terminal</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {loading ? (
                                                <TableRow>
                                                    <TableCell colSpan={5} className="py-40 text-center">
                                                        <div className="flex flex-col items-center gap-6">
                                                            <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
                                                            <p className="text-[10px] font-black uppercase tracking-[3px] text-muted-foreground animate-pulse">Syncing User Buffer...</p>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : filteredUsers.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={5} className="py-40 text-center">
                                                        <div className="flex flex-col items-center gap-6 opacity-30">
                                                            <Search className="w-12 h-12 text-muted-foreground" />
                                                            <div className="space-y-1">
                                                                <p className="text-xl font-black uppercase">Zero Matches</p>
                                                                <p className="text-[10px] font-black uppercase tracking-widest">Adjust filters for node discovery.</p>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                filteredUsers.map((user, idx) => {
                                                    const config = roleConfig[user.role] || roleConfig.student;
                                                    const RoleIcon = config.icon;
                                                    return (
                                                        <TableRow
                                                            key={user.id}
                                                            className="group border-b border-white/5 hover:bg-white/5 transition-colors"
                                                        >
                                                            <TableCell className="py-6 pl-8">
                                                                <div className="flex items-center gap-5">
                                                                    <Avatar className="h-12 w-12 rounded-xl border border-white/10 shadow-xl group-hover:scale-110 transition-transform">
                                                                        <AvatarImage src={user.profile?.avatar_url} />
                                                                        <AvatarFallback className="bg-indigo-500/10 text-indigo-500 font-black text-sm">
                                                                            {user.profile?.full_name?.charAt(0) || user.email.charAt(0).toUpperCase()}
                                                                        </AvatarFallback>
                                                                    </Avatar>
                                                                    <div className="min-w-0">
                                                                        <div className="flex items-center gap-2">
                                                                            <p className="font-black text-sm tracking-tight truncate group-hover:text-indigo-400 transition-colors">
                                                                                {user.profile?.full_name || "Anonymous Ent."}
                                                                            </p>
                                                                            {user.is_verified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                                                                        </div>
                                                                        <p className="text-[10px] font-black uppercase tracking-[1px] text-muted-foreground/60 truncate">{user.email}</p>
                                                                    </div>
                                                                </div>
                                                            </TableCell>
                                                            <TableCell className="py-6">
                                                                <Badge
                                                                    className={cn(
                                                                        "px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border-0",
                                                                        user.role === 'admin' ? 'bg-purple-500/20 text-purple-400' :
                                                                            user.role === 'hr' ? 'bg-teal-500/20 text-teal-400' :
                                                                                user.role === 'student' ? 'bg-indigo-500/20 text-indigo-400' :
                                                                                    'bg-blue-500/20 text-blue-400'
                                                                    )}
                                                                >
                                                                    {user.role}
                                                                </Badge>
                                                            </TableCell>
                                                            <TableCell className="py-6">
                                                                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground/80">
                                                                    <MapPin className="w-3 h-3 text-indigo-500/50" />
                                                                    {user.profile?.location || "N/A"}
                                                                </div>
                                                            </TableCell>
                                                            <TableCell className="py-6">
                                                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                                                                    {new Date(user.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                                                                </p>
                                                            </TableCell>
                                                            <TableCell className="py-6 pr-8 text-right">
                                                                <div className="flex items-center justify-end gap-3">
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        className="h-10 w-10 text-muted-foreground hover:bg-white/5 hover:text-indigo-400 rounded-xl transition-all"
                                                                        onClick={() => {
                                                                            setSelectedUserForActivity(user);
                                                                            setIsActivityModalOpen(true);
                                                                        }}
                                                                    >
                                                                        <Activity className="w-4 h-4" />
                                                                    </Button>
                                                                    <DropdownMenu>
                                                                        <DropdownMenuTrigger asChild>
                                                                            <Button
                                                                                variant="ghost"
                                                                                size="icon"
                                                                                className="h-10 w-10 text-muted-foreground hover:bg-white/5 hover:text-white rounded-xl transition-all"
                                                                            >
                                                                                <Settings2 className="w-4 h-4" />
                                                                            </Button>
                                                                        </DropdownMenuTrigger>
                                                                        <DropdownMenuContent align="end" className="w-56 p-2 rounded-2xl bg-card border-white/10 backdrop-blur-3xl shadow-3xl">
                                                                            <div className="px-3 py-2 text-[9px] font-black text-muted-foreground uppercase tracking-[3px] border-b border-white/5 mb-2">Command Set</div>
                                                                            <DropdownMenuItem
                                                                                className="rounded-xl gap-3 cursor-pointer py-3 text-[10px] font-black uppercase tracking-widest"
                                                                                onClick={() => handleUpdateRole(user.id, "admin")}
                                                                            >
                                                                                <Shield className="w-4 h-4 text-purple-500" /> Elevate to Admin
                                                                            </DropdownMenuItem>
                                                                            <DropdownMenuItem
                                                                                className="rounded-xl gap-3 cursor-pointer py-3 text-[10px] font-black uppercase tracking-widest"
                                                                                onClick={() => handleUpdateRole(user.id, "hr")}
                                                                            >
                                                                                <UserCog className="w-4 h-4 text-teal-500" /> Assign HR Status
                                                                            </DropdownMenuItem>
                                                                            <DropdownMenuSeparator className="bg-white/5 my-2" />
                                                                            <DropdownMenuItem
                                                                                className="rounded-xl gap-3 cursor-pointer py-3 text-[10px] font-black uppercase tracking-widest text-destructive focus:bg-destructive/10"
                                                                                onClick={() => handleDeleteUser(user.id)}
                                                                            >
                                                                                <Trash2 className="w-4 h-4" /> Decommission Node
                                                                            </DropdownMenuItem>
                                                                        </DropdownMenuContent>
                                                                    </DropdownMenu>
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    );
                                                })
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="webinars" className="mt-0 focus-visible:ring-0">
                        <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                            <WebinarManagement />
                        </div>
                    </TabsContent>

                    <TabsContent value="tasks" className="mt-0 focus-visible:ring-0">
                        <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                            <TaskManagement />
                        </div>
                    </TabsContent>

                    <TabsContent value="resume-requests" className="mt-0 focus-visible:ring-0">
                        <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                            <ResumeAccessRequests />
                        </div>
                    </TabsContent>
                </Tabs>
            </div>

            <UserActivityModal
                user={selectedUserForActivity}
                open={isActivityModalOpen}
                onOpenChange={setIsActivityModalOpen}
            />

            <AddUserDialog
                open={isAddUserOpen}
                onOpenChange={setIsAddUserOpen}
                onSuccess={fetchUsers}
            />
        </div>
    );
}
