import { useState, useEffect } from "react";
import {
    Plus,
    Search,
    Filter,
    MoreVertical,
    MoreHorizontal,
    Edit,
    Copy,
    Trash2,
    Calendar,
    Users,
    Video,
    CheckCircle2,
    Clock,
    DollarSign,
    ExternalLink,
    Zap,
    Globe,
    Activity,
    ArrowUpRight,
    MapPin,
    Trophy,
    Target,
    LucideSettings2 as Settings2,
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
import { WebinarDialog } from "./WebinarDialog";
import { AttendeeListDialog } from "./AttendeeListDialog";

export function WebinarManagement() {
    const [webinars, setWebinars] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedWebinar, setSelectedWebinar] = useState(null);
    const [isAttendeesOpen, setIsAttendeesOpen] = useState(false);

    const fetchWebinars = async () => {
        try {
            setLoading(true);
            const data = await api.adminListWebinars();
            setWebinars(data);
        } catch (err) {
            toast.error("Failed to load webinars");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWebinars();
    }, []);

    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to delete this webinar?")) return;
        try {
            await api.adminDeleteWebinar(id);
            toast.success("Webinar deleted");
            fetchWebinars();
        } catch (err) {
            toast.error("Delete failed");
        }
    };

    const handleDuplicate = async (webinar) => {
        const { id, created_at, updated_at, registered_count, ...rest } = webinar;
        try {
            await api.adminCreateWebinar({
                ...rest,
                title: `${rest.title} (Copy)`,
                status: "draft"
            });
            toast.success("Webinar duplicated");
            fetchWebinars();
        } catch (err) {
            toast.error("Duplicate failed");
        }
    };

    const filteredWebinars = webinars.filter(w =>
        w.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.speaker_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Control Bar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary" className="bg-primary/5 text-primary border-primary/10 font-bold px-2 py-0">
                            Tecktal Management
                        </Badge>
                        <span className="text-xs text-muted-foreground font-medium">
                            {webinars.length} events scheduled
                        </span>
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight">Events</h2>
                    <p className="text-sm text-muted-foreground max-w-xl">
                        Schedule and manage Tecktals, masterclasses, and networking events.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
                    <div className="relative flex-1 sm:min-w-[320px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                            placeholder="Search webinars or speakers..."
                            className="h-10 pl-10 pr-4 bg-background border-border focus-visible:ring-1 focus-visible:ring-primary rounded-lg font-medium shadow-sm transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Button
                        className="h-10 px-6 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg gap-2 shadow-sm transition-all font-bold text-sm"
                        onClick={() => { setSelectedWebinar(null); setIsDialogOpen(true); }}
                    >
                        <Plus className="w-4 h-4" />
                        New Event
                    </Button>
                </div>
            </div>

            {/* Records Table */}
            <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader className="bg-secondary/30">
                            <TableRow className="hover:bg-transparent border-b border-border">
                                <TableHead className="py-4 px-6 text-xs font-semibold text-muted-foreground">Session Details</TableHead>
                                <TableHead className="py-4 text-xs font-semibold text-muted-foreground">Speaker</TableHead>
                                <TableHead className="py-4 text-xs font-semibold text-muted-foreground">Schedule</TableHead>
                                <TableHead className="py-4 text-xs font-semibold text-muted-foreground">Registrations</TableHead>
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
                                            <p className="text-sm text-muted-foreground font-medium">Fetching events...</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : filteredWebinars.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="py-32 text-center">
                                        <div className="flex flex-col items-center gap-4 opacity-50">
                                            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center">
                                                <Video className="w-8 h-8 text-muted-foreground" />
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-lg font-semibold">No events found</p>
                                                <p className="text-sm text-muted-foreground">Try adjusting your search or create a new event.</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredWebinars.map((webinar) => (
                                    <TableRow
                                        key={webinar.id}
                                        className="group border-b border-border/50 hover:bg-secondary/30 transition-colors"
                                    >
                                        <TableCell className="py-4 px-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center border border-border transition-transform group-hover:scale-110">
                                                    <Video className="w-5 h-5 text-primary" />
                                                </div>
                                                <div className="space-y-1 min-w-[200px]">
                                                    <p className="font-bold text-sm tracking-tight text-foreground group-hover:text-primary transition-colors">
                                                        {webinar.title}
                                                    </p>
                                                    <div className="flex flex-wrap gap-2">
                                                        <Badge variant="secondary" className="text-[10px] font-bold px-2 py-0 h-4 bg-primary/5 text-primary border-none">
                                                            {webinar.category}
                                                        </Badge>
                                                        <Badge variant="outline" className="text-[10px] font-bold px-2 py-0 h-4 border-border/50 text-muted-foreground bg-background/50">
                                                            {webinar.event_type}
                                                        </Badge>
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>

                                        <TableCell className="py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                                                    {webinar.speaker_name.charAt(0)}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-bold text-foreground leading-none mb-1">{webinar.speaker_name}</span>
                                                    <span className="text-[10px] text-muted-foreground font-medium">{webinar.speaker_company}</span>
                                                </div>
                                            </div>
                                        </TableCell>

                                        <TableCell className="py-4 whitespace-nowrap">
                                            <div className="flex flex-col gap-0.5 text-xs font-medium tabular-nums">
                                                <div className="flex items-center gap-2 text-foreground">
                                                    <Calendar className="w-3.5 h-3.5 text-primary" />
                                                    {new Date(webinar.start_datetime).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </div>
                                                <div className="flex items-center gap-2 text-muted-foreground ml-5">
                                                    <Clock className="w-3 h-3" />
                                                    {new Date(webinar.start_datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </div>
                                        </TableCell>

                                        <TableCell className="py-4">
                                            <div className="flex flex-col gap-1.5 min-w-[120px]">
                                                <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground px-0.5">
                                                    <span>Registrations</span>
                                                    <span>{webinar.registered_count}</span>
                                                </div>
                                                <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-primary rounded-full transition-all duration-1000"
                                                        style={{ width: `${Math.min((webinar.registered_count / (webinar.max_capacity || 100)) * 100, 100)}%` }}
                                                    />
                                                </div>
                                                <div className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mt-0.5">
                                                    {webinar.price > 0 ? `$${webinar.price} Paid` : "Free Event"}
                                                </div>
                                            </div>
                                        </TableCell>

                                        <TableCell className="py-4 text-center">
                                            <Badge variant="outline" className={cn(
                                                "font-bold text-[10px] px-3 py-0.5 rounded-full border-transparent uppercase tracking-wider",
                                                webinar.status === "published" ? "bg-emerald-50 text-emerald-700" :
                                                    webinar.status === "completed" ? "bg-blue-50 text-blue-700" : "bg-muted text-muted-foreground"
                                            )}>
                                                {webinar.status}
                                            </Badge>
                                        </TableCell>

                                        <TableCell className="py-4 px-6 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    className="h-8 w-8 rounded-lg border-border hover:bg-secondary transition-colors"
                                                    onClick={() => {
                                                        if (webinar.meeting_link) window.open(webinar.meeting_link, "_blank");
                                                        else toast.info("No meeting link available");
                                                    }}
                                                >
                                                    <ExternalLink className="w-3.5 h-3.5" />
                                                </Button>

                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    className="h-8 w-8 rounded-lg border-border hover:bg-secondary transition-colors text-primary"
                                                    onClick={() => {
                                                        setSelectedWebinar(webinar);
                                                        setIsAttendeesOpen(true);
                                                    }}
                                                    title="View Attendees"
                                                >
                                                    <Users className="w-3.5 h-3.5" />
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
                                                            onClick={() => { setSelectedWebinar(webinar); setIsDialogOpen(true); }}
                                                        >
                                                            <Edit className="w-3.5 h-3.5 text-muted-foreground" />
                                                            Edit Event
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            className="rounded-md gap-2 cursor-pointer py-2 font-semibold text-xs transition-colors"
                                                            onClick={() => {
                                                                setSelectedWebinar(webinar);
                                                                setIsAttendeesOpen(true);
                                                            }}
                                                        >
                                                            <Users className="w-3.5 h-3.5 text-muted-foreground" />
                                                            View Attendees
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            className="rounded-md gap-2 cursor-pointer py-2 font-semibold text-xs transition-colors"
                                                            onClick={() => handleDuplicate(webinar)}
                                                        >
                                                            <Copy className="w-3.5 h-3.5 text-muted-foreground" />
                                                            Duplicate
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator className="my-1" />
                                                        <DropdownMenuItem
                                                            className="rounded-md gap-2 cursor-pointer py-2 font-semibold text-xs text-rose-600 focus:bg-rose-50 focus:text-rose-600 transition-colors"
                                                            onClick={() => handleDelete(webinar.id)}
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

            <WebinarDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                webinar={selectedWebinar}
                onSuccess={fetchWebinars}
            />

            <AttendeeListDialog 
                open={isAttendeesOpen}
                onOpenChange={setIsAttendeesOpen}
                webinar={selectedWebinar}
            />
        </div>
    );
}
