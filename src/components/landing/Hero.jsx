import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, ChevronDown, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";

const stats = [
  { value: "50K+", label: "Active Users" },
  { value: "10K+", label: "Job Listings" },
  { value: "95%", label: "Match Accuracy" },
  { value: "500+", label: "Partner Companies" },
];

const highlights = [
  "AI-Powered Match Score",
  "Resume Parsing in Seconds",
  "Real-Time Notifications",
];

export function Hero() {
  const navigate = useNavigate();

  const scrollToNext = () => {
    document.querySelector("#features")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative min-h-[90vh] flex flex-col items-center justify-center overflow-hidden bg-background pt-20">
      {/* ── Minimal Background ────────────────────────────────── */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-100px] left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-primary/[0.05] rounded-[100%] blur-[120px]" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      <div className="container relative z-10 px-4 sm:px-6 py-20 flex flex-col items-center text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary/50 text-secondary-foreground border border-border/50 mb-8 backdrop-blur-md">
          <Zap className="w-3.5 h-3.5 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-[2px]">Next-Gen Intelligence</span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tighter mb-8 max-w-5xl leading-[0.9] text-foreground">
          AI-Powered Career Platform for <span className="text-primary italic">Students,</span> Job Seekers and Recruiters
        </h1>

        {/* Subheadline */}
        <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mb-12 leading-relaxed">
          The professional ecosystem for intelligent job matching, automated resume insights, and seamless recruitment workflows.
        </p>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-5 mb-16">
          <Button
            size="xl"
            className="w-full sm:w-auto px-10 rounded-2xl font-black uppercase tracking-widest bg-gradient-ai shadow-2xl shadow-blue-500/20 hover:-translate-y-1 transition-all"
            onClick={() => navigate("/signup")}
          >
            Get Started Free
            <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="xl"
            className="w-full sm:w-auto px-10 rounded-2xl font-black uppercase tracking-widest border-border/50 bg-background/50 backdrop-blur-md hover:bg-secondary/50 transition-all hover:-translate-y-1"
            onClick={() => navigate("/login")}
          >
            Explore Jobs
          </Button>
        </div>
      </div>

      {/* Scroll cue */}
      <button
        onClick={scrollToNext}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground/30 hover:text-primary transition-colors group"
        aria-label="Scroll to features"
      >
        <span className="text-[9px] font-black uppercase tracking-[4px] opacity-0 group-hover:opacity-100 transition-opacity">Discover</span>
        <ChevronDown className="w-6 h-6 animate-bounce" />
      </button>
    </section>
  );
}
