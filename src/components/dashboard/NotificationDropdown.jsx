import { useState, useEffect } from "react";
import {
    Bell,
    CheckCheck,
    Circle,
    MessageSquare,
    Briefcase,
    Calendar,
    ShieldAlert,
    Trash2
} from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { useUser } from "@/contexts/UserContext";

export function NotificationDropdown() {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const { user } = useUser();
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) return;

        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
        return () => clearInterval(interval);
    }, [user]);

    const fetchNotifications = async () => {
        try {
            const result = await api.listNotifications({ unread_only: true });
            setNotifications(result);
            setUnreadCount(result.length);
        } catch (err) {
            console.error("Failed to fetch notifications", err);
        }
    };

    const markAsRead = async (id) => {
        try {
            await api.markNotificationRead(id);
            fetchNotifications();
        } catch (err) {
            toast.error("Failed to update notification");
        }
    };

    const markAllAsRead = async () => {
        try {
            await api.markAllNotificationsRead();
            fetchNotifications();
            toast.success("All notifications marked as read");
        } catch (err) {
            toast.error("Action failed");
        }
    };

    const getTypeIcon = (type) => {
        switch (type) {
            case "transactional": return <ShieldAlert className="w-4 h-4 text-destructive" />;
            case "workflow": return <Briefcase className="w-4 h-4 text-primary" />;
            case "engagement": return <Calendar className="w-4 h-4 text-emerald-500" />;
            case "marketing": return <MessageSquare className="w-4 h-4 text-amber-500" />;
            default: return <Bell className="w-4 h-4" />;
        }
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative group">
                    <Bell className="w-5 h-5 group-hover:text-primary transition-colors" />
                    {unreadCount > 0 && (
                        <Badge className="absolute -top-1 -right-1 px-1 min-w-[18px] h-4.5 flex items-center justify-center text-[10px] bg-destructive animate-in zoom-in">
                            {unreadCount > 9 ? "9+" : unreadCount}
                        </Badge>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 p-0 shadow-2xl border-primary/10">
                <DropdownMenuLabel className="p-4 flex items-center justify-between bg-secondary/30">
                    <span className="font-display font-bold">Notifications</span>
                    <div className="flex gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" title="Mark all as read" onClick={markAllAsRead}>
                            <CheckCheck className="w-4 h-4" />
                        </Button>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="m-0" />
                <ScrollArea className="h-80">
                    {notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full p-8 text-center text-muted-foreground">
                            <Bell className="w-8 h-8 mb-2 opacity-20" />
                            <p className="text-sm">You're all caught up!</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-primary/5">
                            {notifications.map((n) => (
                                <DropdownMenuItem
                                    key={n.id}
                                    className="p-4 focus:bg-primary/5 cursor-pointer flex items-start gap-3"
                                    onClick={() => {
                                        markAsRead(n.id);
                                        if (n.action_url) navigate(n.action_url);
                                    }}
                                >
                                    <div className="mt-1 p-2 rounded-full bg-secondary">
                                        {getTypeIcon(n.type)}
                                    </div>
                                    <div className="flex-1 space-y-1">
                                        <div className="flex justify-between items-start">
                                            <p className="text-sm font-bold leading-none">{n.title}</p>
                                            <Circle className="w-1.5 h-1.5 fill-primary text-primary" />
                                        </div>
                                        <p className="text-xs text-muted-foreground line-clamp-2">{n.message}</p>
                                        <p className="text-[10px] text-muted-foreground/60 italic pt-1">
                                            {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </DropdownMenuItem>
                            ))}
                        </div>
                    )}
                </ScrollArea>
                <DropdownMenuSeparator className="m-0" />
                <Button
                    variant="ghost"
                    className="w-full text-xs font-bold text-primary py-3 rounded-t-none"
                    onClick={() => navigate("/dashboard/notifications")}
                >
                    View All Notifications
                </Button>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
