import { MapPin, Clock, DollarSign, IndianRupee, Building2, Users, Loader2, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useUser } from "@/contexts/UserContext";
import { JobApplyModal } from "@/components/dashboard/JobApplyModal";

export function JobCard({ job, variant = "default" }) {
  const { user } = useUser();
  const navigate = useNavigate();
  const [applying, setApplying] = useState(false);
  const [internalApplied, setInternalApplied] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);

  const applied = job.has_applied || internalApplied;

  // Backend returns ai_match_score (snake_case); legacy mock data uses matchScore
  const displayScore = job.ai_match_score ?? job.matchScore ?? null;

  const getMatchScoreColor = (score) => {
    if (score >= 80) return "text-indigo-700 bg-indigo-50 border border-indigo-100 shadow-sm shadow-indigo-500/10";
    if (score >= 50) return "text-purple-700 bg-purple-50 border border-purple-100 shadow-sm shadow-purple-500/10";
    return "text-muted-foreground bg-secondary/50 border border-border";
  };

  const getMatchLabel = (score) => {
    if (score >= 80) return "Excellent Match";
    if (score >= 50) return "Good Match";
    return "Match";
  };

  const handleApply = async () => {
    if (!user) {
      toast.error("Please log in to apply for jobs");
      return;
    }

    if (job.source_type === "external" && job.external_apply_url) {
      window.open(job.external_apply_url, "_blank", "noopener,noreferrer");
      return;
    }

    setShowApplyModal(true);
  };

  const companyName = job.company?.name || job.company || "Unknown Company";

  if (variant === "compact") {
    return (
      <div
        className="flex items-center gap-4 p-4 bg-card rounded-xl border border-border hover:border-primary/40 hover:bg-secondary/50 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md group overflow-hidden relative"
        onClick={() => navigate(`/dashboard/jobs/${job.id}`)}
      >
        <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center shrink-0 border border-border/50 group-hover:scale-105 transition-transform duration-300">
          <Building2 className="w-6 h-6 text-muted-foreground/60 group-hover:text-primary transition-colors" />
        </div>
        <div className="flex-1 min-w-0 z-10">
          <h4 className="font-semibold text-foreground text-sm tracking-tight truncate group-hover:text-primary transition-colors">{job.title}</h4>
          <p className="text-xs text-muted-foreground mt-1 truncate">{companyName}</p>
        </div>
        {displayScore != null && (
          <div className={cn("px-2 py-1 rounded-md text-[10px] font-bold shadow-sm z-10", getMatchScoreColor(displayScore))}>
            {displayScore}%
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="p-6 bg-card rounded-2xl border border-border shadow-sm hover:border-primary/40 hover:shadow-md transition-all duration-300 hover:scale-[1.02] group cursor-pointer overflow-hidden relative"
      onClick={() => navigate(`/dashboard/jobs/${job.id}`)}
    >
      {/* Glow decorative element */}
      <div className="absolute -top-12 -right-12 w-24 h-24 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors" />
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center shrink-0 border border-border group-hover:bg-primary/5 group-hover:border-primary/20 transition-colors">
            <Building2 className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-base leading-none">{job.title}</h3>
              {job.source_type === "external" && (
                <Badge variant="secondary" className="text-[10px] font-medium bg-primary/5 text-primary border-transparent px-1.5 py-0 h-5">
                  {job.source_name?.replace('_', ' ') || "External"}
                </Badge>
              )}
              {job.isPromoted && (
                <Badge variant="secondary" className="text-[10px] font-medium bg-amber-50 text-amber-700 border-transparent px-1.5 py-0 h-5">
                  Promoted
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{companyName}</p>
          </div>
        </div>
        {/* AI Match Score Badge */}
        {displayScore != null && (
          <div className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider shrink-0",
            getMatchScoreColor(displayScore)
          )}>
            <Zap className="w-3 h-3" />
            AI Match {displayScore}%
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
        <div className="flex items-center gap-1.5">
          <MapPin className="w-4 h-4" />
          {job.location}
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="w-4 h-4" />
          {job.type}
        </div>
        {(job.salary_min || job.salary_max) && (
          <div className="flex items-center gap-1.5">
            {job.salary_currency === 'INR' ? <IndianRupee className="w-4 h-4" /> : <DollarSign className="w-4 h-4" />}
            {job.salary_min?.toLocaleString()} - {job.salary_max?.toLocaleString()}
          </div>
        )}
        {job.applicant_count !== undefined && (
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4" />
            {job.applicant_count} applicants
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {job.skills?.slice(0, 5).map((skill, index) => (
          <Badge key={index} variant="secondary" className="skill-badge">{skill}</Badge>
        ))}
        {job.skills?.length > 5 && (
          <Badge variant="secondary" className="bg-muted text-muted-foreground">
            +{job.skills.length - 5} more
          </Badge>
        )}
      </div>

      {job.matchReasons && job.matchReasons.length > 0 && (
        <div className="p-3 bg-primary/5 rounded-lg mb-4">
          <p className="text-xs font-medium text-primary mb-1">Why this matches you:</p>
          <p className="text-sm text-muted-foreground">{job.matchReasons.join(" \u2022 ")}</p>
        </div>
      )}

      <div className="flex items-center gap-3">
        <Button
          className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl py-6 font-bold shadow-lg shadow-indigo-500/20 hover:scale-[1.02] transition-transform"
          disabled={applying || (job.source_type !== "external" && applied)}
          onClick={(e) => {
            e.stopPropagation();
            handleApply();
          }}
        >
          {applying ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          {job.source_type === "external" ? "Apply External" : (applied ? "Applied" : "Apply Now")}
        </Button>
        <Button
          variant="outline"
          onClick={(e) => e.stopPropagation()}
        >
          Save
        </Button>
        <JobApplyModal
          job={job}
          open={showApplyModal}
          onOpenChange={setShowApplyModal}
          onSuccess={() => setInternalApplied(true)}
        />
      </div>
    </div>
  );
}
