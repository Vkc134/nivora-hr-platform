import { Search, Menu, User, Settings, LogOut, ChevronDown, Shield } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUser } from "@/contexts/UserContext";
import { useSidebar } from "@/contexts/SidebarContext";
import { NotificationDropdown } from "./NotificationDropdown";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ThemeToggle";

// Role colour mapping used in the avatar badge
const roleBadgeStyles = {
  student: "bg-purple-50 text-purple-700 border-purple-100",
  jobseeker: "bg-blue-50 text-blue-700 border-blue-100",
  hr: "bg-emerald-50 text-emerald-700 border-emerald-100",
  admin: "bg-slate-50 text-slate-700 border-slate-100",
};

const roleLabels = {
  student: "Student",
  jobseeker: "Job Seeker",
  hr: "HR Professional",
  admin: "Administrator",
};

export function DashboardHeader() {
  const { user, logout } = useUser();
  const { setMobileOpen } = useSidebar();
  const navigate = useNavigate();

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  };

  const roleStyle = roleBadgeStyles[user?.role] || roleBadgeStyles.jobseeker;
  const roleLabel = roleLabels[user?.role] || "Member";
  const initials = user?.name?.charAt(0)?.toUpperCase() || "U";
  const firstName = user?.name?.split(" ")[0] || "Member";

  // Only show profile link for non-admin roles
  const showProfileLink = user?.role !== "admin";

  return (
    <header className="h-16 bg-card/95 backdrop-blur-sm border-b border-border flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30 gap-3">

      {/* ── Left: Hamburger (mobile) + Search ─────────────────── */}
      <div className="flex items-center gap-3 flex-1 min-w-0 max-w-xl">

        {/* Mobile hamburger */}
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden shrink-0 h-9 w-9 text-muted-foreground"
          onClick={() => setMobileOpen(true)}
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </Button>

        {/* Global search */}
        <div className="relative flex-1 min-w-0 group max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors pointer-events-none" />
          <input
            type="text"
            id="global-search"
            placeholder="Search platform..."
            className="w-full pl-10 pr-4 bg-secondary/50 border border-transparent focus:bg-background focus:border-border focus:outline-none focus:ring-4 focus:ring-primary/5 rounded-lg h-10 text-sm font-medium transition-all"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-1 px-1.5 py-0.5 rounded border border-border bg-background shadow-sm pointer-events-none">
            <span className="text-[10px] font-medium text-muted-foreground">⌘K</span>
          </div>
        </div>
      </div>

      {/* ── Right: Notifications + Profile dropdown ────────────── */}
      <div className="flex items-center gap-2 shrink-0">

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Notification bell */}
        <NotificationDropdown />

        {/* Divider */}
        <div className="hidden sm:block w-px h-6 bg-border mx-1" />

        {/* Profile dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "flex items-center gap-3 pl-1 pr-2 py-1 rounded-lg transition-all duration-200",
                "hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20",
                "group relative border border-transparent"
              )}
            >
              {/* Avatar circle */}
              <div className={cn(
                "w-8 h-8 rounded-md flex items-center justify-center font-bold text-xs shrink-0",
                "bg-primary text-white"
              )}>
                {initials}
              </div>

              {/* Name + role — hidden on very small screens */}
              <div className="hidden sm:block text-left">
                <p className="text-sm font-semibold text-foreground leading-none mb-1">{firstName}</p>
                <p className="text-[10px] text-muted-foreground font-medium">
                  {roleLabel}
                </p>
              </div>

              <ChevronDown className="hidden sm:block w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground transition-all duration-200 group-data-[state=open]:rotate-180" />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            sideOffset={8}
            className="w-56 p-1.5 shadow-2xl border-border/60 rounded-xl"
          >
            {/* Header */}
            <DropdownMenuLabel className="px-2 py-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 bg-primary text-white">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate leading-tight">{user?.name}</p>
                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator className="my-1" />

            {/* Profile */}
            {showProfileLink && (
              <DropdownMenuItem
                className="gap-2.5 px-2.5 py-2 rounded-lg cursor-pointer text-sm font-medium"
                onClick={() => navigate("/dashboard/profile")}
              >
                <User className="w-4 h-4 text-muted-foreground" />
                My Profile
              </DropdownMenuItem>
            )}

            {/* Settings */}
            <DropdownMenuItem
              className="gap-2.5 px-2.5 py-2 rounded-lg cursor-pointer text-sm font-medium"
              onClick={() => navigate("/dashboard/settings")}
            >
              <Settings className="w-4 h-4 text-muted-foreground" />
              Preferences
            </DropdownMenuItem>

            {/* Admin-only shortcut */}
            {user?.role === "admin" && (
              <DropdownMenuItem
                className="gap-2.5 px-2.5 py-2 rounded-lg cursor-pointer text-sm font-medium"
                onClick={() => navigate("/dashboard/security")}
              >
                <Shield className="w-4 h-4 text-muted-foreground" />
                Security
              </DropdownMenuItem>
            )}

            <DropdownMenuSeparator className="my-1" />

            {/* Logout */}
            <DropdownMenuItem
              className="gap-2.5 px-2.5 py-2 rounded-lg cursor-pointer text-sm font-medium text-destructive focus:text-destructive focus:bg-destructive/10"
              onClick={logout}
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
