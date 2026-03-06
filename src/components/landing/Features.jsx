import {
  Brain, Target, Bell, GraduationCap,
  Users, BarChart3, Zap, Shield, ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: Brain,
    title: "AI Job Matching",
    description: "Our neural matching engine analyzes your unique profile to surface perfect opportunities with explainable match scores.",
    color: "text-blue-600",
    bgColor: "bg-blue-600/5",
  },
  {
    icon: Shield,
    title: "Verified Recruiters",
    description: "Every organization on our platform is thoroughly vetted to ensure you only deal with legitimate, high-quality opportunities.",
    color: "text-emerald-600",
    bgColor: "bg-emerald-600/5",
  },
  {
    icon: BarChart3,
    title: "Application Tracking",
    description: "Monitor your entire job search pipeline in real-time. From initial screening to final offer, never lose track of a lead.",
    color: "text-indigo-600",
    bgColor: "bg-indigo-600/5",
  },
];

export function Features() {
  return (
    <section id="features" className="py-24 sm:py-32 bg-background relative">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Section header */}
        <div className="text-center max-w-2xl mx-auto mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/5 border border-primary/10 mb-5 text-[10px] font-black text-primary uppercase tracking-[2px]">
            Platform Core
          </div>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight mb-4">
            Everything You Need to <span className="text-primary italic">Succeed</span>
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            A minimalist workspace designed for clarity, speed, and intelligent career growth.
          </p>
        </div>

        {/* Features grid */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {features.map((feature, index) => (
            <div
              key={index}
              className={cn(
                "group relative p-8 rounded-3xl bg-card border border-border/50",
                "hover:border-primary/20 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 hover:-translate-y-2"
              )}
            >
              <div className={cn(
                "w-14 h-14 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500",
                feature.bgColor
              )}>
                <feature.icon className={cn("w-7 h-7", feature.color)} />
              </div>

              <h3 className="text-xl font-bold mb-4 tracking-tight">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed text-sm md:text-base">{feature.description}</p>

              <div className="mt-8 flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                Learn more <ArrowRight className="w-3 h-3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
