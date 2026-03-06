import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin, Users, Video } from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function WebinarList() {
    const [webinars, setWebinars] = useState([]);
    const [loading, setLoading] = useState(true);
    const [category, setCategory] = useState("all");

    const categories = ["all", "AI", "Web Dev", "Data Science", "Interview Prep", "Soft Skills"];

    useEffect(() => {
        fetchWebinars();
    }, [category]);

    const fetchWebinars = async () => {
        try {
            setLoading(true);
            const data = await api.listWebinars({
                category: category === "all" ? undefined : category,
                only_upcoming: true
            });
            setWebinars(data);
        } catch (err) {
            toast.error("Failed to load webinars");
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (id) => {
        try {
            await api.registerWebinar(id);
            toast.success("Successfully registered for webinar!");
            fetchWebinars(); // Refresh counts
        } catch (err) {
            toast.error(err.message || "Registration failed");
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center p-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
    );

    return (
        <div className="space-y-8">
            <div className="flex flex-col lg:flex-row justify-between gap-6 items-start lg:items-end">
                <div>
                    <h2 className="text-2xl font-black font-display tracking-tight text-foreground flex items-center gap-2">
                        <Video className="w-6 h-6 text-primary" />
                        Upcoming Masterclasses
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1 font-medium">Learn direct from industry leaders and accelerate your career growth.</p>
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0 w-full lg:w-auto scrollbar-hide">
                    {categories.map((cat) => (
                        <Button
                            key={cat}
                            variant={category === cat ? "default" : "secondary"}
                            size="sm"
                            onClick={() => setCategory(cat)}
                            className={cn(
                                "whitespace-nowrap rounded-xl px-5 transition-all font-bold text-[11px] uppercase tracking-wider",
                                category === cat ? "shadow-lg shadow-primary/20" : "bg-card border-border/50 hover:bg-primary/5"
                            )}
                        >
                            {cat === "all" ? "All Tracks" : cat}
                        </Button>
                    ))}
                </div>
            </div>

            {webinars.length === 0 ? (
                <Card className="p-12 text-center bg-secondary/20 border-dashed">
                    <Video className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    <p className="text-muted-foreground font-medium">No webinars found in this category.</p>
                </Card>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {webinars.map((webinar, idx) => (
                        <Card
                            key={webinar.id}
                            className="flex flex-col group border-border/50 hover:border-primary/40 transition-all duration-500 hover:shadow-2xl hover:shadow-primary/5 rounded-2xl overflow-hidden bg-card animate-fade-in-up"
                            style={{ animationDelay: `${idx * 80}ms` }}
                        >
                            <CardHeader className="p-0">
                                <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                                    {webinar.banner_image_url ? (
                                        <img src={webinar.banner_image_url} alt={webinar.title} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-700" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-primary/10 bg-gradient-to-br from-primary/5 to-secondary">
                                            <Video className="w-16 h-16" />
                                        </div>
                                    )}
                                    <div className="absolute top-4 left-4 flex gap-2">
                                        <Badge className={cn(
                                            "font-black text-[10px] tracking-widest px-3 py-1 shadow-2xl border-none",
                                            webinar.event_type === "live" ? "bg-rose-500 text-white" : "bg-blue-500 text-white"
                                        )}>
                                            {webinar.event_type.toUpperCase()}
                                        </Badge>
                                    </div>
                                    <div className="absolute bottom-4 right-4 leading-none">
                                        <Badge className="font-black text-xs px-3 py-2 bg-black/80 text-white border-0 backdrop-blur-md rounded-lg">
                                            {webinar.price === 0 ? "FREE ACCESS" : `₹${webinar.price}`}
                                        </Badge>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardHeader className="px-5 pt-5 pb-2">
                                <Badge variant="secondary" className="w-fit mb-3 text-[9px] font-black uppercase tracking-[2px] bg-primary/5 text-primary border-0">{webinar.category}</Badge>
                                <CardTitle className="text-lg font-black leading-tight group-hover:text-primary transition-colors line-clamp-2 min-h-[3rem]">{webinar.title}</CardTitle>
                                <CardDescription className="line-clamp-2 text-xs font-medium mt-2 leading-relaxed">{webinar.description}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-1 space-y-6 px-5 pt-4">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-primary-foreground flex items-center justify-center text-white font-black text-sm shadow-inner group-hover:rotate-6 transition-transform">
                                        {webinar.speaker_name[0]}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-black truncate leading-tight">{webinar.speaker_name}</p>
                                        <p className="text-[10px] text-muted-foreground font-bold truncate uppercase tracking-tighter">
                                            {webinar.speaker_designation} @ <span className="text-primary">{webinar.speaker_company}</span>
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="flex items-center gap-2.5 text-[11px] font-bold text-foreground/80 bg-secondary/30 px-3 py-2.5 rounded-xl border border-border/30">
                                        <Calendar className="w-3.5 h-3.5 text-primary" />
                                        <span>{new Date(webinar.start_datetime).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                                    </div>
                                    <div className="flex items-center gap-2.5 text-[11px] font-bold text-foreground/80 bg-secondary/30 px-3 py-2.5 rounded-xl border border-border/30">
                                        <Clock className="w-3.5 h-3.5 text-primary" />
                                        <span>{new Date(webinar.start_datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                </div>

                                <div className="space-y-2 pt-2">
                                    <div className="flex justify-between text-[10px] font-black tracking-widest">
                                        <span className="text-muted-foreground uppercase">Availability</span>
                                        <span className={cn(
                                            "uppercase",
                                            (webinar.max_capacity - webinar.registered_count) < 10 ? "text-rose-500" : "text-primary"
                                        )}>
                                            {webinar.max_capacity - webinar.registered_count} SEATS LEFT
                                        </span>
                                    </div>
                                    <div className="h-2 w-full bg-secondary/50 rounded-full overflow-hidden p-0.5 border border-border/50">
                                        <div
                                            className={cn(
                                                "h-full rounded-full transition-all duration-1000 ease-out shadow-sm",
                                                (webinar.registered_count / webinar.max_capacity) > 0.8 ? "bg-rose-500" : "bg-primary"
                                            )}
                                            style={{ width: `${(webinar.registered_count / webinar.max_capacity) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            </CardContent>
                            <CardFooter className="px-5 pb-6 pt-2">
                                <Button
                                    className="w-full h-12 rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/10 transition-all active:scale-[0.98]"
                                    variant={webinar.registered_count >= webinar.max_capacity ? "outline" : "default"}
                                    disabled={webinar.registered_count >= webinar.max_capacity}
                                    onClick={() => handleRegister(webinar.id)}
                                >
                                    {webinar.registered_count >= webinar.max_capacity ? "Registration Closed" : "Secure Your Seat"}
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
