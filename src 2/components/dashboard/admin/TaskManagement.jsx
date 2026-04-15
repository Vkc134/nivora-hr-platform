import { useState, useEffect } from "react";
import {
    Plus,
    Search,
    MoreVertical,
    Edit,
    Copy,
    Trash2,
    Calendar,
    Award,
    Code,
    Trophy,
    Target,
    Clock,
    UserCircle,
    Zap,
    Activity,
    ArrowUpRight,
    LucideSettings2 as Settings2,
    MoreHorizontal,
    Box,
    Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { TaskDialog } from "./TaskDialog";

export function TaskManagement() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);

    const fetchTasks = async () => {
        try {
            setLoading(true);
            const data = await api.adminListTasks();
            setTasks(data);
        } catch (err) {
            toast.error("Failed to load tasks");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to delete this task?")) return;
        try {
            await api.adminDeleteTask(id);
            toast.success("Task deleted");
            fetchTasks();
        } catch (err) {
            toast.error("Delete failed");
        }
    };

    const handleDuplicate = async (task) => {
        const { id, created_at, updated_at, ...rest } = task;
        try {
            await api.adminCreateTask({
                ...rest,
                title: `${rest.title} (Copy)`,
                status: "draft"
            });
            toast.success("Task duplicated");
            fetchTasks();
        } catch (err) {
            toast.error("Duplicate failed");
        }
    };

    const filteredTasks = tasks.filter(t =>
        t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getDifficultyColor = (level) => {
        switch (level) {
            case "beginner": return "bg-emerald-50 text-emerald-700 border-emerald-100";
            case "intermediate": return "bg-amber-50 text-amber-700 border-amber-100";
            case "advanced": return "bg-rose-50 text-rose-700 border-rose-100";
            default: return "bg-secondary text-muted-foreground border-border";
        }
    };

    return (
        <div className="space-y-6">
            {/* Control Bar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-100 font-bold px-2 py-0">
                            Assessment Lab
                        </Badge>
                        <span className="text-xs text-muted-foreground font-medium">
                            {tasks.length} active tasks
                        </span>
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight">Task Management</h2>
                    <p className="text-sm text-muted-foreground max-w-xl">
                        Manage skill assessments, internship challenges, and project repositories.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
                    <div className="relative flex-1 sm:min-w-[320px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                            placeholder="Search tasks or categories..."
                            className="h-10 pl-10 pr-4 bg-background border-border focus-visible:ring-1 focus-visible:ring-primary rounded-lg font-medium shadow-sm transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Button
                        className="h-10 px-6 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg gap-2 shadow-sm transition-all font-bold text-sm"
                        onClick={() => { setSelectedTask(null); setIsDialogOpen(true); }}
                    >
                        <Plus className="w-4 h-4" />
                        New Task
                    </Button>
                </div>
            </div>

            {/* Records Table */}
            <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader className="bg-secondary/30">
                            <TableRow className="hover:bg-transparent border-b border-border">
                                <TableHead className="py-4 px-6 text-xs font-semibold text-muted-foreground">Task Details</TableHead>
                                <TableHead className="py-4 text-xs font-semibold text-muted-foreground">Difficulty</TableHead>
                                <TableHead className="py-4 text-xs font-semibold text-muted-foreground">Timeline</TableHead>
                                <TableHead className="py-4 text-xs font-semibold text-muted-foreground">Rewards</TableHead>
                                <TableHead className="py-4 text-xs font-semibold text-muted-foreground text-center">Status</TableHead>
                                <TableHead className="py-4 px-6 text-right text-xs font-semibold text-muted-foreground">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="py-32 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <Loader2 className="w-8 h-8 text-primary animate-spin" />
                                            <p className="text-sm text-muted-foreground font-medium">Fetching assessments...</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : filteredTasks.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="py-32 text-center">
                                        <div className="flex flex-col items-center gap-4 opacity-50">
                                            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center">
                                                <Code className="w-8 h-8 text-muted-foreground" />
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-lg font-semibold">No tasks found</p>
                                                <p className="text-sm text-muted-foreground">Try adjusting your search or create a new task.</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredTasks.map((task) => (
                                    <TableRow
                                        key={task.id}
                                        className="group border-b border-border/50 hover:bg-secondary/30 transition-colors"
                                    >
                                        <TableCell className="py-4 px-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center border border-border transition-transform group-hover:scale-110">
                                                    <Code className="w-5 h-5 text-primary" />
                                                </div>
                                                <div className="space-y-1 min-w-[200px]">
                                                    <p className="font-bold text-sm tracking-tight text-foreground group-hover:text-primary transition-colors">
                                                        {task.title}
                                                    </p>
                                                    <div className="flex flex-wrap gap-2">
                                                        <Badge variant="secondary" className="text-[10px] font-bold px-2 py-0 h-4 bg-primary/5 text-primary border-none">
                                                            {task.category}
                                                        </Badge>
                                                        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-medium bg-secondary px-2 rounded-lg py-0.5 border border-border">
                                                            <Clock className="w-3 h-3" /> {task.estimated_time || "4h"}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>

                                        <TableCell className="py-4">
                                            <Badge variant="outline" className={cn(
                                                "font-bold text-[10px] px-3 py-0.5 rounded-full border uppercase tracking-wider",
                                                getDifficultyColor(task.difficulty_level)
                                            )}>
                                                {task.difficulty_level}
                                            </Badge>
                                        </TableCell>

                                        <TableCell className="py-4 whitespace-nowrap">
                                            <div className="flex flex-col gap-0.5 text-xs font-medium tabular-nums">
                                                <div className="flex items-center gap-2 text-foreground">
                                                    <Calendar className="w-3.5 h-3.5 text-primary" />
                                                    {task.start_date ? new Date(task.start_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : "Immediate"}
                                                </div>
                                                <div className="flex items-center gap-2 text-muted-foreground ml-5">
                                                    <Target className="w-3 h-3 text-rose-500" />
                                                    {task.deadline ? new Date(task.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : "Open Buffer"}
                                                </div>
                                            </div>
                                        </TableCell>

                                        <TableCell className="py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center border border-border">
                                                    {task.reward_type === "certificate" && <Award className="w-4 h-4 text-amber-500" />}
                                                    {task.reward_type === "badge" && <Trophy className="w-4 h-4 text-primary" />}
                                                    {task.reward_type === "internship" && <UserCircle className="w-4 h-4 text-teal-500" />}
                                                    {!["certificate", "badge", "internship"].includes(task.reward_type) && <Trophy className="w-4 h-4 text-muted-foreground opacity-50" />}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] font-bold text-foreground uppercase tracking-wider leading-none mb-1">{task.reward_type}</span>
                                                    <span className="text-[8px] font-medium text-muted-foreground uppercase">Reward Type</span>
                                                </div>
                                            </div>
                                        </TableCell>

                                        <TableCell className="py-4 text-center">
                                            <Badge variant="outline" className={cn(
                                                "font-bold text-[10px] px-3 py-0.5 rounded-full border-transparent uppercase tracking-wider",
                                                task.status === "published" ? "bg-emerald-50 text-emerald-700" :
                                                    task.status === "closed" ? "bg-rose-50 text-rose-700" : "bg-muted text-muted-foreground"
                                            )}>
                                                {task.status}
                                            </Badge>
                                        </TableCell>

                                        <TableCell className="py-4 px-6 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    className="h-8 w-8 rounded-lg border-border hover:bg-secondary transition-colors"
                                                    onClick={() => { setSelectedTask(task); setIsDialogOpen(true); }}
                                                >
                                                    <Edit className="w-3.5 h-3.5" />
                                                </Button>

                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button
                                                            variant="outline"
                                                            size="icon"
                                                            className="h-8 w-8 rounded-lg border-border hover:bg-secondary transition-colors"
                                                        >
                                                            <MoreHorizontal className="w-3.5 h-3.5" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="w-48 p-1 rounded-lg border-border shadow-lg">
                                                        <DropdownMenuItem
                                                            className="rounded-md gap-2 cursor-pointer py-2 font-semibold text-xs transition-colors"
                                                            onClick={() => handleDuplicate(task)}
                                                        >
                                                            <Copy className="w-3.5 h-3.5 text-muted-foreground" />
                                                            Duplicate
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator className="my-1" />
                                                        <DropdownMenuItem
                                                            className="rounded-md gap-2 cursor-pointer py-2 font-semibold text-xs text-rose-600 focus:bg-rose-50 focus:text-rose-600 transition-colors"
                                                            onClick={() => handleDelete(task.id)}
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            <TaskDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                task={selectedTask}
                onSuccess={fetchTasks}
            />
        </div>
    );
}
