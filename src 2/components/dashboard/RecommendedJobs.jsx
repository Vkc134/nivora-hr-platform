import { useState, useEffect } from "react";
import { JobCard } from "./JobCard";
import { EmptyState } from "./EmptyState";
import { SkeletonJobCard } from "./SkeletonCards";
import { ArrowRight, Zap, Briefcase, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";

export function RecommendedJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const data = await api.listJobs();
        const hasAnyScoredJobs = data.some((j) => j.ai_match_score != null);

        if (hasAnyScoredJobs) {
          const scored = data
            .filter((j) => j.ai_match_score != null && j.ai_match_score >= 50)
            .sort((a, b) => (b.ai_match_score || 0) - (a.ai_match_score || 0));
          setJobs(scored);
        } else {
          setJobs(data);
        }
      } catch (err) {
        console.error("Failed to fetch jobs:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Zap className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold leading-tight">AI Recommended Jobs</h2>
            <p className="text-xs text-muted-foreground">Matched to your profile</p>
          </div>
        </div>
        <Link to="/dashboard/jobs">
          <Button variant="ghost" size="sm" className="gap-1.5 text-primary hover:text-primary hover:bg-primary/10 font-semibold">
            View All
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </Link>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid gap-4">
          {Array(3).fill(0).map((_, i) => <SkeletonJobCard key={i} />)}
        </div>
      ) : jobs.length > 0 ? (
        <div className="grid gap-4">
          {jobs.slice(0, 3).map((job, i) => (
            <div
              key={job.id}
              className="animate-fade-in-up"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <JobCard job={job} />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Briefcase}
          title="No matched jobs yet"
          description="Complete your profile to get personalized AI job recommendations tailored to your skills."
          action={{
            label: "Browse All Jobs",
            onClick: () => window.location.href = "/dashboard/jobs",
            icon: ArrowRight,
          }}
        />
      )}
    </div>
  );
}
