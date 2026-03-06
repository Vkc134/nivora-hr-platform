import { GraduationCap, Briefcase, Users2, Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

const roles = [
  {
    id: "student",
    icon: GraduationCap,
    title: "Student",
    tagline: "Launch your career",
    description: "Discover internships, entry-level jobs, and skill-building courses. Get campus recruitment support tailored to your university.",
    features: ["Internship matching", "Campus recruitment", "Skill-building courses", "Career roadmaps"],
    cta: "Continue as Student",
    gradient: "from-purple-500/20 to-purple-500/5",
    border: "border-purple-200 hover:border-purple-400 dark:border-purple-800 dark:hover:border-purple-500",
    iconBg: "bg-purple-500/10",
    iconColor: "text-purple-500",
    btnClass: "bg-purple-500 hover:bg-purple-600 text-white",
    badge: "bg-purple-500/10 text-purple-600",
  },
  {
    id: "jobseeker",
    icon: Briefcase,
    title: "Job Seeker",
    tagline: "Accelerate your search",
    description: "AI-powered job matching, resume optimisation, and career advancement tools built to help you land your next role faster.",
    features: ["AI job matching", "Resume parser", "Interview prep", "Career analytics"],
    cta: "Continue as Job Seeker",
    gradient: "from-primary/20 to-primary/5",
    border: "border-primary/20 hover:border-primary",
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
    btnClass: "bg-gradient-ai text-white hover:opacity-90",
    badge: "bg-primary/10 text-primary",
    featured: true,
  },
  {
    id: "hr",
    icon: Users2,
    title: "HR / Recruiter",
    tagline: "Find top talent faster",
    description: "Post requirements, manage candidate pipelines, unlock resumes, and run your entire recruitment workflow from one platform.",
    features: ["Talent sourcing", "Pipeline management", "Analytics dashboard", "Subscription plans"],
    cta: "Continue as HR",
    gradient: "from-teal-500/20 to-teal-500/5",
    border: "border-teal-200 hover:border-teal-400 dark:border-teal-800 dark:hover:border-teal-600",
    iconBg: "bg-teal-500/10",
    iconColor: "text-teal-500",
    btnClass: "bg-teal-500 hover:bg-teal-600 text-white",
    badge: "bg-teal-500/10 text-teal-600",
  },
];

export function RoleCards() {
  const navigate = useNavigate();
  const handleRoleSelect = (role) => navigate("/signup", { state: { role } });

  return (
    <section id="roles" className="py-24 sm:py-32 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-secondary/30 to-background pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 relative z-10">

        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-5 text-xs font-bold text-primary uppercase tracking-widest">
            Choose Your Path
          </div>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-4">
            Built for <span className="text-gradient-ai">Every Role</span>
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Whether you're just starting out, actively job hunting, or recruiting top talent — we have the right tools for you.
          </p>
        </div>

        {/* Role cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {roles.map((role, index) => (
            <div
              key={role.id}
              className={cn(
                "group relative rounded-2xl border-2 bg-card overflow-hidden",
                "transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl",
                "animate-fade-in-up",
                role.border,
                role.featured && "ring-2 ring-primary/30 ring-offset-2 ring-offset-background"
              )}
              style={{ animationDelay: `${index * 120}ms` }}
            >
              {/* Gradient top */}
              <div className={cn("absolute inset-x-0 top-0 h-32 bg-gradient-to-b opacity-60 pointer-events-none", role.gradient)} />

              {/* Featured badge */}
              {role.featured && (
                <div className="absolute top-4 right-4 px-2.5 py-1 rounded-full bg-primary text-white text-[10px] font-black uppercase tracking-wider shadow-lg">
                  Most Popular
                </div>
              )}

              <div className="relative p-7">
                {/* Icon */}
                <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-105 transition-transform shadow-sm", role.iconBg)}>
                  <role.icon className={cn("w-7 h-7", role.iconColor)} />
                </div>

                {/* Label */}
                <span className={cn("inline-block text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md mb-3", role.badge)}>
                  {role.tagline}
                </span>

                {/* Title + description */}
                <h3 className="font-display font-black text-2xl mb-3">{role.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-6">{role.description}</p>

                {/* Feature list */}
                <ul className="space-y-2.5 mb-8">
                  {role.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2.5 text-sm">
                      <div className={cn("w-5 h-5 rounded-full flex items-center justify-center shrink-0", role.iconBg)}>
                        <Check className={cn("w-3 h-3", role.iconColor)} />
                      </div>
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <Button
                  className={cn("w-full gap-2 font-bold h-11 rounded-xl group/btn", role.btnClass)}
                  onClick={() => handleRoleSelect(role.id)}
                >
                  {role.cta}
                  <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
