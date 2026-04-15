import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Progress } from "@/components/ui/progress";
import {
  User,
  Briefcase,
  GraduationCap,
  MapPin,
  Phone,
  Mail,
  Building2,
  IndianRupee,
  Clock,
  Edit,
  CheckCircle,
  XCircle,
  TrendingUp,
} from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import { cn } from "@/lib/utils";

export function JobSeekerProfileSummary() {
  const { user } = useUser();
  const navigate = useNavigate();

  const profile = user?.profile || {};

  const displayProfile = {
    name: user?.name || "No name set",
    email: user?.email || "No email set",
    mobileNumber: profile.mobile_number || "No mobile set",
    currentLocation: profile.location || "No location set",
    skills: profile.skills || [],
    isFresher: profile.is_fresher || false,
    totalExperience: profile.experience_years || 0,
    relevantExperience: profile.relevant_experience || 0,
    currentCompany: profile.current_company || "",
    previousCompanies: profile.previous_companies || "",
    currentCTC: profile.current_ctc || 0,
    expectedCTC: profile.expected_ctc || 0,
    noticePeriod: profile.notice_period || "Not set",
    highestEducation: profile.education || "Not set",
    hasForm16: profile.has_form_16 || false,
    hasPF: profile.has_pf || false,
    hasCareerGaps: profile.has_career_gaps || false,
    isCurrentlyWorking: profile.is_currently_working ?? true,
    panNumber: profile.pan_number || ""
  };

  const InfoRow = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-2.5 py-1.5">
      <div className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center shrink-0 mt-0.5">
        <Icon className="w-3.5 h-3.5 text-muted-foreground" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{label}</p>
        <p className="text-sm font-semibold truncate mt-0.5">{value}</p>
      </div>
    </div>
  );

  const BooleanBadge = ({ value, yesLabel = "Yes", noLabel = "No" }) => (
    <Badge
      variant="outline"
      className={value ? "bg-success/10 text-success border-success/20" : "bg-muted text-muted-foreground"}
    >
      {value ? <CheckCircle className="w-3 h-3 mr-1" /> : <XCircle className="w-3 h-3 mr-1" />}
      {value ? yesLabel : noLabel}
    </Badge>
  );

  return (
    <div className="bg-card/50 backdrop-blur-sm rounded-[2rem] border border-border/50 overflow-hidden shadow-2xl shadow-primary/5 transition-all duration-500 hover:shadow-primary/10 group">
      {/* Gradient header */}
      <div className="bg-slate-50 border-b border-slate-200 p-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-200 via-transparent to-transparent"></div>
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center border border-slate-200 shadow-sm group-hover:scale-110 transition-transform duration-500">
              <User className="w-7 h-7 text-[#F5A623]" />
            </div>
            <div>
              <h3 className="font-display font-black text-slate-900 text-xl tracking-tight leading-tight uppercase">Talent Profile</h3>
              <p className="text-sm text-slate-600 font-medium">Elevate your visibility to recruiters</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-10 px-5 rounded-xl font-black text-[10px] uppercase tracking-widest bg-white text-slate-900 border-slate-200 hover:bg-slate-100 group/btn transition-all shadow-sm"
            onClick={() => navigate("/dashboard/profile")}
          >
            <Edit className="w-4 h-4 mr-2 group-hover/btn:rotate-12 transition-transform" />
            Optimize
          </Button>
        </div>
      </div>

      <div className="p-8 space-y-8">
        {/* Profile completion */}
        <div className="p-6 bg-secondary/30 rounded-2xl border border-border/50 relative overflow-hidden group/progress">
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -mr-12 -mt-12 blur-2xl group-hover/progress:bg-primary/10 transition-colors" />
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[1.5px]">Profile Readiness</span>
            </div>
            <span className={cn(
              "font-black text-2xl tabular-nums drop-shadow-sm",
              (user?.profileCompletion || 0) >= 90 ? "text-emerald-500" : "text-amber-500"
            )}>{user?.profileCompletion || 0}%</span>
          </div>
          <div className="h-2.5 bg-background rounded-full overflow-hidden border border-border/50 p-0.5">
            <div
              className="h-full bg-gradient-to-r from-[#F5A623] to-[#14B8A6] rounded-full transition-all duration-1000 ease-out shadow-sm"
              style={{ width: `${user?.profileCompletion || 0}%` }}
            />
          </div>
        </div>

        {/* Contact info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <InfoRow icon={User} label="Full Identity" value={displayProfile.name} />
          <InfoRow icon={Mail} label="Secure Email" value={displayProfile.email} />
          <InfoRow icon={Phone} label="Direct Contact" value={displayProfile.mobileNumber} />
          <InfoRow icon={MapPin} label="Base Location" value={displayProfile.currentLocation} />
        </div>

        {/* Skills */}
        <div className="space-y-3">
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[2px]">Expertise Tags</p>
          <div className="flex flex-wrap gap-2.5">
            {displayProfile.skills.length > 0 ? (
              displayProfile.skills.map((skill) => (
                <Badge key={skill} variant="secondary" className="px-3 py-1.5 rounded-xl bg-primary/5 text-primary border-primary/10 font-bold hover:bg-primary hover:text-white transition-all cursor-default">
                  {skill}
                </Badge>
              ))
            ) : (
              <div className="flex items-center gap-2 text-xs text-muted-foreground italic bg-secondary/30 px-4 py-2 rounded-xl border border-dashed border-border/50">
                <XCircle className="w-3 h-3" /> No skills listed yet
              </div>
            )}
          </div>
        </div>

        {/* Work details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8 border-t border-border/50">
          <InfoRow
            icon={Briefcase}
            label="Industry Tenure"
            value={displayProfile.isFresher ? "Fresher / Entry Level" : `${displayProfile.totalExperience} Years (${displayProfile.relevantExperience} Relevant)`}
          />
          <InfoRow icon={Building2} label="Current Ecosystem" value={displayProfile.currentCompany || "Open to Opportunities"} />
          <InfoRow icon={IndianRupee} label="Expected Valuation" value={`${displayProfile.expectedCTC} LPA`} />
          <InfoRow icon={Clock} label="Availability Window" value={displayProfile.noticePeriod} />
        </div>

        {/* Status badges */}
        <div className="pt-8 border-t border-border/50">
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[2px] mb-4">Verification Status</p>
          <div className="flex flex-wrap gap-3">
            <BooleanBadge value={displayProfile.hasForm16} yesLabel="Verified Form 16" noLabel="Pending Form 16" />
            <BooleanBadge value={displayProfile.hasPF} yesLabel="Active PF Benefit" noLabel="No Active PF" />
            <BooleanBadge value={displayProfile.isCurrentlyWorking} yesLabel="Currently Engaged" noLabel="Available Immediately" />
            <BooleanBadge value={!displayProfile.hasCareerGaps} yesLabel="Continuous Career" noLabel="Documented Gaps" />
          </div>
        </div>
      </div>
    </div>
  );
}
