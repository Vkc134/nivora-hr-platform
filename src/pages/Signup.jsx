import { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useUser } from "@/contexts/UserContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, ArrowRight, Compass, Mail, Lock, User, CheckCircle2, Sun, Moon } from "lucide-react";
import { useGoogleLogin } from "@react-oauth/google";
import { cn } from "@/lib/utils";

const roles = [
  {
    id: "student",
    title: "Student",
    desc: "Internships & entry-level",
    color: "#6366F1"
  },
  {
    id: "jobseeker",
    title: "Job Seeker",
    desc: "Experienced professional",
    color: "#A855F7"
  },
  {
    id: "hr",
    title: "HR / Recruiter",
    desc: "Hiring top talent",
    color: "#14B8A6"
  }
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

  const navigate = useNavigate();
  const { signup, googleLogin } = useUser();
  const { toast } = useToast();

  const handleRoleSelect = (roleId) => {
    setSelectedRole(roleId);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRole) {
      toast({ title: "Please select a role", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      await signup(email, password, fullName, selectedRole);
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
    <div className={cn(
      "min-h-screen flex flex-col lg:flex-row font-['Plus_Jakarta_Sans',sans-serif]",
      isDark ? "bg-[#080812] text-[#f1f5f9]" : "bg-[#f8f9ff] text-[#0f172a]"
    )}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        
        .gradient-brand { background: linear-gradient(135deg, #6366F1, #A855F7); }
        .glass-card {
           backdrop-filter: blur(20px);
           -webkit-backdrop-filter: blur(20px);
        }
        
        @keyframes slideUpFade {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-auth-card {
          animation: slideUpFade 0.4s ease-out forwards;
        }
      `}</style>

      {/* LEFT BRAND SECTION */}
      <div className="hidden lg:flex flex-col w-[45%] relative overflow-hidden p-16 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border-r border-white/5">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div
            className="absolute rounded-full filter blur-[120px] opacity-20 animate-pulse"
            style={{ width: "500px", height: "500px", top: "20%", left: "10%", background: "#6366F1" }}
          />
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-24 cursor-pointer" onClick={() => navigate("/")}>
            <div className="w-10 h-10 rounded-[12px] gradient-brand flex items-center justify-center shadow-lg">
              <Compass size={22} color="white" />
            </div>
            <span className="text-xl font-bold tracking-tight">Career Compass AI</span>
          </div>

          <div className="max-w-md">
            <h1 className="text-5xl font-extrabold tracking-tight leading-[1.1] mb-8">
              Start your career journey with intelligence.
            </h1>
            <p className="text-lg opacity-60 font-medium leading-relaxed mb-12">
              Career Compass AI connects students, professionals, and recruiters using intelligent matching.
            </p>

            <ul className="space-y-4">
              {[
                "AI powered job discovery",
                "Smart candidate matching",
                "Career insights and growth"
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-sm font-bold opacity-70">
                  <CheckCircle2 size={18} className="text-indigo-500" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-auto relative z-10 flex items-center gap-2 opacity-30 text-[10px] uppercase font-black tracking-[2px]">
          Neural Matching Engine v2.0
        </div>
      </div>

      {/* RIGHT FORM SECTION */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12 relative overflow-y-auto">
        {/* Mobile Brand Header */}
        <div className="lg:hidden flex flex-col items-center mb-12 text-center">
          <div className="w-12 h-12 rounded-[14px] gradient-brand flex items-center justify-center shadow-lg mb-4">
            <Compass size={24} color="white" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Career Compass AI</h1>
          <p className="text-sm opacity-50">Intelligence for your career.</p>
        </div>

        <div className="absolute top-8 right-8 hidden sm:block">
          <button
            onClick={() => setIsDark(!isDark)}
            className={cn(
              "w-10 h-10 rounded-full glass-card border flex items-center justify-center transition-all hover:scale-110",
              isDark ? "bg-white/5 border-white/10 text-amber-400" : "bg-black/5 border-black/10 text-slate-600 shadow-sm"
            )}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        <div className={cn(
          "w-full max-w-lg p-8 rounded-2xl border shadow-lg animate-auth-card",
          isDark ? "bg-white/5 backdrop-blur-xl border-white/10" : "bg-white border-gray-200 shadow-xl"
        )}>
          {!showForm ? (
            <>
              <div className="mb-8 text-center sm:text-left">
                <h2 className="text-3xl font-extrabold tracking-tight mb-2">Create your account</h2>
                <p className="opacity-50 text-sm font-medium">Start navigating your career with AI.</p>
              </div>

              <div className="space-y-4 mb-8">
                <p className="text-xs uppercase font-black tracking-widest opacity-30 mb-2">Select your role</p>
                {roles.map((role) => (
                  <div
                    key={role.id}
                    onClick={() => handleRoleSelect(role.id)}
                    className={cn(
                      "group p-5 rounded-xl border cursor-pointer transition-all duration-300 flex items-center gap-5",
                      isDark ? "bg-white/[0.03] border-white/10 hover:border-indigo-500/50" : "bg-gray-50 border-gray-200 hover:border-indigo-500"
                    )}
                  >
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0 transition-transform group-hover:scale-110"
                      style={{ background: `${role.color}15`, color: role.color }}
                    >
                      <ArrowRight size={24} />
                    </div>
                    <div className="flex-1 text-left">
                      <h4 className="font-bold text-base tracking-tight">{role.title}</h4>
                      <p className="text-[11px] opacity-40 font-medium uppercase tracking-wider">{role.desc}</p>
                    </div>
                    <ArrowRight size={20} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all text-indigo-500" />
                  </div>
                ))}
              </div>

              <div className="text-center">
                <p className="text-sm opacity-60 font-medium">
                  Already have an account?{" "}
                  <Link to="/login" className="text-indigo-500 hover:underline font-bold">
                    Sign in
                  </Link>
                </p>
              </div>
            </>
          ) : (
            <>
              <button
                onClick={() => setShowForm(false)}
                className="mb-8 flex items-center gap-2 text-xs font-bold opacity-40 hover:opacity-100 transition-opacity uppercase tracking-widest font-sans"
              >
                <ArrowLeft size={14} /> Back to roles
              </button>

              <div className="mb-8">
                <h2 className="text-3xl font-extrabold tracking-tight mb-1">Create account</h2>
                <p className="opacity-50 text-sm font-medium">Join as {selectedRole?.charAt(0).toUpperCase() + selectedRole?.slice(1)}</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName" className="text-xs font-black uppercase tracking-widest opacity-40 ml-1">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30" size={18} />
                    <input
                      id="fullName"
                      placeholder="Alex Chen"
                      required
                      className={cn(
                        "w-full rounded-xl border px-4 py-3.5 pl-12 outline-none transition-all focus:ring-2 focus:ring-indigo-500 text-sm",
                        isDark ? "bg-white/5 border-white/10 text-white placeholder:text-white/20" : "bg-white border-gray-300 text-gray-800 placeholder:text-gray-400"
                      )}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-xs font-black uppercase tracking-widest opacity-40 ml-1">Email address</Label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30" size={18} />
                    <input
                      id="email"
                      type="email"
                      required
                      placeholder="alex@careercompass.ai"
                      className={cn(
                        "w-full rounded-xl border px-4 py-3.5 pl-12 outline-none transition-all focus:ring-2 focus:ring-indigo-500 text-sm",
                        isDark ? "bg-white/5 border-white/10 text-white placeholder:text-white/20" : "bg-white border-gray-300 text-gray-800 placeholder:text-gray-400"
                      )}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" title="Password" className="text-xs font-black uppercase tracking-widest opacity-40 ml-1">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30" size={18} />
                    <input
                      id="password"
                      type="password"
                      required
                      minLength={6}
                      placeholder="••••••••"
                      className={cn(
                        "w-full rounded-xl border px-4 py-3.5 pl-12 outline-none transition-all focus:ring-2 focus:ring-indigo-500 text-sm",
                        isDark ? "bg-white/5 border-white/10 text-white placeholder:text-white/20" : "bg-white border-gray-300 text-gray-800 placeholder:text-gray-400"
                      )}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-bold text-sm shadow-xl shadow-indigo-500/20 hover:scale-[1.02] hover:shadow-indigo-500/30 active:scale-95 transition-all flex items-center justify-center gap-2 mt-4"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Create Account
                </button>

                <div className="relative flex items-center gap-4 py-4">
                  <div className="h-px flex-1 bg-black/[0.05] dark:bg-white/[0.05]" />
                  <span className="text-[9px] uppercase font-black tracking-[2px] opacity-20">OR CONTINUE WITH</span>
                  <div className="h-px flex-1 bg-black/[0.05] dark:bg-white/[0.05]" />
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => googleLoginHandler()}
                  className={cn(
                    "w-full py-6 rounded-xl border flex items-center justify-center gap-3 font-bold text-xs hover:scale-[1.01] active:scale-95 transition-all text-left",
                    isDark ? "bg-white/5 border-white/10 hover:bg-white/10" : "bg-white border-gray-300 hover:bg-gray-50 mb-2"
                  )}
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                  </svg>
                  Google
                </Button>
              </form>
            </>
          )}
        </div>

        <p className="mt-8 text-[10px] uppercase font-black tracking-[2px] opacity-20 text-center">
          Join thousands of professionals using Career Compass AI.
        </p>
      </div>
    </div>
  );
};

export default Signup;
