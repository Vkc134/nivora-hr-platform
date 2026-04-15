import { useState, useEffect } from "react";
import { useUser } from "@/contexts/UserContext";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Check, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function SubscriptionContent() {
    const { user } = useUser();
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);
    const [plans, setPlans] = useState([]);
    const [currentPlan, setCurrentPlan] = useState(null);
    const [usageInfo, setUsageInfo] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [plansData, mySubData, usageData] = await Promise.all([
                api.getSubscriptionPlans(),
                api.getMySubscription(),
                api.getSubscriptionUsage()
            ]);
            setPlans(plansData.sort((a, b) => a.price - b.price));
            setCurrentPlan(mySubData.plan);
            setUsageInfo(usageData);
        } catch (err) {
            toast.error("Failed to load subscription data");
        } finally {
            setLoading(false);
        }
    };

    const loadRazorpayScript = () => {
        return new Promise((resolve) => {
            const script = document.createElement("script");
            script.src = "https://checkout.razorpay.com/v1/checkout.js";
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const handleSubscribe = async (plan) => {
        const targetId = plan.id || plan._id;
        setProcessingId(targetId);
        try {
            if (plan.price === 0) {
                // Downgrade to free: cancel any active subscription on the backend
                try {
                    await api.downgradeToFree();
                    toast.success("You have been downgraded to the Free Plan.");
                    await fetchData(); // Refresh UI to show Free Plan as current
                } catch (err) {
                    toast.error("Failed to switch to Free Plan: " + err.message);
                } finally {
                    setProcessingId(null);
                }
                return;
            }

            const res = await loadRazorpayScript();
            if (!res) {
                toast.error("Failed to load Razorpay SDK. Check your connection.");
                setProcessingId(null);
                return;
            }
            const orderData = await api.createSubscriptionOrder(targetId);

            if (orderData.key_id === "rzp_test_dummy_key") {
                toast.info("Test Mode: Simulating successful payment...");
                await api.verifySubscriptionPayment({
                    razorpay_payment_id: "test_pay_" + Date.now(),
                    razorpay_order_id: orderData.order_id,
                    razorpay_signature: "test_signature",
                    plan_id: targetId
                });
                toast.success("Test subscription upgraded successfully!");
                fetchData();
                setProcessingId(null);
                return;
            }

            const options = {
                key: orderData.key_id,
                amount: orderData.amount * 100,
                currency: orderData.currency,
                name: "Nexzibyte",
                description: `Upgrade to ${plan.name}`,
                order_id: orderData.order_id,
                handler: async function (response) {
                    try {
                        await api.verifySubscriptionPayment({
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_signature: response.razorpay_signature,
                            plan_id: targetId
                        });
                        toast.success("Subscription upgraded successfully!");
                        fetchData();
                    } catch (err) {
                        toast.error("Payment verification failed.");
                    }
                },
                prefill: {
                    name: user?.name,
                    email: user?.email,
                },
                theme: {
                    color: "#0f172a",
                },
            };

            const paymentObject = new window.Razorpay(options);
            paymentObject.open();

        } catch (err) {
            console.error(err);
            toast.error("Failed to initiate payment");
        } finally {
            setProcessingId(null);
        }
    };

    if (loading) {
        return (
            <div className="flex h-96 items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-12 pb-20 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div>
                    <h1 className="text-5xl font-black font-display tracking-tight bg-gradient-to-br from-foreground via-foreground to-foreground/40 bg-clip-text text-transparent">
                        Subscription Engine
                    </h1>
                    <p className="text-sm font-medium text-muted-foreground mt-4 max-w-sm uppercase tracking-[2px] opacity-70">
                        Scale your acquisition capacity with premium seat tiers
                    </p>
                </div>
                <div className="flex items-center gap-4 bg-primary/5 backdrop-blur-md px-6 py-4 rounded-2xl border border-primary/10 shadow-xl shadow-primary/5">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <Zap className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-primary uppercase tracking-[2px]">Enterprise Tiering</p>
                        <p className="text-sm font-black text-foreground">Secure Billing Active</p>
                    </div>
                </div>
            </div>

            <div className="space-y-12">
                {/* PART 2 — FIX SUBSCRIPTION SYSTEM STATUS */}
                <div className="space-y-4">
                    <h2 className="text-sm font-black uppercase tracking-[3px] text-muted-foreground opacity-50 pl-2">Current Plan Overview</h2>
                    <div className="bg-white/5 backdrop-blur-xl rounded-[2rem] border border-white/10 shadow-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-10">
                        <div className="flex items-center gap-6">
                            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 shadow-xl">
                                <Zap className="w-8 h-8 text-indigo-500" />
                            </div>
                            <div>
                                <h3 className="text-3xl font-black tracking-tight uppercase">
                                    {usageInfo?.plan_name || (currentPlan?.name || "Free Plan")}
                                </h3>
                                <p className="text-xs font-black text-muted-foreground uppercase tracking-[2px] mt-1 opacity-60">
                                    Billing Cycle: {usageInfo?.expires_at ? new Date(usageInfo.expires_at).toLocaleDateString() : "Active Protocol"}
                                </p>
                            </div>
                        </div>

                        <div className="flex-1 max-w-md w-full space-y-4">
                            <div className="flex items-end justify-between">
                                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[3px] opacity-60">Allocation Usage</span>
                                <div className="text-right">
                                    <span className="text-2xl font-black text-primary">
                                        {usageInfo?.resume_unlock_limit === -1 ? '∞' : (usageInfo?.resume_unlock_limit || 3) - (usageInfo?.resume_unlocks_used || 0)}
                                    </span>
                                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[2px] ml-2 opacity-40">Unlocks Left</span>
                                </div>
                            </div>
                            <div className="h-2.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                                <div
                                    className="h-full bg-gradient-to-r from-indigo-500 to-primary rounded-full transition-all duration-1000 shadow-[0_0_20px_rgba(99,102,241,0.5)]"
                                    style={{
                                        width: `${usageInfo?.resume_unlock_limit === -1 ? 100 : Math.max(0, 100 - (((usageInfo?.resume_unlocks_used || 0) / (usageInfo?.resume_unlock_limit || 1)) * 100))}%`
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* PART 3 — FIX PRICING GRID */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                    {plans.map((plan, index) => {
                        const isCurrent = (currentPlan?.id || currentPlan?._id) === (plan.id || plan._id);
                        return (
                            <div
                                key={plan.id || plan._id || `plan-${index}`}
                                className={cn(
                                    "relative flex flex-col p-10 rounded-[2.5rem] border backdrop-blur-xl transition-all duration-300",
                                    "bg-white/5 border-white/10 hover:border-indigo-500/30",
                                    "hover:-translate-y-1 hover:shadow-2xl hover:shadow-indigo-500/20",
                                    isCurrent && "border-indigo-500 ring-1 ring-indigo-500 bg-indigo-500/[0.03]"
                                )}
                            >
                                {isCurrent && (
                                    <div className="absolute top-0 right-0 px-8 py-3 bg-indigo-500 text-white text-[10px] font-black uppercase tracking-[2px] rounded-bl-[2rem] shadow-xl">
                                        Active Protocol
                                    </div>
                                )}

                                <div className="space-y-6 flex-1">
                                    <div className="space-y-2">
                                        <h3 className="text-2xl font-black tracking-tight uppercase">{plan.name}</h3>
                                        <p className="text-sm font-medium text-muted-foreground opacity-70 leading-relaxed">
                                            {plan.description}
                                        </p>
                                    </div>

                                    <div className="flex items-baseline gap-1">
                                        <span className="text-5xl font-black tabular-nums tracking-tighter">₹{plan.price}</span>
                                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-40 ml-1">/ Monthly</span>
                                    </div>

                                    <div className="h-px w-full bg-white/10 my-8" />

                                    <ul className="space-y-5">
                                        <li className="flex items-center gap-4 group/item">
                                            <div className="w-6 h-6 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0 border border-emerald-500/20">
                                                <Check className="h-3.5 w-3.5 text-emerald-500" />
                                            </div>
                                            <span className="text-xs font-black uppercase tracking-widest text-foreground/80 group-hover/item:text-foreground transition-colors">
                                                {plan.resume_unlocks_limit === -1
                                                    ? <span className="text-indigo-500">Unlimited Resumes</span>
                                                    : <span>{plan.resume_unlocks_limit} Profile Unlocks</span>
                                                }
                                            </span>
                                        </li>
                                        <li className="flex items-center gap-4 group/item">
                                            <div className="w-6 h-6 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0 border border-emerald-500/20">
                                                <Check className="h-3.5 w-3.5 text-emerald-500" />
                                            </div>
                                            <span className="text-xs font-black uppercase tracking-widest text-foreground/80 group-hover/item:text-foreground transition-colors">
                                                Global Job Deployment
                                            </span>
                                        </li>
                                        <li className="flex items-center gap-4 group/item">
                                            <div className="w-6 h-6 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0 border border-emerald-500/20">
                                                <Check className="h-3.5 w-3.5 text-emerald-500" />
                                            </div>
                                            <span className="text-xs font-black uppercase tracking-widest text-foreground/80 group-hover/item:text-foreground transition-colors">
                                                AI Match Intelligence
                                            </span>
                                        </li>
                                    </ul>
                                </div>

                                <div className="mt-12">
                                    <Button
                                        onClick={() => handleSubscribe(plan)}
                                        disabled={isCurrent || processingId === (plan.id || plan._id)}
                                        className={cn(
                                            "w-full h-16 rounded-2xl font-black text-[11px] uppercase tracking-[3px] transition-all duration-300",
                                            isCurrent
                                                ? "bg-white/5 text-muted-foreground cursor-default border-white/10"
                                                : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl hover:shadow-indigo-500/20 active:scale-[0.98]"
                                        )}
                                        variant={isCurrent ? "secondary" : "default"}
                                    >
                                        {processingId === (plan.id || plan._id) ? (
                                            <Loader2 className="w-5 h-5 animate-spin mr-3" />
                                        ) : isCurrent ? null : <Zap className="w-4 h-4 mr-3" />}
                                        {isCurrent ? 'Active Plan' : (plan.price === 0 ? 'Initialize Free' : 'Acquire License')}
                                    </Button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
