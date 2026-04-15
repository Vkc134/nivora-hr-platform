import { UserPlus, Search, CheckCircle, Rocket } from "lucide-react";
import { cn } from "@/lib/utils";

const steps = [
    {
        step: "01",
        icon: UserPlus,
        title: "Create Profile",
        description: "Upload your resume and let our AI instantly parse your skills to build your professional profile in seconds.",
        color: "text-blue-600",
        bg: "bg-blue-600/5",
    },
    {
        step: "02",
        icon: Search,
        title: "Discover Jobs",
        description: "Explore opportunities that match your exact skillset with AI-driven recommendations and deep insights.",
        color: "text-indigo-600",
        bg: "bg-indigo-600/5",
    },
    {
        step: "03",
        icon: CheckCircle,
        title: "Apply and Track",
        description: "Submit applications with one click and monitor your status in real-time through your personalized dashboard.",
        color: "text-emerald-600",
        bg: "bg-emerald-600/5",
    },
];

export function HowItWorks() {
    return (
        <section id="how-it-works" className="py-24 sm:py-32 bg-background relative border-y border-border/50">
            <div className="container mx-auto px-4 sm:px-6 relative z-10">
                {/* Header */}
                <div className="text-center max-w-2xl mx-auto mb-20">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/5 border border-primary/10 mb-5 text-[10px] font-black text-primary uppercase tracking-[2px]">
                        The Process
                    </div>
                    <h2 className="text-3xl sm:text-5xl font-black tracking-tight mb-4">
                        Seamlessly <span className="text-primary italic">Accelerate</span>
                    </h2>
                    <p className="text-lg text-muted-foreground leading-relaxed">
                        A streamlined lifecycle designed to get you hired without the traditional friction.
                    </p>
                </div>

                {/* Steps */}
                <div className="grid md:grid-cols-3 gap-12 max-w-6xl mx-auto">
                    {steps.map((step, index) => (
                        <div
                            key={index}
                            className="flex flex-col items-start group"
                        >
                            {/* Step circle */}
                            <div className={cn(
                                "w-16 h-16 rounded-2xl flex items-center justify-center mb-8",
                                "border border-border/50 transition-all group-hover:scale-110 group-hover:border-primary/20 group-hover:shadow-xl group-hover:shadow-primary/5",
                                step.bg
                            )}>
                                <step.icon className={cn("w-7 h-7", step.color)} />
                            </div>

                            <div className="space-y-4">
                                <p className={cn("text-[10px] font-black uppercase tracking-[3px]", step.color)}>
                                    Step {step.step}
                                </p>
                                <h3 className="text-2xl font-bold tracking-tight">{step.title}</h3>
                                <p className="text-muted-foreground leading-relaxed transition-colors group-hover:text-foreground/80">
                                    {step.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
