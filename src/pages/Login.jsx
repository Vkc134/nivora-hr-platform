import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useUser } from "@/contexts/UserContext";
import logo from "../assets/logo.png";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, Mail, Lock, CheckCircle2 } from "lucide-react";
import { useGoogleLogin } from "@react-oauth/google";

/* ── palette ── */
const NAVY   = "#F8F9FA";
const NAVY2  = "#FFFFFF";
const AMBER  = "#F5A623";
const AMBER2 = "#FFCA6A";
const TEAL   = "#14B8A6";
const MUTED  = "#64748B";
const TEXT   = "#0D1B2A";
const GRID   = "rgba(0,0,0,.04)";

const ROLES = [
  { id: "student",   label: "Student",       desc: "Internships & entry-level",  color: AMBER, bg: "rgba(245,166,35,.1)",  border: "rgba(245,166,35,.25)", emoji: "🎓" },
  { id: "jobseeker", label: "Job Seeker",     desc: "Experienced professional",   color: TEAL,  bg: "rgba(20,184,166,.08)", border: "rgba(20,184,166,.22)", emoji: "💼" },
  { id: "hr",        label: "HR / Recruiter", desc: "Hiring top talent",          color: AMBER, bg: "rgba(245,166,35,.1)",  border: "rgba(245,166,35,.25)", emoji: "🏢" },
];

const PERKS = [
  "AI-powered job matching with 94% accuracy",
  "Smart resume optimization for every role",
  "Real-time application & recruiter insights",
];

const G = `
  @keyframes floatUp  { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-14px)} }
  @keyframes glowPulse{ 0%,100%{opacity:.5;transform:scale(1)} 50%{opacity:.9;transform:scale(1.12)} }
  @keyframes slideUp  { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
  @keyframes spin     { to{transform:rotate(360deg)} }
  .login-slide { animation: slideUp .4s cubic-bezier(.22,1,.36,1) forwards; }
  ::placeholder { color: rgba(100,116,139,.6) !important; }
`;

function Field({ icon: Icon, ...props }) {
  return (
    <div style={{ position: "relative" }}>
      {Icon && <Icon size={16} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: MUTED }} />}
      <input {...props} style={{
        width: "100%", padding: Icon ? "14px 16px 14px 44px" : "14px 16px",
        borderRadius: 10, border: "1px solid rgba(0,0,0,.1)",
        background: "rgba(0,0,0,.05)", color: TEXT,
        fontSize: 14, outline: "none", transition: "all .2s", boxSizing: "border-box",
        fontFamily: "'Sora',sans-serif",
        ...props.style,
      }}
        onFocus={e => { e.target.style.borderColor = `${AMBER}60`; e.target.style.boxShadow = `0 0 0 3px ${AMBER}12`; e.target.style.background = "rgba(0,0,0,.08)"; }}
        onBlur={e => { e.target.style.borderColor = "rgba(0,0,0,.1)"; e.target.style.boxShadow = "none"; e.target.style.background = "rgba(0,0,0,.05)"; }}
      />
    </div>
  );
}

function FieldLabel({ children }) {
  return <div style={{ fontSize: 11, fontWeight: 700, color: MUTED, letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 8 }}>{children}</div>;
}

export default function Login() {
  const navigate = useNavigate();
  const { login, googleLogin } = useUser();
  const { toast } = useToast();

  const [role, setRole]         = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);
  const [vis, setVis]           = useState(false);

  useEffect(() => { setTimeout(() => setVis(true), 60); }, []);
  const fade = d => ({ opacity: vis ? 1 : 0, transform: vis ? "translateY(0)" : "translateY(16px)", transition: `all .7s ${d}s cubic-bezier(.22,1,.36,1)` });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!role) { toast({ title: "Select a role first", variant: "destructive" }); return; }
    setLoading(true);
    try { await login(email, password, role); navigate("/dashboard"); }
    catch (err) { toast({ title: "Login failed", description: err.message || "Invalid credentials", variant: "destructive" }); }
    finally { setLoading(false); }
  };

  const googleHandler = useGoogleLogin({
    onSuccess: async (token) => {
      setLoading(true);
      try { await googleLogin(token.access_token, role); navigate("/dashboard"); }
      catch (err) { toast({ title: "Google login failed", description: err.message, variant: "destructive" }); }
      finally { setLoading(false); }
    },
    onError: () => toast({ title: "Google login failed", variant: "destructive" }),
  });

  const selected = ROLES.find(r => r.id === role);

  return (
    <div style={{ minHeight: "100vh", display: "flex", fontFamily: "'Sora','Space Grotesk',system-ui,sans-serif", background: NAVY }}>
      <style>{G}</style>

      {/* ── LEFT PANEL ── */}
      <div className="login-left" style={{ width: "44%", minHeight: "100vh", display: "flex", flexDirection: "column", padding: 52, background: NAVY2, borderRight: "1px solid rgba(245,166,35,.1)", position: "relative", overflow: "hidden" }}>
        {/* Grid */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(${GRID} 1px,transparent 1px),linear-gradient(90deg,${GRID} 1px,transparent 1px)`, backgroundSize: "36px 36px", pointerEvents: "none" }} />
        {/* Glows */}
        <div style={{ position: "absolute", top: "10%", right: "-10%", width: 380, height: 380, background: `radial-gradient(circle,${AMBER}10,transparent 65%)`, pointerEvents: "none", animation: "floatUp 10s ease-in-out infinite" }} />
        <div style={{ position: "absolute", bottom: "5%", left: "0%", width: 280, height: 280, background: `radial-gradient(circle,${TEAL}0A,transparent 65%)`, pointerEvents: "none", animation: "floatUp 13s 3s ease-in-out infinite" }} />

        {/* Logo */}
        <div style={{ ...fade(0.05), display: "flex", alignItems: "center", gap: 10, cursor: "pointer", position: "relative", zIndex: 1, marginBottom: 56 }} onClick={() => navigate("/")}>
          <img src={logo} alt="Nexzibyte" style={{ width: 30, height: 30, objectFit: "contain" }} />
          <span style={{ fontWeight: 700, fontSize: 16, color: TEXT, fontFamily: "'Space Grotesk',sans-serif", letterSpacing: "-.02em" }}>Nexzibyte</span>
        </div>

        {/* Copy */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", position: "relative", zIndex: 1, maxWidth: 400 }}>
          {/* Pill */}
          <div style={{ ...fade(0.12) }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 100, border: `1px solid ${AMBER}30`, background: `${AMBER}0E`, color: AMBER, fontSize: 11, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 24 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: AMBER, animation: "glowPulse 2.5s ease-in-out infinite", display: "inline-block" }} />
              AI Career Platform
            </span>
          </div>

          <h1 style={{ ...fade(0.22), fontSize: "clamp(1.8rem,3vw,2.7rem)", fontWeight: 800, color: TEXT, lineHeight: 1.1, letterSpacing: "-.04em", marginBottom: 16, fontFamily: "'Space Grotesk',sans-serif" }}>
            Start your career journey with intelligence.
          </h1>
          <p style={{ ...fade(0.32), fontSize: 15, color: MUTED, lineHeight: 1.8, marginBottom: 36 }}>
            Nexzibyte connects students, professionals, and recruiters using intelligent, neural matching.
          </p>

          <ul style={{ ...fade(0.42), display: "flex", flexDirection: "column", gap: 14 }}>
            {PERKS.map((p, i) => (
              <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: 12, fontSize: 14, color: TEXT, lineHeight: 1.55 }}>
                <CheckCircle2 size={17} style={{ color: TEAL, flexShrink: 0, marginTop: 1 }} />
                {p}
              </li>
            ))}
          </ul>

          {/* Stat row */}
          <div style={{ ...fade(0.52), display: "flex", gap: 32, marginTop: 44, paddingTop: 32, borderTop: "1px solid rgba(0,0,0,.07)" }}>
            {[["50K+","Companies"],["94%","Accuracy"],["3x","Faster"]] .map(([v,l]) => (
              <div key={l}>
                <div style={{ fontSize: "1.5rem", fontWeight: 800, color: AMBER, fontFamily: "'Space Grotesk',sans-serif", lineHeight: 1 }}>{v}</div>
                <div style={{ fontSize: 10, color: MUTED, marginTop: 4, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase" }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ fontSize: 10, color: "rgba(0,0,0,.15)", letterSpacing: ".14em", textTransform: "uppercase", fontWeight: 700, position: "relative", zIndex: 1 }}>
          Neural Matching Engine v2.0
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 36, position: "relative", background: NAVY }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(${GRID} 1px,transparent 1px),linear-gradient(90deg,${GRID} 1px,transparent 1px)`, backgroundSize: "36px 36px", pointerEvents: "none", opacity: .6 }} />
        <div style={{ position: "absolute", top: "25%", right: "10%", width: 260, height: 260, background: `radial-gradient(circle,${AMBER}06,transparent 70%)`, pointerEvents: "none" }} />

        <div className="login-slide" style={{ width: "100%", maxWidth: 460, position: "relative", zIndex: 1 }}>
          {!showForm ? (
            /* ── ROLE SELECTION ── */
            <>
              <div style={{ marginBottom: 32 }}>
                <h2 style={{ fontSize: "1.9rem", fontWeight: 800, color: TEXT, letterSpacing: "-.04em", marginBottom: 8, fontFamily: "'Space Grotesk',sans-serif" }}>Welcome back</h2>
                <p style={{ fontSize: 14, color: MUTED }}>Choose your role to continue</p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 32 }}>
                {ROLES.map(r => (
                  <button key={r.id} onClick={() => { setRole(r.id); setShowForm(true); }} style={{
                    display: "flex", alignItems: "center", gap: 16, padding: "16px 20px", borderRadius: 12, cursor: "pointer",
                    background: "rgba(0,0,0,.04)", border: "1px solid rgba(0,0,0,.09)",
                    textAlign: "left", width: "100%", transition: "all .25s",
                  }}
                    onMouseEnter={e => { e.currentTarget.style.background = r.bg; e.currentTarget.style.borderColor = r.border; e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = `0 4px 20px ${r.color}12`; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "rgba(0,0,0,.04)"; e.currentTarget.style.borderColor = "rgba(0,0,0,.09)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: r.bg, border: `1px solid ${r.border}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 20 }}>{r.emoji}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 15, fontWeight: 700, color: TEXT, fontFamily: "'Space Grotesk',sans-serif" }}>{r.label}</div>
                      <div style={{ fontSize: 12, color: MUTED, marginTop: 2 }}>{r.desc}</div>
                    </div>
                    <span style={{ color: r.color, fontSize: 18, fontWeight: 700 }}>→</span>
                  </button>
                ))}
              </div>
              <p style={{ textAlign: "center", fontSize: 13, color: MUTED }}>
                Don't have an account?{" "}
                <Link to="/signup" style={{ color: AMBER, fontWeight: 700, textDecoration: "none" }}>Join now</Link>
              </p>
            </>
          ) : (
            /* ── LOGIN FORM ── */
            <>
              <button onClick={() => setShowForm(false)} style={{
                display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 700, color: MUTED,
                background: "none", border: "none", cursor: "pointer", letterSpacing: ".1em", textTransform: "uppercase",
                marginBottom: 32, padding: 0, transition: "color .2s",
              }}
                onMouseEnter={e => e.currentTarget.style.color = AMBER}
                onMouseLeave={e => e.currentTarget.style.color = MUTED}>
                <ArrowLeft size={14} /> Back to roles
              </button>

              <div style={{ marginBottom: 30 }}>
                {selected && (
                  <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "5px 14px", borderRadius: 100, background: selected.bg, border: `1px solid ${selected.border}`, marginBottom: 14 }}>
                    <span style={{ fontSize: 13 }}>{selected.emoji}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: selected.color, letterSpacing: ".1em", textTransform: "uppercase" }}>{selected.label}</span>
                  </div>
                )}
                <h2 style={{ fontSize: "1.9rem", fontWeight: 800, color: TEXT, letterSpacing: "-.04em", marginBottom: 6, fontFamily: "'Space Grotesk',sans-serif" }}>Sign in</h2>
                <p style={{ fontSize: 14, color: MUTED }}>Enter your credentials to continue</p>
              </div>

              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <div>
                  <FieldLabel>Email address</FieldLabel>
                  <Field icon={Mail} type="email" required placeholder="you@example.com" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
                </div>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <FieldLabel>Password</FieldLabel>
                    <Link to="/forgot-password" style={{ fontSize: 12, fontWeight: 700, color: AMBER, textDecoration: "none" }}>Forgot?</Link>
                  </div>
                  <Field icon={Lock} type="password" required placeholder="••••••••" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} />
                </div>

                {/* Submit */}
                <button type="submit" disabled={loading} style={{
                  width: "100%", padding: "14px", borderRadius: 10, fontSize: 15, fontWeight: 700,
                  cursor: loading ? "not-allowed" : "pointer",
                  background: AMBER, color: "#FFFFFF", border: "none",
                  boxShadow: `0 4px 24px ${AMBER}40`, opacity: loading ? .7 : 1, transition: "all .3s",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 4,
                }}
                  onMouseEnter={e => { if (!loading) { e.target.style.background = AMBER2; e.target.style.boxShadow = `0 8px 32px ${AMBER}60`; } }}
                  onMouseLeave={e => { e.target.style.background = AMBER; e.target.style.boxShadow = `0 4px 24px ${AMBER}40`; }}>
                  {loading && <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} />}
                  Sign In
                </button>

                {/* Divider */}
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ flex: 1, height: 1, background: "rgba(0,0,0,.07)" }} />
                  <span style={{ fontSize: 10, fontWeight: 700, color: MUTED, letterSpacing: ".14em", textTransform: "uppercase" }}>Or continue with</span>
                  <div style={{ flex: 1, height: 1, background: "rgba(0,0,0,.07)" }} />
                </div>

                {/* Google */}
                <button type="button" onClick={() => googleHandler()} style={{
                  width: "100%", padding: "13px", borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: "pointer",
                  background: "rgba(0,0,0,.05)", color: TEXT, border: "1px solid rgba(0,0,0,.1)",
                  transition: "all .2s", display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                }}
                  onMouseEnter={e => { e.currentTarget.style.background = "rgba(0,0,0,.09)"; e.currentTarget.style.borderColor = "rgba(0,0,0,.2)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "rgba(0,0,0,.05)"; e.currentTarget.style.borderColor = "rgba(0,0,0,.1)"; }}>
                  <svg width={18} height={18} viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                  </svg>
                  Continue with Google
                </button>
              </form>

              <p style={{ textAlign: "center", fontSize: 13, color: MUTED, marginTop: 24 }}>
                Don't have an account?{" "}
                <Link to="/signup" style={{ color: AMBER, fontWeight: 700, textDecoration: "none" }}>Join now</Link>
              </p>
            </>
          )}
        </div>
      </div>

      <style>{`@media(max-width:900px){.login-left{display:none!important}}`}</style>
    </div>
  );
}
