import { Check, Zap, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

const plans = [
    {
        name: "Free",
        price: { inr: "₹0", usd: "$0" },
        period: "forever",
        tagline: "Perfect to get started",
        description: "Everything you need to discover jobs and build your profile.",
        features: [
            "AI job matching (up to 30 unlocks)",
            "Resume parsing",
            "Job discovery & search",
            "Application tracking",
            "Basic analytics",
        ],
        cta: "Get Started Free",
        ctaVariant: "outline",
        highlight: false,
    },
    {
        name: "Basic",
        price: { inr: "₹999", usd: "$12" },
        period: "per month",
        tagline: "For active job seekers",
        description: "More unlocks, priority matching and advanced career tools.",
        features: [
            "200 resume unlock credits/month",
            "Priority AI job recommendations",
            "Skill gap analysis",
            "Interview prep tools",
            "Email notifications",
            "Advanced analytics",
        ],
        cta: "Start Basic Plan",
        ctaVariant: "default",
        highlight: false,
    },
    {
        name: "Pro",
        price: { inr: "₹1,999", usd: "$24" },
        period: "per month",
        tagline: "Unlimited everything",
        description: "Unlimited resume unlocks, white-glove support, and all premium features.",
        features: [
            "Unlimited resume unlocks",
            "All Basic features",
            "Priority candidate sourcing (HR)",
            "Custom pipeline management",
            "Dedicated account support",
            "Team collaboration tools",
            "API access",
        ],
        cta: "Go Pro",
        ctaVariant: "gradient",
        highlight: true,
    },
];

export function Pricing() {
    const navigate = useNavigate();

    return (
        <section id="pricing" className="py-24 sm:py-32 bg-background relative overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/6 rounded-full blur-3xl pointer-events-none" />

            <div className="container mx-auto px-4 sm:px-6 relative z-10">

                {/* Header */}
                <div className="text-center max-w-2xl mx-auto mb-16">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-5 text-xs font-bold text-primary uppercase tracking-widest">
                        Pricing
                    </div>
                    <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-4">
                        Simple,{" "}
                        <span className="text-gradient-ai">Transparent Pricing</span>
                    </h2>
                    <p className="text-lg text-muted-foreground">
                        Start free. Upgrade only when you need more. Cancel anytime.
                    </p>
                </div>

                {/* Cards */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
                    {plans.map((plan, index) => (
                        <div
                            key={plan.name}
                            className={cn(
                                "relative rounded-2xl border-2 bg-card flex flex-col overflow-hidden",
                                "transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl",
                                "animate-fade-in-up",
                                plan.highlight
                                    ? "border-primary shadow-xl shadow-primary/10 ring-2 ring-primary/20 ring-offset-2 ring-offset-background"
                                    : "border-border hover:border-primary/40"
                            )}
                            style={{ animationDelay: `${index * 120}ms` }}
                        >
                            {plan.highlight && (
                                <div className="bg-gradient-ai text-white text-center py-2 text-xs font-black uppercase tracking-widest">
                                    ⚡ Most Popular
                                </div>
                            )}

                            <div className="p-7 flex flex-col flex-1">
                                {/* Plan name + tagline */}
                                <div className="mb-6">
                                    <h3 className="font-display font-black text-xl mb-1">{plan.name}</h3>
                                    <p className="text-xs text-muted-foreground font-medium">{plan.tagline}</p>
                                </div>

                                {/* Price */}
                                <div className="mb-6">
                                    <div className="flex items-end gap-1">
                                        <span className="text-4xl font-black tracking-tight">{plan.price.inr}</span>
                                        <span className="text-sm text-muted-foreground mb-1.5">/{plan.period}</span>
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        {plan.price.usd !== "$0" ? `${plan.price.usd} USD` : "Free forever"}
                                    </p>
                                </div>

                                <p className="text-sm text-muted-foreground mb-6 leading-relaxed">{plan.description}</p>

                                {/* Feature list */}
                                <ul className="space-y-3 mb-8 flex-1">
                                    {plan.features.map((feature) => (
                                        <li key={feature} className="flex items-start gap-2.5 text-sm">
                                            <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                                                <Check className="w-3 h-3 text-primary" />
                                            </div>
                                            <span className="text-muted-foreground">{feature}</span>
                                        </li>
                                    ))}
                                </ul>

                                {/* CTA */}
                                {plan.ctaVariant === "gradient" ? (
                                    <Button
                                        className="w-full gap-2 h-11 rounded-xl bg-gradient-ai text-white font-bold hover:opacity-90 transition-opacity shadow-lg shadow-primary/20 group"
                                        onClick={() => navigate("/signup")}
                                    >
                                        <Zap className="w-4 h-4" />
                                        {plan.cta}
                                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                                    </Button>
                                ) : (
                                    <Button
                                        variant={plan.ctaVariant === "outline" ? "outline" : "default"}
                                        className="w-full h-11 rounded-xl font-bold"
                                        onClick={() => navigate("/signup")}
                                    >
                                        {plan.cta}
                                    </Button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Footnote */}
                <p className="text-center text-xs text-muted-foreground mt-8">
                    All plans include a 14-day free trial of Pro features. No credit card required for Free plan.
                </p>
            </div>
        </section>
    );
}
