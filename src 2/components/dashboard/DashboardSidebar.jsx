import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useUser } from "@/contexts/UserContext";
import { useSidebar } from "@/contexts/SidebarContext";
import { api } from "@/lib/api";
import {
  LayoutDashboard,
  Briefcase,
  Search,
  BookOpen,
  Video,
  FolderKanban,
  Bell,
  User,
  Settings,
  Users2,
  FileText,
  BarChart3,
  CreditCard,
  Shield,
  Database,
  Megaphone,
  LogOut,
  FileKey,
  CheckCircle,
  GraduationCap,
  Users,
  ChevronRight,
  UserCircle,
  Building2,
  ChevronLeft,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  MessageSquare
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import sidebarLogo from "@/assets/logo.png";
import { toast } from "sonner";

const navItems = [
  // 1. OVERVIEW
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard", roles: ["student", "jobseeker", "hr", "admin"], category: "OVERVIEW" },

  // 2. CAREER (Student/JobSeeker)
  { icon: Search, label: "Job Discovery", href: "/dashboard/jobs", roles: ["student", "jobseeker"], category: "CAREER" },
  { icon: Briefcase, label: "My Applications", href: "/dashboard/applications", roles: ["student", "jobseeker"], category: "CAREER" },
  { icon: MessageSquare, label: "Conversations", href: "/dashboard/conversations", roles: ["student", "jobseeker"], category: "CAREER" },
  { icon: CheckCircle, label: "My Tests", href: "/dashboard/assessments", roles: ["student", "jobseeker"], category: "CAREER" },
  { icon: FileText, label: "Resume Optimizer", href: "/resume-optimizer", roles: ["student", "jobseeker"], category: "CAREER" },

  // 3. LEARNING (Student/JobSeeker)
  { icon: Video, label: "Tecktals", href: "/dashboard/webinars", roles: ["student", "jobseeker"], category: "LEARNING" },
  { icon: FolderKanban, label: "Projects", href: "/dashboard/projects", roles: ["student", "jobseeker"], category: "LEARNING" },

  // 4. MANAGEMENT (HR)
  { icon: FileText, label: "Job Requirements", href: "/dashboard/requirements", roles: ["hr"], category: "MANAGEMENT" },
  { icon: FileKey, label: "Access Authorizations", href: "/dashboard/resume-requests", roles: ["hr"], category: "MANAGEMENT" },

  // 5. RECRUITMENT (HR)
  { icon: Users2, label: "Candidate Pool", href: "/dashboard/candidates", roles: ["hr"], badge: "12", category: "RECRUITMENT" },
  { icon: MessageSquare, label: "Conversations", href: "/dashboard/conversations", roles: ["hr"], category: "RECRUITMENT" },

  // 6. ANALYTICS (HR)
  { icon: BarChart3, label: "Recruit Analytics", href: "/dashboard/hr-analytics", roles: ["hr"], category: "ANALYTICS" },

  // 6b. COMPANY (HR)
  { icon: Building2, label: "My Company Team", href: "/dashboard/team", roles: ["hr"], category: "COMPANY" },


  // 7. MANAGEMENT (Admin - EXACT ORDER)
  { icon: Users, label: "All Users", href: "/dashboard/users", roles: ["admin"], category: "MANAGEMENT" },
  { icon: GraduationCap, label: "Student Base", href: "/dashboard/users/students", roles: ["admin"], category: "MANAGEMENT" },
  { icon: Briefcase, label: "Job Seekers", href: "/dashboard/users/jobseekers", roles: ["admin"], category: "MANAGEMENT" },
  { icon: Building2, label: "Companies / HR", href: "/dashboard/users/hr", roles: ["admin"], category: "MANAGEMENT" },
  { icon: CheckCircle, label: "HR Approvals", href: "/dashboard/hr-approvals", roles: ["admin"], category: "MANAGEMENT" },
  { icon: CreditCard, label: "Subscriptions", href: "/dashboard/subscriptions-admin", roles: ["admin"], category: "MANAGEMENT" },

  // 8. PLATFORM (Admin - EXACT ORDER)
  { icon: Database, label: "CMS Center", href: "/dashboard/cms", roles: ["admin"], category: "PLATFORM" },
  { icon: BarChart3, label: "System Metrics", href: "/dashboard/analytics", roles: ["admin"], category: "PLATFORM" },
  { icon: Shield, label: "Security", href: "/dashboard/security", roles: ["admin"], category: "PLATFORM" },
  { icon: Video, label: "Tecktals", href: "/dashboard/webinars", roles: ["admin"], category: "PLATFORM" },
  { icon: FileKey, label: "Audit Logs", href: "/dashboard/resume-requests", roles: ["admin"], category: "PLATFORM" },

  // 9. ACCOUNT (Shared/Admin)
  { icon: Bell, label: "Notifications", href: "/dashboard/notifications", roles: ["student", "jobseeker", "hr", "admin"], category: "ACCOUNT" },
  { icon: CreditCard, label: "Subscription", href: "/dashboard/subscription", roles: ["hr"], category: "ACCOUNT" },
  { icon: UserCircle, label: "My Profile", href: "/dashboard/profile", roles: ["student", "jobseeker", "hr"], category: "ACCOUNT" },
  { icon: Settings, label: "Preferences", href: "/dashboard/settings", roles: ["student", "jobseeker", "hr", "admin"], category: "ACCOUNT" },
];
function formatBadge(count) {
  if (!count) return null;
  if (count > 10) return "10+";
  return count;
}

function NavItem({ item, isActive, collapsed, onClick }) {
  const link = (
    <Link
      to={item.href}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 rounded-lg text-sm font-semibold transition-all duration-200 group relative",
        collapsed ? "px-3 py-2.5 justify-center" : "px-3 py-2.5",
        isActive
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
      )}
    >
      <item.icon
        className={cn(
          "shrink-0 transition-opacity",
          collapsed ? "w-5 h-5" : "w-4.5 h-4.5",
          isActive ? "text-primary opacity-100" : "text-muted-foreground opacity-60 group-hover:opacity-100"
        )}
      />
      {!collapsed && (
        <>
          <span className="flex-1 truncate tracking-tight">{item.label}</span>
          {item.badge && (
            <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-primary/10 text-primary">
              {item.badge}
            </span>
          )}
          {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-primary rounded-r-full" />}
        </>
      )}
      {collapsed && item.badge && (
        <span className="absolute top-2 right-2 w-4 h-4 text-[9px] font-black rounded-full bg-primary text-white flex items-center justify-center ring-2 ring-sidebar shadow-lg">
          {item.badge}
        </span>
      )}
    </Link>
  );

  if (collapsed) {
    return (
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>{link}</TooltipTrigger>
          <TooltipContent side="right" className="text-xs font-semibold">
            {item.label}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }
  return link;
}

export function DashboardSidebar() {
  const { user, logout } = useUser();
  const location = useLocation();
  const navigate = useNavigate();
  const { collapsed, setCollapsed, mobileOpen, closeMobile } = useSidebar();

  const [unreadCount, setUnreadCount] = useState(0);
  const [appCount, setAppCount] = useState(0);

  useEffect(() => {
    if (!user) return;

    const fetchCounts = async () => {
      try {
        // Fetch Notifications
        const notifs = await api.listNotifications({ unread_only: true });
        setUnreadCount(notifs.length);

        // Fetch Applications for Students/JobSeekers
        if (user.role === "student" || user.role === "jobseeker") {
          const apps = await api.myApplications();
          setAppCount(apps.length);
        }
      } catch (err) {
        console.error("Sidebar count fetch error:", err);
      }
    };

    fetchCounts();
    const interval = setInterval(fetchCounts, 15000); // 15s for more responsive feel
    return () => clearInterval(interval);
  }, [user, location.pathname]); // Refresh on navigation too

  if (!user) return null;

  const filteredItems = navItems.filter((item) => item.roles.includes(user.role)).map(item => {
    if (item.label === "Notifications") {
      return { ...item, badge: formatBadge(unreadCount) };
    }
    if (item.label === "My Applications") {
      return { ...item, badge: formatBadge(appCount) };
    }
    return item;
  });

  const getRoleBadge = () => {
    switch (user.role) {
      case "student": return { bg: "bg-purple-500/20", text: "text-purple-400", label: "Student" };
      case "jobseeker": return { bg: "bg-primary/20", text: "text-primary", label: "Job Seeker" };
      case "hr": return { bg: "bg-teal-500/20", text: "text-teal-400", label: "HR" };
      case "admin": return { bg: "bg-amber-500/20", text: "text-amber-400", label: "Admin" };
      default: return { bg: "bg-muted", text: "text-muted-foreground", label: user.role };
    }
  };
  const roleBadge = getRoleBadge();

  const handleLinkClick = (e, href) => {
    const isCandidate = user.role === "student" || user.role === "jobseeker";
    const isIncomplete = (user.profileCompletion || 0) < 90;
    if (isCandidate && isIncomplete && href !== "/dashboard/profile") {
      e.preventDefault();
      toast.error("Please complete your profile (90%+) to unlock this feature");
      navigate("/dashboard/profile");
    }
    closeMobile();
  };

  const grouped = filteredItems.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  const sidebarContent = (
    <aside
      className={cn(
        "h-screen bg-sidebar-background text-sidebar-foreground flex flex-col border-r border-sidebar-border transition-all duration-300 ease-in-out",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo + Collapse toggle */}
      <div className={cn(
        "flex items-center",
        collapsed ? "px-3 py-6 justify-center" : "px-6 py-6 justify-between"
      )}>
        {!collapsed && (
          <Link to="/" className="flex items-center">
            <img src={sidebarLogo} alt="Nexzibyte" className="h-6 w-auto" />
          </Link>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex w-8 h-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-all duration-200"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>
      </div>

      {/* User Info */}
      {!collapsed && (
        <div className="px-4 py-4">
          <div className="p-3 rounded-xl bg-secondary/50 border border-border/50 flex items-center gap-3 group cursor-pointer transition-all duration-200">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-sm shrink-0">
              {user.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground truncate tracking-tight">{user.name}</p>
              <div className={cn("inline-flex items-center gap-1.5 text-[10px] font-medium px-1.5 py-0.5 rounded-md mt-0.5", roleBadge.bg, roleBadge.text)}>
                {roleBadge.label}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Collapsed user avatar */}
      {collapsed && (
        <div className="px-3 py-3 flex justify-center">
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger>
                <div className="w-9 h-9 rounded-full bg-sidebar-primary flex items-center justify-center text-white font-bold text-sm ring-2 ring-sidebar-primary/30">
                  {user.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
              </TooltipTrigger>
              <TooltipContent side="right" className="text-xs">
                {user.name} • {roleBadge.label}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2 pb-2 sidebar-scroll">
        {Object.entries(grouped).map(([category, items]) => (
          <div key={category} className="mb-4 last:mb-0">
            {!collapsed && (
              <h4 className="px-3 mb-2 mt-4 text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest">
                {category}
              </h4>
            )}
            {collapsed && <div className="my-2 mx-2 border-t border-sidebar-border/40" />}
            <ul className="space-y-0.5">
              {items.map((item) => (
                <li key={item.href}>
                  <NavItem
                    item={item}
                    isActive={location.pathname === item.href}
                    collapsed={collapsed}
                    onClick={(e) => handleLinkClick(e, item.href)}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Logout */}
      <div className={cn("border-t border-sidebar-border/50 p-2", collapsed ? "flex justify-center" : "")}>
        {collapsed ? (
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={logout}
                  className="w-10 h-10 flex items-center justify-center rounded-lg text-sidebar-foreground/40 hover:bg-destructive/10 hover:text-red-400 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="text-xs">Sign Out</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-sidebar-foreground/50 hover:bg-destructive/10 hover:text-red-400 transition-all group"
          >
            <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform" />
            Sign Out
          </button>
        )}
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        .sidebar-scroll::-webkit-scrollbar { width: 3px; }
        .sidebar-scroll::-webkit-scrollbar-track { background: transparent; }
        .sidebar-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.06); border-radius: 10px; }
        .sidebar-scroll::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.12); }
      `}} />
    </aside>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden lg:block fixed left-0 top-0 h-screen z-40">
        {sidebarContent}
      </div>

      {/* Mobile drawer backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={closeMobile}
        />
      )}

      {/* Mobile drawer */}
      <div className={cn(
        "fixed left-0 top-0 h-screen z-50 lg:hidden transition-transform duration-300 ease-in-out",
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Force non-collapsed on mobile */}
        <div className="h-screen bg-sidebar text-sidebar-foreground flex flex-col border-r border-sidebar-border shadow-2xl w-72">
          {/* Mobile header */}
          <div className="flex items-center justify-between px-6 py-6 border-b border-sidebar-border/30 bg-sidebar/50">
            <Link to="/" onClick={closeMobile} className="group">
              <img src={sidebarLogo} alt="Nexzibyte" className="h-8 w-auto transition-transform group-hover:scale-105" />
            </Link>
            <button
              onClick={closeMobile}
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-sidebar-accent/50 text-sidebar-foreground/40 hover:bg-rose-500/10 hover:text-rose-400 transition-all border border-sidebar-border/20 shadow-inner"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User Info */}
          <div className="px-4 py-6">
            <div className="p-4 rounded-[2rem] bg-gradient-to-br from-sidebar-accent/40 to-sidebar-accent/10 border border-sidebar-border/30 flex items-center gap-4">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-white font-black text-base shadow-lg shadow-primary/20 shrink-0">
                {user.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-black text-white truncate tracking-tight">{user.name}</p>
                <div className={cn("inline-flex items-center gap-1.5 text-[9px] uppercase tracking-[1.5px] font-black px-2 py-0.5 rounded-lg mt-1", roleBadge.bg, roleBadge.text)}>
                  <div className={cn("w-1 h-1 rounded-full animate-pulse", roleBadge.text.replace('text-', 'bg-'))} />
                  {roleBadge.label}
                </div>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 overflow-y-auto px-2 pb-2 sidebar-scroll">
            {Object.entries(grouped).map(([category, items]) => (
              <div key={category} className="mb-4 last:mb-0">
                <h4 className="px-3 mb-1.5 text-[9px] font-black text-sidebar-foreground/25 uppercase tracking-[2.5px]">
                  {category}
                </h4>
                <ul className="space-y-0.5">
                  {items.map((item) => (
                    <li key={item.href}>
                      <NavItem
                        item={item}
                        isActive={location.pathname === item.href}
                        collapsed={false}
                        onClick={(e) => handleLinkClick(e, item.href)}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <div className="border-t border-sidebar-border/50 p-4">
            <button
              onClick={() => { logout(); closeMobile(); }}
              className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-black uppercase tracking-widest text-sidebar-foreground/50 hover:bg-destructive/10 hover:text-rose-400 transition-all group"
            >
              <LogOut className="w-4.5 h-4.5 group-hover:scale-110 transition-transform" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
