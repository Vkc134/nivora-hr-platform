import { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useUser } from "@/contexts/UserContext";
import logo from "../assets/logo.png";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, ArrowRight, Compass, Mail, Lock, User, CheckCircle2, Sun, Moon } from "lucide-react";
import { useGoogleLogin } from "@react-oauth/google";
import { cn } from "@/lib/utils";

const roles = [
  { id: "student",   title: "Student",       desc: "Internships & entry-level",  color: "#8B5CF6", bg: "#F5F3FF", border: "#DDD6FE", emoji: "🎓" },
  { id: "jobseeker", title: "Job Seeker",     desc: "Experienced professional",   color: "#7C3AED", bg: "#F5F3FF", border: "#DDD6FE", emoji: "💼" },
  { id: "hr",        title: "HR / Recruiter", desc: "Hiring top talent",           color: "#0EA5E9", bg: "#F0F9FF", border: "#BAE6FD", emoji: "🏢" },
];

const Signup = () => {
  const location = useLocation();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState(location.state?.role || null);
  const [showForm, setShowForm] = useState(!!location.state?.role);
  const [loading, setLoading] = useState(false);
  const [isDark, setIsDark] = useState(true);

  // OTP States
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otp, setOtp] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  const navigate = useNavigate();
  const { signup, googleLogin } = useUser();
  const { toast } = useToast();

  const handleRoleSelect = (roleId) => {
    setSelectedRole(roleId);
    setShowForm(true);
  };

  useEffect(() => {
    let timer;
    if (resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleSendOTP = async () => {
    if (!email) {
      toast({ title: "Please enter your email", variant: "destructive" });
      return;
    }
    setOtpLoading(true);
    try {
      await api.sendOTP(email);
      setOtpSent(true);
      setResendCooldown(60);
      toast({ title: "OTP Sent", description: "Please check your email for the 6-digit code." });
    } catch (err) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      toast({ title: "Please enter a valid 6-digit OTP", variant: "destructive" });
      return;
    }
    setOtpLoading(true);
    try {
      const data = await api.verifyOTP(email, otp);
      if (data.verified) {
        setOtpVerified(true);
        toast({ title: "Email Verified", description: "You can now complete your registration." });
      }
    } catch (err) {
      toast({ title: "Verification Failed", description: err.message, variant: "destructive" });
    } finally {
      setOtpLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRole) {
      toast({ title: "Please select a role", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      await signup(email, password, fullName, selectedRole, selectedRole === "hr" ? companyName : null);
      navigate("/dashboard/profile");
    } catch (err) {
      if (err.message && err.message.toLowerCase().includes("approval")) {
        toast({ title: "Account Created", description: err.message });
        navigate("/login");
      } else {
        toast({
          title: "Signup failed",
          description: err.message || "Could not create account",
          variant: "destructive"
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const googleLoginHandler = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      try {
        await googleLogin(tokenResponse.access_token, selectedRole);
        toast({ title: "Account created successfully!" });
        navigate("/dashboard/profile");
      } catch (err) {
        if (err.message && err.message.toLowerCase().includes("approval")) {
          toast({ title: "Account Created", description: err.message });
          navigate("/login");
        } else {
          toast({
            title: "Google Signup failed",
            description: err.message,
            variant: "destructive"
          });
        }
      } finally {
        setLoading(false);
      }
    },
    onError: () => {
      toast({
        title: "Google Signup failed",
        description: "Could not authenticate with Google",
        variant: "destructive"
      });
    }
  });

  return (
    <div style={{ minHeight: "100vh", display: "flex", fontFamily: "'Sora','Space Grotesk',system-ui,sans-serif", background: "#FAFAFD" }}>
      <style>{`
        @keyframes slideUpFade { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes auroraFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-16px)} }
        @keyframes spin { to{transform:rotate(360deg)} }
        .animate-auth-card { animation: slideUpFade 0.42s cubic-bezier(.22,1,.36,1) forwards; }
        ::placeholder { color: #C4B5FD !important; }
      `}</style>

      {/* LEFT BRAND SECTION */}
      <div className="hidden lg:flex" style={{ width: "44%", minHeight: "100vh", flexDirection: "column", padding: 48, background: "#F5F3FF", borderRight: "1px solid #EDE9FE", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "-10%", right: "-5%", width: 420, height: 420, background: "radial-gradient(circle,rgba(139,92,246,.15),transparent 70%)", pointerEvents: "none", animation: "auroraFloat 11s ease-in-out infinite" }} />
        <div style={{ position: "absolute", bottom: "-5%", left: "-5%", width: 320, height: 320, background: "radial-gradient(circle,rgba(14,165,233,.1),transparent 70%)", pointerEvents: "none", animation: "auroraFloat 14s 3s ease-in-out infinite" }} />
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle,rgba(124,58,237,.07) 1px,transparent 1px)", backgroundSize: "24px 24px", pointerEvents: "none" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", position: "relative", zIndex: 1, marginBottom: 48 }} onClick={() => navigate("/")}>
          <img src={logo} alt="Nexzibyte" style={{ width: 32, height: 32, objectFit: "contain" }} />
          <span style={{ fontWeight: 700, fontSize: 17, color: "#0F0A2E", fontFamily: "'Space Grotesk',sans-serif", letterSpacing: "-.03em" }}>Nexzibyte</span>
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", position: "relative", zIndex: 1, maxWidth: 400 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 100, border: "1px solid #DDD6FE", background: "#fff", marginBottom: 22, width: "fit-content", boxShadow: "0 2px 10px rgba(124,58,237,.08)" }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#8B5CF6", display: "inline-block" }} />
            <span style={{ fontSize: 11, fontWeight: 700, color: "#7C3AED", letterSpacing: ".1em", textTransform: "uppercase" }}>AI Career Platform</span>
          </div>
          <h1 style={{ fontSize: "clamp(1.8rem,3vw,2.7rem)", fontWeight: 800, color: "#0F0A2E", lineHeight: 1.1, letterSpacing: "-.04em", marginBottom: 14, fontFamily: "'Space Grotesk',sans-serif" }}>Join the future of intelligent hiring.</h1>
          <p style={{ fontSize: 15, color: "#6B7280", lineHeight: 1.8, marginBottom: 32 }}>Connect with top companies using neural AI that understands your full potential — not just your keywords.</p>
          <ul style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {["AI-powered job matching with 98% accuracy","Smart resume optimization for every role","Real-time application & recruiter insights"].map((item, i) => (
              <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: 12, fontSize: 14, color: "#374151", lineHeight: 1.55 }}>
                <CheckCircle2 size={18} style={{ color: "#8B5CF6", flexShrink: 0, marginTop: 2 }} />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div style={{ fontSize: 10, color: "#C4B5FD", letterSpacing: ".14em", textTransform: "uppercase", fontWeight: 700, position: "relative", zIndex: 1 }}>Neural Matching Engine v2.0</div>
      </div>

      {/* RIGHT FORM SECTION */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 32, overflowY: "auto", background: "#FAFAFD" }}>
        {/* Mobile logo */}
        <div className="lg:hidden" style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 32, textAlign: "center" }}>
          <img src={logo} alt="Nexzibyte" style={{ width: 34, height: 34, objectFit: "contain", marginBottom: 8 }} />
          <span style={{ fontWeight: 700, fontSize: 17, color: "#0F0A2E", fontFamily: "'Space Grotesk',sans-serif" }}>Nexzibyte</span>
        </div>

        <div className="animate-auth-card" style={{ width: "100%", maxWidth: 480 }}>
          {!showForm ? (
            <>
              <div style={{ marginBottom: 28 }}>
                <h2 style={{ fontSize: "1.9rem", fontWeight: 800, color: "#0F0A2E", letterSpacing: "-.04em", marginBottom: 8, fontFamily: "'Space Grotesk',sans-serif" }}>Create your account</h2>
                <p style={{ fontSize: 14, color: "#9CA3AF" }}>Start navigating your career with AI.</p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 28 }}>
                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: "#C4B5FD", marginBottom: 4 }}>Select your role</p>
                {roles.map((role) => (
                  <button key={role.id} onClick={() => handleRoleSelect(role.id)} style={{ display: "flex", alignItems: "center", gap: 16, padding: "16px 20px", borderRadius: 16, cursor: "pointer", textAlign: "left", width: "100%", background: "#fff", border: "1.5px solid #EDE9FE", transition: "all .25s", boxShadow: "0 2px 8px rgba(0,0,0,.04)" }}
                    onMouseEnter={e => { e.currentTarget.style.background = role.bg; e.currentTarget.style.borderColor = role.border; e.currentTarget.style.transform = "translateY(-1px)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.borderColor = "#EDE9FE"; e.currentTarget.style.transform = "translateY(0)"; }}>
                    <div style={{ width: 44, height: 44, borderRadius: 14, background: role.bg, border: `1px solid ${role.border}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 20 }}>{role.emoji}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 15, fontWeight: 700, color: "#0F0A2E", fontFamily: "'Space Grotesk',sans-serif" }}>{role.title}</div>
                      <div style={{ fontSize: 12, color: "#9CA3AF", marginTop: 2 }}>{role.desc}</div>
                    </div>
                    <span style={{ color: role.color, fontSize: 18 }}>→</span>
                  </button>
                ))}
              </div>
              <p style={{ textAlign: "center", fontSize: 13, color: "#9CA3AF" }}>
                Already have an account?{" "}
                <Link to="/login" style={{ color: "#7C3AED", fontWeight: 700, textDecoration: "none" }}>Sign in</Link>
              </p>
            </>
          ) : (
            <>
              <button onClick={() => setShowForm(false)} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 700, color: "#A78BFA", background: "none", border: "none", cursor: "pointer", letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 28, padding: 0, transition: "color .2s" }}
                onMouseEnter={e => e.currentTarget.style.color = "#7C3AED"}
                onMouseLeave={e => e.currentTarget.style.color = "#A78BFA"}>
                <ArrowLeft size={14} /> Back to roles
              </button>
              <div style={{ marginBottom: 24 }}>
                <h2 style={{ fontSize: "1.8rem", fontWeight: 800, color: "#0F0A2E", letterSpacing: "-.04em", marginBottom: 6, fontFamily: "'Space Grotesk',sans-serif" }}>Create account</h2>
                <p style={{ fontSize: 14, color: "#9CA3AF" }}>Join as {selectedRole?.charAt(0).toUpperCase() + selectedRole?.slice(1)}</p>
              </div>

              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,.35)", letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 8 }}>Full Name</label>
                  <div style={{ position: "relative" }}>
                    <User size={16} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,.25)" }} />
                    <input id="fullName" placeholder="Alex Chen" required value={fullName} onChange={e => setFullName(e.target.value)}
                      style={{ width: "100%", padding: "14px 16px 14px 44px", borderRadius: 14, border: "1px solid rgba(255,255,255,.1)", background: "rgba(255,255,255,.05)", color: "#fff", fontSize: 14, outline: "none", transition: "all .2s", boxSizing: "border-box" }}
                      onFocus={e => { e.target.style.borderColor = "rgba(139,92,246,.5)"; e.target.style.boxShadow = "0 0 0 3px rgba(139,92,246,.12)"; }}
                      onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,.1)"; e.target.style.boxShadow = "none"; }} />
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,.35)", letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 8 }}>Email address</label>
                  <div style={{ display: "flex", gap: 8 }}>
                    <div style={{ position: "relative", flex: 1 }}>
                      <Mail size={16} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,.25)", zIndex: 1 }} />
                      <input id="email" type="email" required disabled={otpVerified || otpSent} placeholder="you@example.com" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)}
                        style={{ width: "100%", padding: "14px 16px 14px 44px", borderRadius: 14, border: otpVerified ? "1px solid rgba(52,211,153,.5)" : "1px solid rgba(255,255,255,.1)", background: otpVerified ? "rgba(52,211,153,.05)" : "rgba(255,255,255,.05)", color: "#fff", fontSize: 14, outline: "none", transition: "all .2s", boxSizing: "border-box" }}
                        onFocus={e => { if (!otpVerified && !otpSent) { e.target.style.borderColor = "rgba(139,92,246,.5)"; e.target.style.boxShadow = "0 0 0 3px rgba(139,92,246,.12)"; } }}
                        onBlur={e => { if (!otpVerified) { e.target.style.borderColor = "rgba(255,255,255,.1)"; e.target.style.boxShadow = "none"; }}} />
                      {otpVerified && <CheckCircle2 size={16} style={{ position: "absolute", right: 16, top: "50%", transform: "translateY(-50%)", color: "#34D399" }} />}
                    </div>
                    {!otpVerified && (
                      <button type="button" disabled={otpLoading || resendCooldown > 0} onClick={handleSendOTP}
                        style={{ padding: "0 20px", borderRadius: 14, background: "linear-gradient(135deg,#8B5CF6,#06B6D4)", color: "#fff", border: "none", cursor: otpLoading || resendCooldown > 0 ? "not-allowed" : "pointer", fontSize: 12, fontWeight: 700, whiteSpace: "nowrap", opacity: otpLoading || resendCooldown > 0 ? .6 : 1, display: "flex", alignItems: "center", gap: 6 }}>
                        {otpLoading ? <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> : (otpSent ? `Resend ${resendCooldown > 0 ? `(${resendCooldown}s)` : ""}` : "Send OTP")}
                      </button>
                    )}
                  </div>
                </div>

                {otpSent && !otpVerified && (
                  <div className="animate-auth-card">
                    <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,.35)", letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 8 }}>Verification Code</label>
                    <div style={{ display: "flex", gap: 8 }}>
                      <input id="otp" required maxLength={6} placeholder="6-digit code" value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ""))}
                        style={{ flex: 1, padding: "14px 16px", borderRadius: 14, border: "1px solid rgba(255,255,255,.1)", background: "rgba(255,255,255,.05)", color: "#fff", fontSize: 14, outline: "none", letterSpacing: "0.4em", fontFamily: "monospace", boxSizing: "border-box" }}
                        onFocus={e => { e.target.style.borderColor = "rgba(139,92,246,.5)"; e.target.style.boxShadow = "0 0 0 3px rgba(139,92,246,.12)"; }}
                        onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,.1)"; e.target.style.boxShadow = "none"; }} />
                      <button type="button" disabled={otpLoading || otp.length !== 6} onClick={handleVerifyOTP}
                        style={{ padding: "0 20px", borderRadius: 14, background: "rgba(139,92,246,.2)", border: "1px solid rgba(139,92,246,.4)", color: "#A78BFA", cursor: otpLoading || otp.length !== 6 ? "not-allowed" : "pointer", fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", gap: 6, opacity: otp.length !== 6 ? .5 : 1 }}>
                        {otpLoading ? <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> : "Verify"}
                      </button>
                    </div>
                    <button type="button" onClick={() => { setOtpSent(false); setOtp(""); }} style={{ fontSize: 11, color: "#8B5CF6", background: "none", border: "none", cursor: "pointer", fontWeight: 700, marginTop: 8, padding: 0 }}>Change email?</button>
                  </div>
                )}

                {selectedRole === "hr" && (
                  <div className="animate-auth-card">
                    <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,.35)", letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 8 }}>Company Name</label>
                    <input id="companyName" placeholder="TechInnovate Solutions" required value={companyName} onChange={e => setCompanyName(e.target.value)}
                      style={{ width: "100%", padding: "14px 16px", borderRadius: 14, border: "1px solid rgba(255,255,255,.1)", background: "rgba(255,255,255,.05)", color: "#fff", fontSize: 14, outline: "none", boxSizing: "border-box" }}
                      onFocus={e => { e.target.style.borderColor = "rgba(139,92,246,.5)"; e.target.style.boxShadow = "0 0 0 3px rgba(139,92,246,.12)"; }}
                      onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,.1)"; e.target.style.boxShadow = "none"; }} />
                  </div>
                )}

                <div>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,.35)", letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 8 }}>Password</label>
                  <div style={{ position: "relative" }}>
                    <Lock size={16} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,.25)" }} />
                    <input id="password" type="password" required minLength={6} placeholder="••••••••" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)}
                      style={{ width: "100%", padding: "14px 16px 14px 44px", borderRadius: 14, border: "1px solid rgba(255,255,255,.1)", background: "rgba(255,255,255,.05)", color: "#fff", fontSize: 14, outline: "none", transition: "all .2s", boxSizing: "border-box" }}
                      onFocus={e => { e.target.style.borderColor = "rgba(139,92,246,.5)"; e.target.style.boxShadow = "0 0 0 3px rgba(139,92,246,.12)"; }}
                      onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,.1)"; e.target.style.boxShadow = "none"; }} />
                  </div>
                </div>

                <button type="submit" disabled={loading || !otpVerified} style={{ width: "100%", padding: "15px", borderRadius: 14, fontSize: 15, fontWeight: 700, cursor: loading || !otpVerified ? "not-allowed" : "pointer", background: !otpVerified ? "rgba(255,255,255,.08)" : "linear-gradient(135deg,#8B5CF6,#06B6D4)", color: !otpVerified ? "rgba(255,255,255,.3)" : "#fff", border: !otpVerified ? "1px solid rgba(255,255,255,.08)" : "none", boxShadow: !otpVerified ? "none" : "0 4px 24px rgba(139,92,246,.4)", opacity: loading ? .7 : 1, transition: "all .3s", marginTop: 8, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                  {loading && <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} />}
                  Create Account
                </button>

                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,.06)" }} />
                  <span style={{ fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,.2)", letterSpacing: ".14em", textTransform: "uppercase" }}>Or continue with</span>
                  <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,.06)" }} />
                </div>

                <button type="button" onClick={() => googleLoginHandler()} style={{ width: "100%", padding: "14px", borderRadius: 14, fontSize: 14, fontWeight: 600, cursor: "pointer", background: "rgba(255,255,255,.05)", color: "rgba(255,255,255,.75)", border: "1px solid rgba(255,255,255,.1)", transition: "all .2s", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}
                  onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,.08)"; e.currentTarget.style.borderColor = "rgba(255,255,255,.18)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,.05)"; e.currentTarget.style.borderColor = "rgba(255,255,255,.1)"; }}>
                  <svg width={18} height={18} viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                  </svg>
                  Continue with Google
                </button>
              </form>
            </>
          )}

          <p style={{ textAlign: "center", fontSize: 13, color: "rgba(255,255,255,.35)", marginTop: 24 }}>
            Already have an account?{" "}
            <Link to="/login" style={{ color: "#A78BFA", fontWeight: 700, textDecoration: "none" }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
  <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
};

export default Signup;
