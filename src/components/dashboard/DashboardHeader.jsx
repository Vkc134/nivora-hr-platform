import { Search, Menu, Bell, Settings, LogOut, ChevronDown, Sun, Moon } from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import { useSidebar } from "@/contexts/SidebarContext";
import NotificationBell from "@/components/NotificationBell";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const AMBER  = "#F5A623";
const AMBER2 = "#FFCA6A";
const TEAL   = "#14B8A6";
const NAVY   = "#F8FAFC";
const NAVY2  = "#FFFFFF";

const ROLE_COLORS = {
  student:   { color: AMBER,  bg: `rgba(245,166,35,.12)`,  label: "Student",     border:`rgba(245,166,35,.25)` },
  jobseeker: { color: TEAL,   bg: `rgba(20,184,166,.1)`,   label: "Job Seeker",  border:`rgba(20,184,166,.25)` },
  hr:        { color: AMBER,  bg: `rgba(245,166,35,.12)`,  label: "HR Pro",      border:`rgba(245,166,35,.25)` },
  admin:     { color:"#C4B5FD", bg:`rgba(196,181,253,.1)`, label: "Admin",       border:`rgba(196,181,253,.25)` },
};

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
};

export function DashboardHeader() {
  const { user, logout } = useUser();
  const { setMobileOpen } = useSidebar();
  const navigate = useNavigate();
  const [searchFocused, setSearchFocused] = useState(false);

  const role   = ROLE_COLORS[user?.role] || ROLE_COLORS.jobseeker;
  const initials = user?.name?.charAt(0)?.toUpperCase() || "U";
  const firstName = user?.name?.split(" ")[0] || "Member";
  const showProfileLink = user?.role !== "admin";

  return (
    <header style={{
      height: 64, display:"flex", alignItems:"center", justifyContent:"space-between",
      padding:"0 20px", position:"sticky", top:0, zIndex:30,
      background:"rgba(255,255,255,.96)", backdropFilter:"blur(20px)",
      borderBottom:"1px solid rgba(15,23,42,.06)",
      gap:12,
    }}>

      {/* ── LEFT: Hamburger + Search ── */}
      <div style={{ display:"flex", alignItems:"center", gap:12, flex:1, minWidth:0, maxWidth:480 }}>

        {/* Mobile hamburger */}
        <button
          className="lg:hidden"
          onClick={() => setMobileOpen(true)}
          style={{ width:36, height:36, borderRadius:10, background:"rgba(15,23,42,.05)", border:"1px solid rgba(15,23,42,.08)", cursor:"pointer", color:"rgba(15,23,42,.5)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, transition:"all .2s" }}
          onMouseEnter={e => { e.currentTarget.style.color=AMBER; e.currentTarget.style.borderColor=`${AMBER}30`; }}
          onMouseLeave={e => { e.currentTarget.style.color="rgba(15,23,42,.5)"; e.currentTarget.style.borderColor="rgba(15,23,42,.08)"; }}>
          <Menu style={{ width:17, height:17 }} />
        </button>

        {/* Greeting (desktop) */}
        <div className="hidden md:block" style={{ flexShrink:0 }}>
          <p style={{ fontSize:12, fontWeight:600, color:"rgba(15,23,42,.35)", lineHeight:1 }}>{getGreeting()},</p>
          <p style={{ fontSize:14, fontWeight:700, color:"rgba(15,23,42,.85)", lineHeight:1, marginTop:2 }}>{firstName} 👋</p>
        </div>

        {/* Search */}
        <div style={{ flex:1, position:"relative", minWidth:0 }}>
          <Search style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", width:15, height:15, color: searchFocused ? AMBER : "rgba(15,23,42,.25)", transition:"color .2s", pointerEvents:"none" }} />
          <input
            type="text"
            placeholder="Search platform..."
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            style={{
              width:"100%", paddingLeft:36, paddingRight:60, height:38, borderRadius:10,
              background: searchFocused ? "rgba(15,23,42,.08)" : "rgba(15,23,42,.04)",
              border: searchFocused ? `1px solid ${AMBER}40` : "1px solid rgba(15,23,42,.07)",
              color:"rgba(15,23,42,.8)", fontSize:13, outline:"none",
              boxShadow: searchFocused ? `0 0 0 3px ${AMBER}10` : "none",
              transition:"all .25s", fontFamily:"'Sora',sans-serif", boxSizing:"border-box",
            }}
          />
          <div style={{ position:"absolute", right:10, top:"50%", transform:"translateY(-50%)", display:"flex", alignItems:"center", gap:3, padding:"2px 6px", borderRadius:5, background:"rgba(15,23,42,.05)", border:"1px solid rgba(15,23,42,.08)" }}>
            <span style={{ fontSize:9, color:"rgba(15,23,42,.25)", fontWeight:700 }}>⌘K</span>
          </div>
        </div>
      </div>

      {/* ── RIGHT: Notifications + User menu ── */}
      <div style={{ display:"flex", alignItems:"center", gap:8, flexShrink:0 }}>

        {/* Notification bell */}
        <div style={{ position:"relative" }}>
          <NotificationBell />
        </div>

        {/* Divider */}
        <div style={{ width:1, height:24, background:"rgba(15,23,42,.08)" }} />

        {/* User dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button style={{
              display:"flex", alignItems:"center", gap:10, padding:"6px 10px 6px 6px",
              borderRadius:12, background:"rgba(15,23,42,.04)", border:"1px solid rgba(15,23,42,.07)",
              cursor:"pointer", transition:"all .2s",
            }}
              onMouseEnter={e => { e.currentTarget.style.background="rgba(15,23,42,.08)"; e.currentTarget.style.borderColor=`${AMBER}30`; }}
              onMouseLeave={e => { e.currentTarget.style.background="rgba(15,23,42,.04)"; e.currentTarget.style.borderColor="rgba(15,23,42,.07)"; }}>
              {/* Avatar */}
              <div style={{ width:30, height:30, borderRadius:9, background:`linear-gradient(135deg,${AMBER},${AMBER2})`, display:"flex", alignItems:"center", justifyContent:"center", color:NAVY, fontWeight:800, fontSize:13, boxShadow:`0 3px 10px ${AMBER}40` }}>
                {initials}
              </div>
              <div className="hidden sm:block" style={{ textAlign:"left" }}>
                <p style={{ fontSize:12, fontWeight:700, color:"rgba(15,23,42,.85)", lineHeight:1 }}>{user?.name}</p>
                <span style={{ display:"inline-flex", alignItems:"center", gap:3, padding:"1px 6px", borderRadius:100, fontSize:9, fontWeight:800, letterSpacing:".06em", textTransform:"uppercase", background:role.bg, color:role.color, border:`1px solid ${role.border}`, marginTop:2 }}>
                  {role.label}
                </span>
              </div>
              <ChevronDown style={{ width:13, height:13, color:"rgba(15,23,42,.25)" }} />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            style={{ background:"#FFFFFF", border:"1px solid #E2E8F0", borderRadius:14, padding:6, minWidth:180, boxShadow:"0 20px 60px rgba(0,0,0,.05)" }}>
            <div style={{ padding:"8px 10px 10px" }}>
              <p style={{ fontSize:13, fontWeight:700, color: "#0f172a" }}>{user?.name}</p>
              <p style={{ fontSize:11, color:"#64748B", marginTop:1 }}>{user?.email}</p>
            </div>
            <div style={{ height:1, background:"#F1F5F9", margin:"0 4px 4px" }} />

            {showProfileLink && (
              <DropdownMenuItem onClick={() => navigate("/dashboard/profile")}
                style={{ borderRadius:8, fontSize:13, fontWeight:600, color:"rgba(15,23,42,.6)", cursor:"pointer", padding:"8px 10px", transition:"all .15s" }}>
                👤 &nbsp;Profile
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => navigate("/dashboard/settings")}
              style={{ borderRadius:8, fontSize:13, fontWeight:600, color:"rgba(15,23,42,.6)", cursor:"pointer", padding:"8px 10px" }}>
              ⚙️ &nbsp;Settings
            </DropdownMenuItem>

            <div style={{ height:1, background:"rgba(15,23,42,.06)", margin:"4px" }} />
            <DropdownMenuItem onClick={logout}
              style={{ borderRadius:8, fontSize:13, fontWeight:600, color:"#F87171", cursor:"pointer", padding:"8px 10px" }}>
              🚪 &nbsp;Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
