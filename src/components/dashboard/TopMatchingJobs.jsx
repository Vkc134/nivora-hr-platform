import { useState, useEffect } from "react";
import { JobCard } from "@/components/dashboard/JobCard";
import { Zap, Loader2, TrendingUp, Search, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";

/**
 * TopMatchingJobs
 * ───────────────
 * Fetches all jobs, sorts by ai_match_score descending, and renders the top 5.
 * Only rendered for authenticated student / jobseeker roles (the score is only
 * present in the response for those roles — see jobs.py).
 *
 * Reuses the existing <JobCard> component — no new layout primitives.
 */
export function TopMatchingJobs() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetch = async () => {
            try {
                const data = await api.listJobs();

                // Only jobs that have a real ai_match_score >= 50 (System Logic: Minimum threshold for "Matching")
                const scored = data
                    .filter((j) => j.ai_match_score != null && j.ai_match_score >= 50)
                    .sort((a, b) => b.ai_match_score - a.ai_match_score)
                    .slice(0, 5);

                // If no jobs > 50% exist, we don't show any "Matched" jobs.
                // However, we keep a fallback for new users (where all scores are null)
                // to show "Featured Jobs" instead of a blank space.
                const hasAnyScoredJobs = data.some(j => j.ai_match_score != null);

                if (hasAnyScoredJobs) {
                    // We HAVE scores, so only show the ones >= 50%
                    setJobs(scored);
                } else {
                    // NEW USER (no scores yet): show featured jobs
                    setJobs(data.slice(0, 5));
                }
            } catch (err) {
                console.error("TopMatchingJobs: failed to fetch jobs", err);
            } finally {
                setLoading(false);
            }
        };
        fetch();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-primary opacity-60" />
            </div>
        );
    }

    const hasScores = jobs.some((j) => j.ai_match_score != null);

    return (
        <div className="space-y-6">
            {/* ── Header ── */}
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-4">
                    {/* Animated gradient pill */}
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-primary/20 border border-emerald-500/20 flex items-center justify-center shadow-lg shadow-emerald-500/5">
                        <TrendingUp className="w-6 h-6 text-emerald-500" />
                    </div>
                    <div>
                        <h2 className="font-display text-xl font-black tracking-tight text-foreground uppercase">
                            {hasScores ? "Elite Matches" : "Featured Opportunities"}
                        </h2>
                        {hasScores && (
                            <p className="text-xs text-muted-foreground font-medium tracking-wide">
                                AI-curated based on your unique career DNA
                            </p>
                        )}
                    </div>
                </div>
                <Link to="/dashboard/jobs">
                    <Button variant="ghost" size="sm" className="h-10 px-4 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-secondary">
                        <Search className="w-3.5 h-3.5 mr-2" />
                        Explore All
                    </Button>
                </Link>
            </div>

            {/* ── Job Cards ── */}
            {jobs.length > 0 ? (
                <div className="grid gap-4">
                    {jobs.map((job, i) => (
                        <div
                            key={job.id}
                            className="animate-fade-in-up"
                            style={{ animationDelay: `${i * 100}ms` }}
                        >
                            <JobCard job={job} variant="compact" />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="p-12 text-center bg-secondary/20 border border-dashed border-border/50 rounded-[2rem]">
                    <Search className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
                    <p className="text-muted-foreground text-sm font-medium italic">
                        The AI is scanning for your perfect match. Check back soon!
                    </p>
                </div>
            )}
        </div>
    );
}
