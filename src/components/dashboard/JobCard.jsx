import { MapPin, Clock, DollarSign, IndianRupee, Building2, Users, Loader2, Zap, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useState } from "react";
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

  // Compact variant for sidebar/dashboard summary
  if (variant === "compact") {
    return (
      <div
        className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200 hover:border-[#F5A623]/40 hover:bg-slate-50 transition-all duration-200 cursor-pointer shadow-sm group"
        onClick={() => navigate(`/dashboard/jobs/${job.id}`)}
      >
        <div className="w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center shrink-0 border border-slate-200 group-hover:bg-[#F5A623]/10 transition-colors">
          <Building2 className="w-5 h-5 text-slate-400 group-hover:text-[#F5A623]" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-slate-900 text-[13px] tracking-tight truncate group-hover:text-[#F5A623] transition-colors">{job.title}</h4>
          <p className="text-[11px] text-slate-500 mt-0.5 truncate">{companyName}</p>
        </div>
        {displayScore != null && (
          <div className={cn(
            "px-2 py-0.5 rounded text-[10px] font-bold border",
            displayScore >= 80 ? "text-[#F5A623] bg-[#F5A623]/10 border-[#F5A623]/20" : "text-slate-500 bg-slate-50 border-slate-200"
          )}>
            {displayScore}%
          </div>
        )}
      </div>
    );
  }

  // SQUARED CARD LAYOUT (Default for Job Discovery Grid)
  return (
    <div
      className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm hover:border-[#F5A623]/40 hover:shadow-[0_8px_30px_rgba(245,166,35,0.08)] transition-all duration-300 group cursor-pointer overflow-hidden relative flex flex-col h-full"
      onClick={() => navigate(`/dashboard/jobs/${job.id}`)}
    >
      {/* Glow decorative element */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#F5A623]/5 rounded-full blur-3xl group-hover:bg-[#F5A623]/10 transition-colors pointer-events-none" />

      {/* Top Row: Icon + Save + Match Score */}
      <div className="flex justify-between items-start mb-5 relative z-10 w-full">
        {/* Company Icon */}
        <div className="w-14 h-14 rounded-xl bg-slate-50 flex items-center justify-center shrink-0 border border-slate-200 group-hover:bg-[#F5A623]/10 group-hover:border-[#F5A623]/30 transition-colors shadow-sm">
          <Building2 className="w-7 h-7 text-slate-400 group-hover:text-[#F5A623] transition-colors" />
        </div>

        <div className="flex flex-col items-end gap-2">
          <button 
            className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center border border-transparent hover:border-slate-200 text-slate-400 hover:text-slate-900 transition-all"
            onClick={(e) => { e.stopPropagation(); toast.success("Job saved!"); }}
          >
            <Bookmark className="w-4 h-4" />
          </button>
          {displayScore != null && (
            <div className={cn(
              "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider shrink-0",
              displayScore >= 80 ? "text-[#112236] bg-gradient-to-r from-[#F5A623] to-[#FFCA6A] shadow-[0_4px_12px_rgba(245,166,35,0.25)]" : 
              displayScore >= 50 ? "text-[#14B8A6] bg-[#14B8A6]/15 border border-[#14B8A6]/20" : 
              "text-slate-500 bg-slate-50 border border-slate-200"
            )}>
              <Zap className="w-3 h-3" />
              AI Match {displayScore}%
            </div>
          )}
        </div>
      </div>

      {/* Title & Company */}
      <div className="mb-5 relative z-10">
        <h3 className="font-bold text-lg leading-tight text-slate-900 line-clamp-2 mb-2 group-hover:text-[#F5A623] transition-colors">
          {job.title}
        </h3>
        
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] font-semibold text-slate-600 truncate max-w-full">
            {companyName}
          </span>
          {job.source_type === "external" && (
            <Badge variant="secondary" className="text-[9px] font-black uppercase tracking-widest bg-slate-100 text-slate-500 border border-slate-200 px-1.5 py-0">
              {job.source_name?.replace('_', ' ') || "External"}
            </Badge>
          )}
          {job.isPromoted && (
            <Badge variant="secondary" className="text-[9px] font-black uppercase tracking-widest bg-[#14B8A6]/10 text-[#14B8A6] border border-[#14B8A6]/20 px-1.5 py-0">
              Promoted
            </Badge>
          )}
        </div>
      </div>

      {/* Meta Info Grid */}
      <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-[12px] font-medium text-slate-500 mb-6 relative z-10 w-full p-3 rounded-xl bg-slate-50 border border-slate-100">
        <div className="flex items-center gap-1.5 truncate text-slate-700">
          <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{job.location || "Remote"}</span>
        </div>
        <div className="flex items-center gap-1.5 truncate text-slate-700">
          <Clock className="w-3.5 h-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{job.type || "Full-time"}</span>
        </div>
        {(job.salary_min || job.salary_max) && (
          <div className="flex items-center gap-1.5 truncate text-slate-700">
            {job.salary_currency === 'INR' ? <IndianRupee className="w-3.5 h-3.5 shrink-0 text-slate-400" /> : <DollarSign className="w-3.5 h-3.5 shrink-0 text-slate-400" />}
            <span className="truncate">{job.salary_min?.toLocaleString()} - {job.salary_max?.toLocaleString()}</span>
          </div>
        )}
        {job.applicant_count !== undefined && (
          <div className="flex items-center gap-1.5 truncate text-slate-700">
            <Users className="w-3.5 h-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{job.applicant_count} applicants</span>
          </div>
        )}
      </div>

      {/* Skills (Max 4 to keep square clean) */}
      <div className="flex flex-wrap gap-1.5 mb-6 relative z-10 h-[26px] overflow-hidden">
        {job.skills?.slice(0, 4).map((skill, index) => (
          <span key={index} className="px-2.5 py-1 rounded-md bg-slate-50 text-slate-500 text-[10px] font-bold border border-slate-200 truncate max-w-[14ch] uppercase tracking-wider">
            {skill}
          </span>
        ))}
        {job.skills?.length > 4 && (
          <span className="px-2.5 py-1 rounded-md bg-transparent text-[#14B8A6] text-[10px] font-black border border-[#14B8A6]/20 bg-[#14B8A6]/5">
            +{job.skills.length - 4}
          </span>
        )}
      </div>

      {/* Spacer to push button to the bottom so cards equal out */}
      <div className="flex-1" />

      {/* Button Row Full Width */}
      <div className="relative z-10 pt-4 border-t border-slate-100 mt-2">
        <Button
          className={cn(
            "w-full rounded-xl py-6 font-black uppercase tracking-widest text-[11px] hover:scale-[1.02] transition-transform shadow-lg",
            applied
              ? "bg-[#14B8A6]/20 text-[#14B8A6] border border-[#14B8A6]/30 shadow-none hover:bg-[#14B8A6]/30"
              : "bg-gradient-to-r from-[#F5A623] to-[#FFCA6A] hover:bg-gradient-to-r hover:from-[#e59b20] hover:to-[#ebbb60] text-[#0D1B2A] shadow-[#F5A623]/20"
          )}
          disabled={applying || (job.source_type !== "external" && applied)}
          onClick={(e) => {
            e.stopPropagation();
            handleApply();
          }}
        >
          {applying ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          {job.source_type === "external" ? "Apply External" : (applied ? "Applied" : "Apply Now")}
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
