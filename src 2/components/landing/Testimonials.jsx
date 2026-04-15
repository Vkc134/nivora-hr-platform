import { Star, Quote } from "lucide-react";
import { cn } from "@/lib/utils";

const testimonials = [
    {
        name: "Priya Sharma",
        role: "Software Engineer",
        company: "Hired via Nexzibyte",
        avatar: "PS",
        avatarColor: "bg-purple-500",
        rating: 5,
        text: "The AI match score was incredibly accurate. I applied to only 8 jobs and got 3 interviews. Landed my dream role in 3 weeks — something that had eluded me for months before.",
    },
    {
        name: "Rahul Mehra",
        role: "Product Manager",
        company: "Promoted via Skill Gap Analysis",
        avatar: "RM",
        avatarColor: "bg-primary",
        rating: 5,
        text: "Nexzibyte's skill gap analysis showed me exactly what certifications I needed. After completing the recommended courses, I got promoted within 4 months. Absolutely worth it.",
        featured: true,
    },
    {
        name: "Anjali Nair",
        role: "HR Manager @ TechCorp",
        company: "Recruiter since 2024",
        avatar: "AN",
        avatarColor: "bg-teal-500",
        rating: 5,
        text: "As a recruiter, the platform has cut our time-to-hire by 40%. The candidate matching is razor-sharp and the pipeline tools make collaboration so much easier.",
    },
    {
        name: "Vikram Patel",
        role: "Data Analyst",
        company: "Placed at FinTech Startup",
        avatar: "VP",
        avatarColor: "bg-amber-500",
        rating: 5,
        text: "I uploaded my resume and within hours had a curated list of matched jobs. The one-click apply and real-time tracking made the whole experience stress-free.",
    },
    {
        name: "Sneha Iyer",
        role: "MBA Graduate → Marketing Lead",
        company: "0 to hired in 6 weeks",
        avatar: "SI",
        avatarColor: "bg-rose-500",
        rating: 5,
        text: "As a fresh MBA graduate with no tech background, I was overwhelmed. Nexzibyte's learning paths and mentoring resources helped me pivot into marketing tech successfully.",
    },
    {
        name: "Arjun Das",
        role: "Senior DevOps Engineer",
        company: "Re-hired after career gap",
        avatar: "AD",
        avatarColor: "bg-emerald-500",
        rating: 5,
        text: "Returning to work after a 2-year career break was daunting. The platform helped me update my skills, refresh my resume, and land interviews — the smart notifications were a game-changer.",
    },
];

function StarRating({ count = 5 }) {
    return (
        <div className="flex gap-0.5">
            {Array.from({ length: count }).map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            ))}
        </div>
    );
}

export function Testimonials() {
    return (
        <section id="testimonials" className="py-24 sm:py-32 bg-gradient-to-b from-secondary/20 to-background overflow-hidden">
            <div className="container mx-auto px-4 sm:px-6">

                {/* Header */}
                <div className="text-center max-w-2xl mx-auto mb-16">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-5 text-xs font-bold text-primary uppercase tracking-widest">
                        Success Stories
                    </div>
                    <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-4">
                        Loved by Career{" "}
                        <span className="text-gradient-ai">Professionals</span>
                    </h2>
                    <p className="text-lg text-muted-foreground">
                        Join thousands of job seekers and recruiters who have transformed their careers with Nexzibyte.
                    </p>
                </div>

                {/* Testimonials grid */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {testimonials.map((t, index) => (
                        <div
                            key={index}
                            className={cn(
                                "group relative p-6 rounded-2xl bg-card border border-border flex flex-col",
                                "hover:border-primary/30 hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5",
                                "animate-fade-in-up",
                                t.featured && "ring-2 ring-primary/20"
                            )}
                            style={{ animationDelay: `${index * 80}ms` }}
                        >
                            {t.featured && (
                                <div className="absolute -top-3 left-6 px-3 py-1 rounded-full bg-primary text-white text-[10px] font-black uppercase tracking-wider shadow-lg">
                                    Featured
                                </div>
                            )}

                            <Quote className="w-8 h-8 text-primary/20 mb-4" />

                            <StarRating count={t.rating} />

                            <p className="text-sm text-muted-foreground leading-relaxed mt-4 mb-6 flex-1">
                                "{t.text}"
                            </p>

                            <div className="flex items-center gap-3 pt-4 border-t border-border">
                                <div className={cn(
                                    "w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-sm shrink-0",
                                    t.avatarColor
                                )}>
                                    {t.avatar}
                                </div>
                                <div className="min-w-0">
                                    <p className="text-sm font-bold truncate">{t.name}</p>
                                    <p className="text-xs text-muted-foreground truncate">{t.role}</p>
                                    <p className="text-[10px] text-primary/70 font-semibold truncate">{t.company}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
