import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Users,
  Zap,
  Shield,
  Briefcase,
  GraduationCap,
  Search,
  Github,
  Twitter,
  Linkedin,
  Mail,
  ChevronRight,
  Monitor,
  Layout,
  Compass,
  Sun,
  Moon,
  BarChart3,
  Bell,
  ArrowUpRight,
  Menu,
  X,
  Globe,
  Lock,
  PieChart,
  Target,
  MessageSquare,
  TrendingUp,
  FileText,
  UserCheck,
  Star,
  Quote
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Animation Components (Subtle) ──────────────────────────────────

const Reveal = ({ children, delay = 0, direction = "up", className = "" }) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const getTransform = () => {
    if (isVisible) return "translate(0, 0)";
    switch (direction) {
      case "up": return "translateY(20px)";
      case "down": return "translateY(-20px)";
      case "left": return "translateX(20px)";
      case "right": return "translateX(-20px)";
      default: return "translateY(20px)";
    }
  };

  return (
    <div
      ref={ref}
      className={cn("transition-all duration-[600ms] ease-out", className)}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: getTransform(),
        transitionDelay: `${delay} ms`,
      }}
    >
      {children}
    </div>
  );
};

// ─── Main Index Component ──────────────────────────────────────────

export default function Index() {
  const navigate = useNavigate();
  const [isDark, setIsDark] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowPopup(true);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 80;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
      setIsMenuOpen(false);
    }
  };

  const sections = {
    features: "features",
    howItWorks: "how-it-works",
    reviews: "testimonials"
  };

  return (
    <div
      className={cn(
        "min-h-screen transition-all duration-500 font-['Plus_Jakarta_Sans',sans-serif]",
        isDark ? "bg-[#080812] text-[#f1f5f9]" : "text-[#0f172a]"
      )}
      style={!isDark ? {
        background: "linear-gradient(180deg, #f8f9ff 0%, #f3f4ff 50%, #ffffff 100%)"
      } : {}}
    >
      <style>{`
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        
        body {
  font - family: 'Plus Jakarta Sans', sans - serif;
  overflow - x: hidden;
}

        .gradient - brand { background: linear - gradient(135deg, #6366F1, #A855F7); }
        .gradient - text {
  background: linear - gradient(135deg, #6366F1, #A855F7, #EC4899);
  -webkit - background - clip: text;
  -webkit - text - fill - color: transparent;
}

        .glass - card {
  backdrop - filter: blur(20px);
  -webkit - backdrop - filter: blur(20px);
}

@keyframes floatY {
  0 % { transform: translateY(0px); }
  50 % { transform: translateY(-10px); }
  100 % { transform: translateY(0px); }
}

        .animate - float {
  animation: floatY 6s ease -in -out infinite;
}

        /* Custom Scrollbar */
        :: -webkit - scrollbar { width: 8px; }
        :: -webkit - scrollbar - track { background: transparent; }
        :: -webkit - scrollbar - thumb {
  background: #6366F1;
  border - radius: 10px;
  border: 2px solid ${isDark ? '#080812' : '#f8f9ff'};
}
`}</style>

      {/* ─── Light Mode Floating Orbs ─── */}
      {!isDark && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <div
            className="absolute rounded-full filter blur-[80px]"
            style={{
              width: "500px", height: "500px", top: "-10%", left: "-10%",
              background: "#6366F1", opacity: 0.15
            }}
          />
          <div
            className="absolute rounded-full filter blur-[80px]"
            style={{
              width: "400px", height: "400px", bottom: "-10%", right: "-10%",
              background: "#A855F7", opacity: 0.12
            }}
          />
        </div>
      )}

      {/* ─── 1 NAVBAR ─── */}
      <nav className={cn(
        "fixed top-0 left-0 right-0 z-[100] transition-all duration-300 h-20 flex items-center px-6",
        scrolled
          ? isDark ? "bg-[#080812]/70 backdrop-blur-xl border-b border-white/5" : "bg-white/70 backdrop-blur-xl border-b border-black/5 shadow-sm"
          : "bg-transparent"
      )}>
        <div className="container mx-auto flex items-center justify-between">
          {/* Logo Block */}
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => navigate("/")}>
            <div className="w-10 h-10 rounded-[12px] gradient-brand flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-300">
              <Compass size={22} color="white" />
            </div>
            <span className="text-[20px] font-[700] tracking-[-0.5px]">Career Compass AI</span>
          </div>

          {/* Center Links */}
          <div className="hidden lg:flex items-center gap-10 text-[14px] font-semibold opacity-70">
            <button onClick={() => scrollToSection(sections.features)} className="hover:opacity-100 transition-opacity">Features</button>
            <button onClick={() => scrollToSection(sections.howItWorks)} className="hover:opacity-100 transition-opacity">How it Works</button>
            <button onClick={() => scrollToSection(sections.reviews)} className="hover:opacity-100 transition-opacity">Reviews</button>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsDark(!isDark)}
              className={cn(
                "w-10 h-10 rounded-full glass-card border flex items-center justify-center transition-all hover:scale-110",
                isDark ? "bg-white/5 border-white/10 text-amber-400" : "bg-black/5 border-black/10 text-slate-600"
              )}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              onClick={() => navigate("/login")}
              className="hidden sm:block text-[14px] font-bold opacity-70 hover:opacity-100 transition-opacity px-4"
            >
              Sign In
            </button>
            <button
              onClick={() => navigate("/signup")}
              className="px-6 py-2.5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[14px] font-bold shadow-lg hover:shadow-indigo-500/20 hover:shadow-lg active:scale-95 transition-all"
            >
              Get Started
            </button>
            <button className="lg:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Nav */}
      {isMenuOpen && (
        <div className={cn(
          "fixed inset-0 z-50 flex flex-col pt-32 px-10 gap-10 animate-in fade-in slide-in-from-top-5 duration-500 lg:hidden",
          isDark ? "bg-[#080812]" : "bg-[#f8f9ff]"
        )}>
          <button onClick={() => scrollToSection(sections.features)} className="text-2xl font-bold text-left">Features</button>
          <button onClick={() => scrollToSection(sections.howItWorks)} className="text-2xl font-bold text-left">How it Works</button>
          <button onClick={() => scrollToSection(sections.reviews)} className="text-2xl font-bold text-left">Reviews</button>
          <hr className="opacity-10" />
          <button onClick={() => navigate("/login")} className="text-2xl font-bold text-left">Sign In</button>
          <button onClick={() => navigate("/signup")} className="px-8 py-4 rounded-full bg-indigo-600 text-white font-bold text-lg">Get Started</button>
        </div>
      )}

      <main>
        {/* ─── 2 HERO SECTION ─── */}
        <section className="min-height-[90vh] flex flex-col items-center justify-center pt-48 pb-32 px-6 text-center">
          <Reveal>
            <h1 className="text-[48px] sm:text-[64px] lg:text-[80px] font-[800] tracking-[-3px] leading-[1.1] mb-8">
              Navigate Your Career <br className="hidden sm:block" /> with Intelligence <br />
              Powered by <span className="bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent font-semibold">AI</span>
            </h1>
          </Reveal>
          <Reveal delay={100}>
            <p className={cn(
              "text-[18px] sm:text-[20px] max-w-[640px] mx-auto mb-12 font-medium leading-relaxed transition-colors",
              isDark ? "text-slate-400" : "text-slate-600"
            )}>
              Career Compass AI connects students, job seekers, and recruiters on one intelligent platform designed to discover opportunities faster and smarter.
            </p>
          </Reveal>
          <Reveal delay={200}>
            <div className="flex flex-col sm:flex-row items-center gap-6 justify-center mb-16">
              <button
                onClick={() => navigate("/signup")}
                className="w-full sm:w-auto px-10 py-4 rounded-full bg-indigo-600 text-white font-[700] text-[15px] shadow-xl shadow-indigo-500/25 hover:-translate-y-1 hover:shadow-indigo-500/40 transition-all"
              >
                Get Started Free
              </button>
              <button
                onClick={() => scrollToSection(sections.features)}
                className={cn(
                  "w-full sm:w-auto px-10 py-4 rounded-full font-[700] text-[15px] border transition-all hover:bg-black/5 dark:hover:bg-white/5",
                  isDark ? "border-white/10" : "border-black/10"
                )}
              >
                See How It Works
              </button>
            </div>
          </Reveal>

          <Reveal delay={300}>
            <div className="flex flex-wrap justify-center gap-x-12 gap-y-6 opacity-50 font-medium text-sm">
              <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> <span className="font-bold">50,000+</span> professionals</div>
              <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-purple-500" /> <span className="font-bold">12,000+</span> job matches</div>
              <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> <span className="font-bold">94%</span> matching accuracy</div>
            </div>
          </Reveal>
        </section>

        {/* ─── 3 TRUST BAR ─── */}
        <section className="px-6 mb-32">
          <Reveal>
            <div className={cn(
              "max-w-5xl mx-auto py-8 px-10 rounded-[20px] glass-card border text-center font-bold tracking-tight text-[14px] opacity-60 uppercase",
              isDark ? "bg-white/[0.03] border-white/5" : "bg-white border-black/5"
            )}>
              Trusted by students, professionals and recruiters across the world
            </div>
          </Reveal>
        </section>

        {/* ─── 4 PROBLEM SECTION ─── */}
        <section className="container mx-auto px-6 py-20 mb-32">
          <Reveal className="text-center mb-20">
            <span className="text-indigo-600 font-bold tracking-[2px] uppercase text-[12px]">The Challenges</span>
            <h2 className="text-[36px] sm:text-[48px] font-[800] tracking-tight mt-4">Traditional hiring is broken.</h2>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "Students feel lost",
                desc: "Graduates struggle to bridge the gap between education and the dynamic requirements of the job market.",
                icon: GraduationCap,
                accent: "bg-indigo-500/10 text-indigo-500"
              },
              {
                title: "Blind applications",
                desc: "Job seekers waste hundreds of hours applying to roles that don't match their skills or career trajectory.",
                icon: Search,
                accent: "bg-purple-500/10 text-purple-500"
              },
              {
                title: "Recruiting waste",
                desc: "HR managers spend 70% of their time screening irrelevant resumes instead of connecting with talent.",
                icon: Briefcase,
                accent: "bg-emerald-500/10 text-emerald-500"
              }
            ].map((card, i) => (
              <Reveal key={i} delay={i * 100}>
                <div className={cn(
                  "p-10 rounded-[24px] glass-card border transition-all duration-300 hover:bg-black/5 dark:hover:bg-white/5",
                  isDark ? "bg-white/[0.03] border-white/5" : "bg-white border-black/5 shadow-sm"
                )}>
                  <div className={cn("w-14 h-14 rounded-[16px] flex items-center justify-center mb-8", card.accent)}>
                    <card.icon size={28} />
                  </div>
                  <h3 className="text-[22px] font-bold mb-4">{card.title}</h3>
                  <p className="opacity-50 text-[15px] leading-relaxed font-medium">{card.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ─── 5 SOLUTION SECTION ─── */}
        <section id="features" className="py-32 px-6">
          <div className="container mx-auto">
            <div className="grid lg:grid-cols-2 gap-20 items-center">
              <Reveal>
                <span className="text-indigo-600 font-bold tracking-[2px] uppercase text-[12px]">The Intelligent Edge</span>
                <h2 className="text-[40px] sm:text-[52px] font-[800] tracking-tight mt-4 mb-8">One Platform That Connects Talent and Opportunity</h2>
                <p className="text-[18px] opacity-60 font-medium leading-relaxed mb-12">
                  We've built a neural layer for career growth. Whether you are hiring or learning, our AI works behind the scenes to find the perfect fit.
                </p>

                <div className="space-y-4">
                  {[
                    { title: "AI Matching", desc: "98% accuracy in skill-to-job compatibility analysis.", icon: Zap },
                    { title: "Smart Career Insights", desc: "Real-time market trends and skill gap optimizations.", icon: TrendingUp },
                    { title: "Recruiter Intelligence", desc: "Automated screening that identifies top 1% talent instantly.", icon: UserCheck }
                  ].map((item, i) => (
                    <div key={i} className="flex gap-4 p-4 rounded-[16px] transition-colors hover:bg-indigo-500/5">
                      <div className="w-12 h-12 rounded-full bg-indigo-500/10 text-indigo-500 flex items-center justify-center flex-shrink-0">
                        <item.icon size={20} />
                      </div>
                      <div>
                        <h4 className="font-bold mb-1">{item.title}</h4>
                        <p className="text-sm opacity-50 font-medium">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Reveal>

              <Reveal delay={200} direction="right">
                <div className={cn(
                  "aspect-square rounded-[40px] glass-card border overflow-hidden p-8 flex flex-col justify-center animate-float shadow-[0_20px_60px_rgba(99,102,241,0.25)]",
                  isDark ? "bg-white/[0.02] border-white/5" : "bg-indigo-500/5 border-black/5"
                )}>
                  <div className="space-y-6">
                    <div className="p-6 rounded-[24px] bg-white dark:bg-[#0f1021] shadow-2xl border border-indigo-500/20 transform rotate-[-2deg]">
                      <div className="flex gap-4 items-center mb-4">
                        <div className="w-10 h-10 rounded-full bg-indigo-500/20" />
                        <div className="h-4 w-32 bg-indigo-500/10 rounded" />
                      </div>
                      <div className="h-2 w-full bg-indigo-500/5 rounded mb-2" />
                      <div className="h-2 w-2/3 bg-indigo-500/5 rounded" />
                    </div>
                    <div className="p-6 rounded-[24px] bg-indigo-600 shadow-2xl transform rotate-[2deg] translate-x-8">
                      <div className="flex justify-between items-center text-white mb-6">
                        <div className="flex gap-3 items-center">
                          <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center"><Check size={16} /></div>
                          <span className="font-bold">Match Score Found</span>
                        </div>
                        <span className="text-2xl font-black">94%</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
                        <div className="h-full w-[94%] bg-white rounded-full" />
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ─── 6 ROLE SECTION ─── */}
        <section id="roles" className="py-32 px-6">
          <div className="container mx-auto">
            <Reveal className="text-center mb-20">
              <span className="text-purple-600 font-bold tracking-[2px] uppercase text-[12px]">Tailored Experiences</span>
              <h2 className="text-[36px] sm:text-[48px] font-[800] tracking-tight mt-4">Built for Every Role</h2>
            </Reveal>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {[
                {
                  id: "student",
                  title: "Student",
                  icon: GraduationCap,
                  color: "#6366F1",
                  desc: "Bridge the gap between education and your dream career with specialized AI tools.",
                  bullets: ["AI Resume Builder", "Skill Analysis", "Career Guidance", "Portfolio Showcase"]
                },
                {
                  id: "jobseeker",
                  title: "Job Seeker",
                  icon: Search,
                  color: "#3B82F6",
                  desc: "Escape the black hole of job applications. Find the roles that actually fit your profile.",
                  bullets: ["AI Job Matching", "Application Tracker", "Salary Insights", "Interview Training"]
                },
                {
                  id: "hr",
                  title: "HR / Recruiter",
                  icon: Briefcase,
                  color: "#14B8A6",
                  desc: "Transform your hiring pipeline from manual to meaningful. Discover the top talent instantly.",
                  bullets: ["Candidate Matching", "Bulk Job Posting", "Resume Analytics", "Team Collaboration"]
                }
              ].map((role, i) => (
                <Reveal key={role.id} delay={i * 100}>
                  <div
                    onClick={() => setSelectedRole(role.id)}
                    className={cn(
                      "group relative p-10 rounded-[32px] glass-card border cursor-pointer transition-all duration-300 h-full flex flex-col hover:scale-[1.02] hover:-translate-y-1",
                      isDark ? "bg-white/[0.03] border-white/5" : "bg-white border-black/5 shadow-sm",
                      selectedRole === role.id && "scale-[1.02] shadow-2xl -translate-y-2",
                      selectedRole === role.id && isDark ? "border-indigo-500/50 bg-[#12132a]" : selectedRole === role.id ? "border-indigo-500/20 bg-indigo-50/30" : ""
                    )}
                  >
                    <div
                      className="w-14 h-14 rounded-[16px] flex items-center justify-center mb-8 shadow-sm transition-transform group-hover:scale-110"
                      style={{ background: `${role.color} 15`, color: role.color }}
                    >
                      <role.icon size={26} />
                    </div>

                    <h3 className="text-2xl font-extrabold mb-4">{role.title}</h3>
                    <p className="text-[15px] opacity-50 mb-10 leading-relaxed font-medium flex-grow">{role.desc}</p>

                    <div className="space-y-4 mb-10 pb-10 border-b border-black/[0.03] dark:border-white/[0.03]">
                      {role.bullets.map((bullet, idx) => (
                        <div key={idx} className="flex items-center gap-3 text-sm font-bold opacity-70">
                          <Check size={16} style={{ color: role.color }} />
                          <span>{bullet}</span>
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={(e) => { e.stopPropagation(); navigate(`/ signup ? role = ${role.id} `); }}
                      className={cn(
                        "w-full py-4 rounded-full font-bold text-[14px] flex items-center justify-center gap-2 transition-all",
                        selectedRole === role.id
                          ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xl"
                          : "bg-black/5 dark:bg-white/5 opacity-50 hover:opacity-100"
                      )}
                    >
                      Continue as {role.title} <ArrowRight size={16} />
                    </button>

                    {selectedRole === role.id && (
                      <div className="absolute inset-0 rounded-[32px] ring-2 ring-indigo-500/20 pointer-events-none" />
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ─── 7 HOW IT WORKS ─── */}
        <section id="how-it-works" className="py-32 px-6">
          <div className="container mx-auto">
            <Reveal className="text-center mb-24">
              <span className="text-emerald-600 font-bold tracking-[2px] uppercase text-[12px]">The Workflow</span>
              <h2 className="text-[36px] sm:text-[48px] font-[800] tracking-tight mt-4">Simple. Fast. Intelligent.</h2>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 relative">
              {/* Connector Line (Desktop) */}
              <div className="hidden lg:block absolute top-[60px] left-[15%] right-[15%] h-px bg-gradient-to-r from-transparent via-black/10 dark:via-white/10 to-transparent" />

              {[
                { step: "01", title: "Create profile", icon: UserCheck, desc: "Sign up and build your identity with one click." },
                { step: "02", title: "AI Skill Analysis", icon: Zap, desc: "Our engine maps your skills to the modern market." },
                { step: "03", title: "Discover", icon: Search, desc: "Navigate the smartest job matches in real-time." },
                { step: "04", title: "Connect", icon: ArrowRight, desc: "Directly engage with top talent or companies." },
              ].map((item, i) => (
                <Reveal key={i} delay={i * 100} className="relative text-center">
                  <div className={cn(
                    "w-32 h-32 rounded-[24px] glass-card border mx-auto flex items-center justify-center mb-10 transition-transform hover:scale-105",
                    isDark ? "bg-white/[0.03] border-white/10" : "bg-white border-black/5 shadow-xl shadow-black/5"
                  )}>
                    <item.icon size={36} className="text-emerald-500" />
                    <div className="absolute -top-4 -right-4 w-10 h-10 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[10px] font-black flex items-center justify-center border-4 border-[#f8f9ff] dark:border-[#080812]">
                      {item.step}
                    </div>
                  </div>
                  <h4 className="text-[18px] font-extrabold mb-3 tracking-tight">{item.title}</h4>
                  <p className="text-[14px] opacity-40 font-medium leading-relaxed max-w-[200px] mx-auto">{item.desc}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ─── 8 TESTIMONIALS ─── */}
        <section id="testimonials" className="py-32 px-6">
          <div className="container mx-auto">
            <Reveal className="text-center mb-20">
              <span className="text-pink-600 font-bold tracking-[2px] uppercase text-[12px]">Social Proof</span>
              <h2 className="text-[36px] sm:text-[48px] font-[800] tracking-tight mt-4">Loved by our growing community</h2>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {[
                {
                  text: "Career Compass AI helped me discover roles that actually matched my skills. I got my first interview within a week.",
                  author: "Rahul Sharma",
                  role: "Software Engineer",
                  stars: 5
                },
                {
                  text: "The AI matching saved us hours of screening. We found qualified candidates instantly without the typical noise.",
                  author: "Priya Menon",
                  role: "HR Manager",
                  stars: 5
                },
                {
                  text: "As a student, I finally have a roadmap. This platform told me exactly what I needed to learn to get hired.",
                  author: "Arjun Das",
                  role: "Data Science Student",
                  stars: 5
                }
              ].map((item, i) => (
                <Reveal key={i} delay={i * 100}>
                  <div className={cn(
                    "p-10 rounded-[24px] glass-card border flex flex-col h-full transition-all duration-300",
                    isDark ? "bg-white/[0.03] border-white/5" : "bg-white border-black/5 shadow-lg"
                  )}>
                    <div className="flex gap-1 mb-8 text-amber-500">
                      {[...Array(item.stars)].map((_, i) => <Star key={i} size={14} fill="currentColor" />)}
                    </div>
                    <p className="text-[16px] italic opacity-70 leading-relaxed mb-10 flex-grow relative">
                      <Quote className="absolute -top-4 -left-6 opacity-5" size={48} />
                      "{item.text}"
                    </p>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center font-black text-indigo-500">
                        {item.author[0]}
                      </div>
                      <div>
                        <h5 className="font-bold text-[15px]">{item.author}</h5>
                        <p className="text-[12px] opacity-40 font-bold uppercase tracking-widest">{item.role}</p>
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

      </main>

      {/* ─── Popup CTA Modal ─── */}
      {showPopup && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowPopup(false)} />
          <div className={cn(
            "relative w-full max-w-[420px] p-8 rounded-[24px] glass-card border shadow-2xl animate-in zoom-in-95 duration-300",
            isDark ? "bg-[#11122a] border-white/10" : "bg-white border-black/10"
          )}>
            <button
              onClick={() => setShowPopup(false)}
              className="absolute top-4 right-4 opacity-40 hover:opacity-100 transition-opacity"
            >
              <X size={20} />
            </button>

            <div className="w-12 h-12 rounded-[12px] gradient-brand flex items-center justify-center mb-6">
              <Compass size={24} color="white" />
            </div>

            <h3 className="text-2xl font-extrabold mb-3">Start Your Career Journey</h3>
            <p className="opacity-60 text-sm leading-relaxed mb-8">
              Join thousands of students, job seekers, and recruiters already using Career Compass AI.
            </p>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => navigate("/signup")}
                className="w-full py-4 rounded-full bg-indigo-600 text-white font-bold text-sm shadow-xl shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5 transition-all"
              >
                Get Started <ArrowRight size={16} className="inline ml-1" />
              </button>
              <button
                onClick={() => setShowPopup(false)}
                className="w-full py-4 rounded-full font-bold text-sm opacity-50 hover:opacity-100 transition-opacity"
              >
                Maybe Later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── 10 FOOTER ─── */}
      <footer className={cn(
        "relative z-10 py-24 px-6 border-t font-medium transition-all",
        isDark ? "bg-[#080812] border-white/5" : "bg-white border-black/5"
      )}>
        <div className="container mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-16 mb-24">
            <div className="col-span-2">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 rounded-[12px] gradient-brand flex items-center justify-center">
                  <Compass size={22} color="white" />
                </div>
                <span className="text-xl font-bold tracking-[-1px]">Career Compass AI</span>
              </div>
              <p className="max-w-sm opacity-40 leading-relaxed text-sm mb-10 font-medium italic">
                Defining the future of career intelligence. Connecting passion with precision through next-gen neural matching.
              </p>
              <div className="flex gap-4">
                {[Twitter, Github, Linkedin, Mail].map((Icon, i) => (
                  <a key={i} href="#" className={cn(
                    "w-10 h-10 rounded-xl glass-card border flex items-center justify-center transition-all",
                    isDark ? "bg-white/5 border-white/5 hover:bg-white/10" : "bg-black/5 border-black/5 hover:bg-black/10"
                  )}>
                    <Icon size={18} />
                  </a>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <h4 className="text-[11px] font-black uppercase tracking-[3px] opacity-30">Platform</h4>
              <ul className="space-y-4 text-sm font-bold opacity-60">
                <li><button onClick={() => scrollToSection(sections.features)} className="hover:text-indigo-600 transition-colors">Features</button></li>
                <li><button onClick={() => scrollToSection(sections.howItWorks)} className="hover:text-indigo-600 transition-colors">How it Works</button></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Student UI</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Recruiter UI</a></li>
              </ul>
            </div>

            <div className="flex flex-col gap-6">
              <h4 className="text-[11px] font-black uppercase tracking-[3px] opacity-30">Company</h4>
              <ul className="space-y-4 text-sm font-bold opacity-60">
                <li><a href="#" className="hover:text-indigo-600 transition-colors">About</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Blog</a></li>
                <li><button onClick={() => scrollToSection(sections.reviews)} className="hover:text-indigo-600 transition-colors">Testimonials</button></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Careers</a></li>
              </ul>
            </div>

            <div className="flex flex-col gap-6">
              <h4 className="text-[11px] font-black uppercase tracking-[3px] opacity-30">Legal</h4>
              <ul className="space-y-4 text-sm font-bold opacity-60">
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Privacy</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Terms</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Security</a></li>
              </ul>
            </div>
          </div>

          <div className={cn(
            "pt-12 flex flex-col lg:flex-row items-center justify-between gap-6 border-t",
            isDark ? "border-white/5" : "border-black/5"
          )}>
            <p className="text-[11px] font-bold opacity-30 uppercase tracking-[2px]">© 2026 CloudPyIT. All Rights Reserved.</p>
            <div className="flex items-center gap-8 text-[11px] font-black uppercase tracking-[2px] opacity-20 group">
              <span className="italic flex items-center gap-2">Built for the Global Workforce <Globe size={12} /></span>
              <span className="italic flex items-center gap-2">Enterprise Shield <Shield size={12} /></span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
