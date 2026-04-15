import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Megaphone, Rocket, TrendingUp, Zap, Check, BarChart3, Clock } from "lucide-react";
import { toast } from "sonner";

export function PromotionsContent() {
    const plans = [
        {
            id: "basic",
            name: "7-Day Sprint",
            price: 49,
            features: [
                "Priority placement in searches",
                "Top of recommended list",
                "7 days of active promotion",
                "Basic reach analytics"
            ],
            icon: Zap,
            color: "border-blue-500/50",
            btnVariant: "outline"
        },
        {
            id: "standard",
            name: "30-Day Boost",
            price: 149,
            features: [
                "Everything in 7-Day Sprint",
                "LinkedIn integration auto-post",
                "Email blast to 500 matches",
                "Detailed performance insights",
                "30 days of active promotion"
            ],
            icon: Rocket,
            color: "border-primary/50 bg-primary/5",
            isPopular: true,
            btnVariant: "default"
        },
        {
            id: "premium",
            name: "Enterprise Viral",
            price: 399,
            features: [
                "Everything in 30-Day Boost",
                "Featured spot on homepage",
                "AI-matched SMS outreach",
                "Expert resume screening help",
                "60 days of active promotion"
            ],
            icon: Megaphone,
            color: "border-purple-500/50",
            btnVariant: "outline"
        }
    ];

    const handlePromote = (planName) => {
        toast.info(`Activating ${planName}... redirection to payment gateway.`);
    };

    return (
        <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2">
                <h2 className="text-2xl font-bold flex items-center justify-center gap-2">
                    <Rocket className="w-6 h-6 text-primary" /> Boost Your Recruitment
                </h2>
                <p className="text-muted-foreground">Get 5x more qualified applications by promoting your job listings to the top of our platform.</p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                {plans.map((plan) => (
                    <Card key={plan.id} className={`relative flex flex-col ${plan.color} ${plan.isPopular ? 'scale-105 shadow-xl ring-1 ring-primary' : ''}`}>
                        {plan.isPopular && (
                            <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1">POPULAR</Badge>
                        )}
                        <CardHeader>
                            <div className="p-3 w-12 h-12 rounded-lg bg-secondary flex items-center justify-center mb-4">
                                <plan.icon className="w-6 h-6 text-primary" />
                            </div>
                            <CardTitle>{plan.name}</CardTitle>
                            <div className="mt-2">
                                <span className="text-4xl font-bold">${plan.price}</span>
                                <span className="text-muted-foreground ml-1">/ job</span>
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1">
                            <ul className="space-y-3">
                                {plan.features.map((feature) => (
                                    <li key={feature} className="flex items-start gap-2 text-sm">
                                        <Check className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                        <CardFooter>
                            <Button className="w-full" variant={plan.btnVariant} onClick={() => handlePromote(plan.name)}>
                                Choose Plan
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>

            <div className="pt-12 border-t">
                <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" /> Active Promotions Performance
                </h3>
                <Card>
                    <CardContent className="p-0">
                        <div className="divide-y">
                            {[
                                { title: "Senior Backend Engineer", reach: "1,240", clicks: "450", applicants: "82", timer: "5 days left" },
                                { title: "Frontend Lead", reach: "840", clicks: "210", applicants: "45", timer: "2 days left" }
                            ].map((item, i) => (
                                <div key={i} className="flex items-center justify-between p-4 hover:bg-secondary/20 transition-colors">
                                    <div className="space-y-1">
                                        <p className="font-medium text-sm">{item.title}</p>
                                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                            <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" /> {item.reach} Reach</span>
                                            <span className="flex items-center gap-1"><Zap className="w-3 h-3" /> {item.clicks} Clicks</span>
                                            <span className="flex items-center gap-1"><Rocket className="w-3 h-3" /> {item.applicants} Apps</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Badge variant="secondary" className="gap-1 font-normal">
                                            <Clock className="w-3 h-3" /> {item.timer}
                                        </Badge>
                                        <Button variant="ghost" size="sm">Manage</Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
