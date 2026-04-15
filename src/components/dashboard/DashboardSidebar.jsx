import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useUser } from "@/contexts/UserContext";
import { useSidebar } from "@/contexts/SidebarContext";
import { api } from "@/lib/api";
import {
  LayoutDashboard, Briefcase, Search, BookOpen, Video,
  FolderKanban, Bell, User, Settings, Users2, FileText,
  BarChart3, CreditCard, Shield, Database, Megaphone,
  LogOut, FileKey, CheckCircle, GraduationCap, Users,
  ChevronRight, UserCircle, Building2, ChevronLeft, X,
  PanelLeftClose, PanelLeftOpen, MessageSquare
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import sidebarLogo from "@/assets/logo.png";
import { toast } from "sonner";

/* ── Palette ── */
const AMBER  = "#F5A623";
const AMBER2 = "#FFCA6A";
const TEAL   = "#14B8A6";
const NAVY   = "#F8FAFC";
const NAVY2  = "#FFFFFF";

const formatBadge = (n) => (n > 0 ? (n > 99 ? "99+" : String(n)) : null);

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard",          href: "/dashboard",                      roles: ["student","jobseeker","hr","admin"], category: "OVERVIEW" },
  { icon: Search,          label: "Job Discovery",      href: "/dashboard/jobs",                  roles: ["student","jobseeker"], category: "CAREER" },
  { icon: Briefcase,       label: "My Applications",   href: "/dashboard/applications",           roles: ["student","jobseeker"], category: "CAREER" },
  { icon: MessageSquare,   label: "Conversations",     href: "/dashboard/conversations",          roles: ["student","jobseeker"], category: "CAREER" },
  { icon: CheckCircle,     label: "My Tests",          href: "/dashboard/assessments",            roles: ["student","jobseeker"], category: "CAREER" },
  { icon: FileText,        label: "Resume Optimizer",  href: "/resume-optimizer",                 roles: ["student","jobseeker"], category: "CAREER" },
  { icon: Video,           label: "Tecktals",          href: "/dashboard/webinars",               roles: ["student","jobseeker"], category: "LEARNING" },
  { icon: FolderKanban,    label: "Projects",          href: "/dashboard/projects",               roles: ["student","jobseeker"], category: "LEARNING" },
  { icon: FileText,        label: "Job Requirements",  href: "/dashboard/requirements",           roles: ["hr"], category: "MANAGEMENT" },
  { icon: FileKey,         label: "Access Authorizations", href: "/dashboard/resume-requests",   roles: ["hr"], category: "MANAGEMENT" },
  { icon: Users2,          label: "Candidate Pool",    href: "/dashboard/candidates",             roles: ["hr"], badge: "12", category: "RECRUITMENT" },
  { icon: MessageSquare,   label: "Conversations",     href: "/dashboard/conversations",          roles: ["hr"], category: "RECRUITMENT" },
  { icon: BarChart3,       label: "Recruit Analytics", href: "/dashboard/hr-analytics",           roles: ["hr"], category: "ANALYTICS" },
  { icon: Building2,       label: "My Company Team",   href: "/dashboard/team",                   roles: ["hr"], category: "COMPANY" },
  { icon: Users,           label: "All Users",         href: "/dashboard/users",                  roles: ["admin"], category: "MANAGEMENT" },
  { icon: GraduationCap,   label: "Student Base",      href: "/dashboard/users/students",         roles: ["admin"], category: "MANAGEMENT" },
  { icon: Briefcase,       label: "Job Seekers",       href: "/dashboard/users/jobseekers",       roles: ["admin"], category: "MANAGEMENT" },
  { icon: Building2,       label: "Companies / HR",    href: "/dashboard/users/hr",               roles: ["admin"], category: "MANAGEMENT" },
  { icon: CheckCircle,     label: "HR Approvals",      href: "/dashboard/hr-approvals",           roles: ["admin"], category: "MANAGEMENT" },
  { icon: CreditCard,      label: "Subscriptions",     href: "/dashboard/subscriptions-admin",    roles: ["admin"], category: "MANAGEMENT" },
  { icon: Database,        label: "Platform Data",     href: "/dashboard/data",                   roles: ["admin"], category: "SYSTEM" },
  { icon: Shield,          label: "Security",          href: "/dashboard/security",               roles: ["admin"], category: "SYSTEM" },
  { icon: Settings,        label: "Settings",          href: "/dashboard/settings",               roles: ["student","jobseeker","hr","admin"], category: "ACCOUNT" },
  { icon: User,            label: "Profile",           href: "/dashboard/profile",                roles: ["student","jobseeker","hr"], category: "ACCOUNT" },
];

const ROLE_COLORS = {
  student:   { color: AMBER,  bg: "rgba(245,166,35,.15)",  label: "Student" },
  jobseeker: { color: TEAL,   bg: "rgba(20,184,166,.15)",  label: "Job Seeker" },
  hr:        { color: AMBER,  bg: "rgba(245,166,35,.15)",  label: "HR Pro" },
  admin:     { color: "#0f172a", bg: "rgba(15,23,42,.12)", label: "Admin" },
};

/* ── NavItem ── */
function NavItem({ item, isActive, collapsed, onClick }) {
  const link = (
    <Link
      to={item.href}
      onClick={onClick}
      style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: collapsed ? "10px 12px" : "9px 12px",
        borderRadius: 10, textDecoration: "none",
        justifyContent: collapsed ? "center" : "flex-start",
        position: "relative", transition: "all .2s",
        background: isActive ? `${AMBER}15` : "transparent",
        color: isActive ? AMBER : "rgba(15,23,42,.45)",
        fontWeight: 600, fontSize: 13,
      }}
      onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = "rgba(15,23,42,.05)"; e.currentTarget.style.color = "rgba(15,23,42,.8)"; } }}
      onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(15,23,42,.45)"; } }}
    >
      {/* Active indicator */}
      {isActive && <div style={{ position:"absolute", left:0, top:"50%", transform:"translateY(-50%)", width:3, height:18, background:AMBER, borderRadius:"0 3px 3px 0" }} />}

      <item.icon style={{ width:16, height:16, flexShrink:0, color: isActive ? AMBER : "inherit", opacity: isActive ? 1 : 0.7 }} />

      {!collapsed && (
        <>
          <span style={{ flex:1, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{item.label}</span>
          {item.badge && (
            <span style={{ padding:"1px 7px", fontSize:10, fontWeight:800, borderRadius:100, background:`${AMBER}18`, color:AMBER, border:`1px solid ${AMBER}30` }}>
              {item.badge}
            </span>
          )}
        </>
      )}

      {collapsed && item.badge && (
        <span style={{ position:"absolute", top:6, right:6, width:16, height:16, fontSize:9, fontWeight:900, borderRadius:"50%", background:AMBER, color:NAVY, display:"flex", alignItems:"center", justifyContent:"center" }}>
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
          <TooltipContent side="right" style={{ fontSize:12, fontWeight:600, background:NAVY2, color:"#0f172a", border:`1px solid rgba(15,23,42,.08)` }}>
            {item.label}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }
  return link;
}

/* ── SIDEBAR ── */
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
        const notifs = await api.listNotifications({ unread_only: true });
        setUnreadCount(notifs.length);
        if (user.role === "student" || user.role === "jobseeker") {
          const apps = await api.myApplications();
          setAppCount(apps.length);
        }
      } catch {}
    };
    fetchCounts();
    const iv = setInterval(fetchCounts, 15000);
    return () => clearInterval(iv);
  }, [user, location.pathname]);

  if (!user) return null;

  const role = ROLE_COLORS[user.role] || ROLE_COLORS.jobseeker;
  const initials = user.name?.charAt(0)?.toUpperCase() || "U";

  const filteredItems = navItems
    .filter(item => item.roles.includes(user.role))
    .map(item => {
      if (item.label === "Notifications") return { ...item, badge: formatBadge(unreadCount) };
      if (item.label === "My Applications") return { ...item, badge: formatBadge(appCount) };
      return item;
    });

  const grouped = filteredItems.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  const handleLinkClick = (e, href) => {
    const isCandidate = user.role === "student" || user.role === "jobseeker";
    if (isCandidate && (user.profileCompletion || 0) < 90 && href !== "/dashboard/profile") {
      e.preventDefault();
      toast.error("Complete your profile (90%+) to unlock this feature");
      navigate("/dashboard/profile");
    }
    closeMobile();
  };

  const SidebarInner = ({ mobile = false }) => (
    <aside style={{
      height: "100vh", display:"flex", flexDirection:"column",
      background: NAVY2, borderRight:`1px solid rgba(15,23,42,.06)`,
      width: mobile ? 272 : collapsed ? 64 : 240,
      transition: "width .3s cubic-bezier(.22,1,.36,1)",
      overflowX: "hidden",
    }}>

      {/* ── Logo row ── */}
      <div style={{ display:"flex", alignItems:"center", justifyContent: collapsed && !mobile ? "center" : "space-between", padding: collapsed && !mobile ? "20px 12px" : "20px 16px", borderBottom:`1px solid rgba(15,23,42,.05)` }}>
        {(!collapsed || mobile) && (
          <Link to="/" style={{ display:"flex", alignItems:"center", gap:8, textDecoration:"none" }}>
            <img src={sidebarLogo} alt="Nexzibyte" style={{ height:24, width:"auto" }} />
            <span style={{ fontWeight:700, fontSize:14, color:"#0f172a", fontFamily:"'Space Grotesk',sans-serif", letterSpacing:"-.02em" }}>Nexzibyte</span>
          </Link>
        )}
        {mobile ? (
          <button onClick={closeMobile} style={{ width:30, height:30, borderRadius:8, background:"rgba(15,23,42,.06)", border:"none", cursor:"pointer", color:"rgba(15,23,42,.4)", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <X style={{ width:16, height:16 }} />
          </button>
        ) : (
          <button onClick={() => setCollapsed(!collapsed)} style={{ width:28, height:28, borderRadius:8, background:"rgba(15,23,42,.06)", border:"none", cursor:"pointer", color:"rgba(15,23,42,.4)", display:"flex", alignItems:"center", justifyContent:"center", transition:"all .2s" }}
            onMouseEnter={e => { e.currentTarget.style.background="rgba(15,23,42,.1)"; e.currentTarget.style.color=AMBER; }}
            onMouseLeave={e => { e.currentTarget.style.background="rgba(15,23,42,.06)"; e.currentTarget.style.color="rgba(15,23,42,.4)"; }}>
            {collapsed ? <PanelLeftOpen style={{ width:14, height:14 }} /> : <PanelLeftClose style={{ width:14, height:14 }} />}
          </button>
        )}
      </div>

      {/* ── User card ── */}
      {(!collapsed || mobile) && (
        <div style={{ padding:"12px 12px 8px" }}>
          <div style={{ padding:"10px 12px", borderRadius:12, background:`rgba(15,23,42,.04)`, border:`1px solid rgba(15,23,42,.07)`, display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:34, height:34, borderRadius:10, background:`linear-gradient(135deg,${AMBER},${AMBER2})`, display:"flex", alignItems:"center", justifyContent:"center", color:NAVY, fontWeight:800, fontSize:14, flexShrink:0, boxShadow:`0 4px 12px ${AMBER}40` }}>
              {initials}
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <p style={{ fontSize:13, fontWeight:700, color:"#0f172a", marginBottom:2, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{user.name}</p>
              <span style={{ display:"inline-flex", alignItems:"center", gap:4, padding:"2px 8px", borderRadius:100, fontSize:9, fontWeight:800, letterSpacing:".08em", textTransform:"uppercase", background:role.bg, color:role.color, border:`1px solid ${role.color}30` }}>
                <span style={{ width:4, height:4, borderRadius:"50%", background:role.color, display:"inline-block" }} />
                {role.label}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Collapsed avatar */}
      {collapsed && !mobile && (
        <div style={{ display:"flex", justifyContent:"center", padding:"8px 0" }}>
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger>
                <div style={{ width:34, height:34, borderRadius:10, background:`linear-gradient(135deg,${AMBER},${AMBER2})`, display:"flex", alignItems:"center", justifyContent:"center", color:NAVY, fontWeight:800, fontSize:14 }}>{initials}</div>
              </TooltipTrigger>
              <TooltipContent side="right" style={{ fontSize:11, background:NAVY2, color:"#0f172a", border:`1px solid rgba(15,23,42,.1)` }}>
                {user.name} · {role.label}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      )}

      {/* ── Navigation ── */}
      <nav style={{ flex:1, overflowY:"auto", padding:"8px 8px 8px", scrollbarWidth:"thin", scrollbarColor:"rgba(245,166,35,.15) transparent" }}>
        {Object.entries(grouped).map(([category, items]) => (
          <div key={category} style={{ marginBottom:4 }}>
            {(!collapsed || mobile) && (
              <p style={{ padding:"8px 12px 4px", fontSize:10, fontWeight:700, color:"rgba(15,23,42,.2)", letterSpacing:".14em", textTransform:"uppercase" }}>{category}</p>
            )}
            {collapsed && !mobile && <div style={{ height:1, background:"rgba(15,23,42,.05)", margin:"6px 8px" }} />}
            <ul style={{ listStyle:"none", padding:0, margin:0, display:"flex", flexDirection:"column", gap:2 }}>
              {items.map(item => (
                <li key={item.href}>
                  <NavItem
                    item={item}
                    isActive={location.pathname === item.href}
                    collapsed={collapsed && !mobile}
                    onClick={e => handleLinkClick(e, item.href)}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* ── Logout ── */}
      <div style={{ borderTop:`1px solid rgba(15,23,42,.05)`, padding:8 }}>
        {collapsed && !mobile ? (
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild>
                <button onClick={logout} style={{ width:"100%", height:40, borderRadius:10, background:"none", border:"none", cursor:"pointer", color:"rgba(15,23,42,.3)", display:"flex", alignItems:"center", justifyContent:"center", transition:"all .2s" }}
                  onMouseEnter={e => { e.currentTarget.style.background="rgba(255,80,80,.1)"; e.currentTarget.style.color="#F87171"; }}
                  onMouseLeave={e => { e.currentTarget.style.background="none"; e.currentTarget.style.color="rgba(15,23,42,.3)"; }}>
                  <LogOut style={{ width:16, height:16 }} />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" style={{ fontSize:11, background:NAVY2, color:"#0f172a", border:`1px solid rgba(15,23,42,.1)` }}>Sign Out</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          <button onClick={logout} style={{ width:"100%", display:"flex", alignItems:"center", gap:10, padding:"10px 12px", borderRadius:10, background:"none", border:"none", cursor:"pointer", color:"rgba(15,23,42,.3)", fontSize:13, fontWeight:600, transition:"all .2s" }}
            onMouseEnter={e => { e.currentTarget.style.background="rgba(255,80,80,.1)"; e.currentTarget.style.color="#F87171"; }}
            onMouseLeave={e => { e.currentTarget.style.background="none"; e.currentTarget.style.color="rgba(15,23,42,.3)"; }}>
            <LogOut style={{ width:15, height:15 }} />
            Sign Out
          </button>
        )}
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop */}
      <div className="hidden lg:block" style={{ position:"fixed", left:0, top:0, height:"100vh", zIndex:40 }}>
        <SidebarInner />
      </div>

      {/* Mobile backdrop */}
      {mobileOpen && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.7)", backdropFilter:"blur(4px)", zIndex:40 }} className="lg:hidden" onClick={closeMobile} />
      )}

      {/* Mobile drawer */}
      <div style={{ position:"fixed", left:0, top:0, height:"100vh", zIndex:50, transform: mobileOpen ? "translateX(0)" : "translateX(-100%)", transition:"transform .3s cubic-bezier(.22,1,.36,1)" }} className="lg:hidden">
        <SidebarInner mobile={true} />
      </div>
    </>
  );
}
