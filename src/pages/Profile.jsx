import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { useUser } from "@/contexts/UserContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { JobSeekerProfileForm } from "@/components/dashboard/JobSeekerProfileForm";
import { StudentProfileForm } from "@/components/dashboard/StudentProfileForm";
import {
  User, MapPin, Mail, Calendar, Briefcase, Edit,
  Upload, Download, Github, Linkedin, Globe,
  CheckCircle2, Zap, Loader2, BookOpen, Star,
  AlertCircle, ChevronRight, FileText
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

// ─── Small reusable info row ─────────────────────────────────────────────────
const InfoRow = ({ icon: Icon, label, value, colorClass = "text-[#F5A623] bg-[#F5A623]/10" }) => (
  <div className="flex items-center gap-4 py-3 border-b border-slate-200 last:border-0 group">
    <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105", colorClass)}>
      <Icon className="w-4.5 h-4.5" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-[10px] text-slate-900/40 font-bold uppercase tracking-wider mb-0.5">{label}</p>
      <p className="text-[13px] font-semibold text-slate-900/90 truncate">{value || <span className="text-slate-900/30 italic font-medium">Not set</span>}</p>
    </div>
  </div>
);

// ─── Milestone chip ───────────────────────────────────────────────────────────
const Milestone = ({ label, done, action }) => (
  <button
    onClick={action}
    className={cn(
      "flex items-center gap-3 px-4 py-3.5 rounded-2xl border text-sm font-semibold transition-all w-full text-left group",
      done
        ? "bg-[#14B8A6]/10 border-[#14B8A6]/30 text-[#14B8A6] shadow-[0_4px_12px_rgba(20,184,166,0.1)]"
        : "bg-slate-50 border-slate-200 text-slate-900/40 hover:border-[#F5A623]/30 hover:text-[#F5A623] hover:bg-slate-50"
    )}
  >
    <span className={cn(
      "w-6 h-6 rounded-full flex items-center justify-center shrink-0 shadow-inner",
      done ? "bg-[#14B8A6] text-[#0D1B2A]" : "bg-white/10 text-slate-900/30 group-hover:bg-[#F5A623]/20 group-hover:text-[#F5A623]"
    )}>
      {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <div className="w-1.5 h-1.5 rounded-full bg-current" />}
    </span>
    <span className="flex-1 truncate">{label}</span>
    {!done && <ChevronRight className="w-4 h-4 opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />}
  </button>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const Profile = () => {
  const { user, refreshUser } = useUser();
  const navigate = useNavigate();
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (user?.role === "admin") navigate("/dashboard");
  }, [user, navigate]);

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.includes("pdf") && !file.type.includes("msword") && !file.type.includes("officedocument")) {
      toast.error("Please upload a PDF or Word document");
      return;
    }
    setIsUploading(true);
    try {
      const result = await api.uploadResume(file);
      await refreshUser();
      const friendlyNames = {
        skills: "Skills", experience_years: "Experience", education: "Education",
        full_name: "Full Name", mobile: "Phone", location: "Location",
        certifications: "Certifications", current_company: "Current Company",
        headline: "Headline", bio: "Summary", linkedin_url: "LinkedIn", portfolio_url: "Portfolio",
      };
      const seen = new Set();
      const labels = (result.updated_fields || [])
        .map((f) => friendlyNames[f])
        .filter((label) => label && !seen.has(label) && seen.add(label));
      toast.success(labels.length > 0 ? `Resume uploaded! Auto-filled: ${labels.join(", ")}` : "Resume uploaded successfully!");
    } catch (err) {
      toast.error("Failed to upload resume");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownload = () => {
    if (user?.profile?.resume_url) {
      const url = user.profile.resume_url.startsWith("http")
        ? user.profile.resume_url
        : `${import.meta.env.VITE_API_URL || "http://localhost:8000"}${user.profile.resume_url}`;
      window.open(url, "_blank");
    } else {
      toast.error("No resume uploaded yet");
    }
  };

  const isResumeUploaded = !!user?.profile?.resume_url;
  const profileCompletion = user?.profileCompletion || 0;

  if (!user) return null;

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto pb-12 space-y-6 animate-fade-in">

        {/* ── Incomplete profile alert ───────────────────────────────── */}
        {profileCompletion < 90 && (user?.role === "student" || user?.role === "jobseeker") && (
          <div className="flex items-center gap-4 p-5 rounded-2xl bg-[#F5A623]/10 border border-[#F5A623]/25 shadow-[0_4px_24px_rgba(245,166,35,0.08)]">
            <div className="w-10 h-10 rounded-full bg-[#F5A623]/20 flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5 text-[#F5A623]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[#F5A623] font-bold text-sm tracking-tight">Profile Incomplete ({profileCompletion}%)</p>
              <p className="text-[12px] text-[#F5A623]/70 font-medium">Complete your profile to 90%+ to unlock AI-powered job matching and recruiter visibility.</p>
            </div>
            <Progress value={profileCompletion} className="w-32 h-2 hidden sm:block [&>div]:bg-[#F5A623] bg-white/10" />
            <Button onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })} className="hidden sm:flex bg-[#F5A623] text-[#0D1B2A] hover:bg-[#FFCA6A] rounded-xl font-bold text-xs h-9 px-4">
              Complete Now
            </Button>
          </div>
        )}

        <input type="file" ref={fileInputRef} className="hidden" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} />

        {/* ── Top grid: Hero card + Quick Info ──────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Hero Card */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xl relative">
            {/* Ambient Background Glows */}
            <div className="absolute top-0 right-0 w-96 h-64 bg-[#14B8A6] opacity-[0.05] rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#F5A623] opacity-[0.05] rounded-full blur-[80px] pointer-events-none" />

            {/* Cover Banner */}
            <div className="h-36 relative overflow-hidden" style={{
              background: "linear-gradient(135deg, rgba(13, 27, 42, 1) 0%, rgba(20, 184, 166, 0.4) 50%, rgba(245, 166, 35, 0.3) 100%)"
            }}>
              <div className="absolute inset-0 opacity-20"
                style={{ backgroundImage: "linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)", backgroundSize: "30px 30px" }} />
              <div className="absolute inset-0 bg-gradient-to-t from-white to-transparent" />
            </div>

            <div className="px-8 pb-8 relative z-10">
              {/* Avatar row */}
              <div className="flex flex-col sm:flex-row sm:items-end gap-5 -mt-14 mb-6">
                <div className="relative group w-fit">
                  <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-white to-[#F8FAFC] border-[4px] border-white flex items-center justify-center shadow-2xl shadow-[#0D1B2A]/10 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-tr from-[#14B8A6]/20 to-[#F5A623]/20" />
                    <User className="w-12 h-12 text-[#F5A623]/80 relative z-10 drop-shadow-sm" />
                  </div>
                  <button className="absolute -bottom-1 -right-1 w-9 h-9 rounded-xl bg-[#F5A623] text-slate-900 flex items-center justify-center shadow-lg shadow-[#F5A623]/30 hover:scale-110 hover:-translate-y-1 transition-all border-[3px] border-white">
                    <Edit className="w-4 h-4 font-black" />
                  </button>
                </div>

                <div className="flex-1 min-w-0 pb-2">
                  <div className="flex items-center gap-3 flex-wrap mb-1">
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                      {user.profile?.full_name || user.name}{user.profile?.last_name ? ` ${user.profile.last_name}` : ""}
                    </h1>
                    {profileCompletion >= 90 && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#14B8A6]/10 border border-[#14B8A6]/20 text-[#14B8A6] text-[10px] uppercase font-black tracking-widest shadow-[0_0_15px_rgba(20,184,166,0.2)]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verified Target
                      </span>
                    )}
                  </div>
                  <p className="text-[#14B8A6] text-sm font-semibold tracking-wide uppercase">
                    {user.profile?.headline || "Aspiring Professional"}
                  </p>
                </div>

                {/* Action buttons */}
                <div className="flex gap-3 pb-2 w-full sm:w-auto mt-4 sm:mt-0">
                  <Button
                    variant="outline"
                    className="flex-1 sm:flex-none gap-2 rounded-xl text-xs font-bold border-slate-200 hover:bg-slate-100 hover:text-slate-900 bg-transparent text-slate-900/70 h-11"
                    onClick={handleDownload}
                    disabled={!isResumeUploaded}
                  >
                    <Download className="w-4 h-4" />
                    Resume
                  </Button>
                  <Button className="flex-1 sm:flex-none gap-2 rounded-xl text-xs font-bold bg-[#F5A623] text-[#0D1B2A] hover:bg-[#FFCA6A] h-11 px-6 shadow-lg shadow-[#F5A623]/20">
                    <Edit className="w-4 h-4" /> Edit Focus
                  </Button>
                </div>
              </div>

              {/* Bio */}
              {user.profile?.bio && (
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 mb-6">
                  <p className="text-[13px] text-slate-900/60 leading-relaxed font-medium">
                    {user.profile.bio}
                  </p>
                </div>
              )}

              {/* Meta pills */}
              <div className="flex flex-wrap gap-2 text-xs font-semibold">
                {(user.profile?.location || user.location) && (
                  <Badge variant="secondary" className="bg-slate-100 text-slate-900/50 border-slate-200 px-3 py-1.5 gap-2 rounded-lg hover:bg-white/10 transition-colors">
                    <MapPin className="w-3.5 h-3.5 text-[#14B8A6]" />
                    {user.profile?.location || user.location}
                  </Badge>
                )}
                <Badge variant="secondary" className="bg-slate-100 text-slate-900/50 border-slate-200 px-3 py-1.5 gap-2 rounded-lg hover:bg-white/10 transition-colors">
                  <Mail className="w-3.5 h-3.5 text-[#F5A623]" />
                  {user.email}
                </Badge>
                {(user.profile?.experience_years || user.experience) > 0 && (
                  <Badge variant="secondary" className="bg-slate-100 text-slate-900/50 border-slate-200 px-3 py-1.5 gap-2 rounded-lg hover:bg-white/10 transition-colors">
                    <Briefcase className="w-3.5 h-3.5 text-[#14B8A6]" />
                    {user.profile?.experience_years || user.experience} yrs experience
                  </Badge>
                )}
                <Badge variant="secondary" className="bg-slate-100 text-slate-900/50 border-slate-200 px-3 py-1.5 gap-2 rounded-lg hover:bg-white/10 transition-colors">
                  <Calendar className="w-3.5 h-3.5 text-[#F5A623]" />
                  Joined {user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "Recently"}
                </Badge>
              </div>
            </div>
          </div>

          {/* Quick Info Sidebar Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xl relative overflow-hidden">
             {/* Subdued background blob */}
            <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-[#14B8A6]/5 rounded-full blur-[50px] pointer-events-none" />

            <h3 className="text-xs font-black text-slate-900/30 uppercase tracking-[0.2em] mb-5 flex items-center gap-2">
              <Star className="w-3.5 h-3.5 text-[#F5A623]" /> Identity Data
            </h3>
            <div className="space-y-1 relative z-10">
              <InfoRow icon={BookOpen} label="Education" value={user.profile?.education} colorClass="text-[#14B8A6] bg-[#14B8A6]/10" />
              <InfoRow icon={Briefcase} label="Current Company" value={user.profile?.current_company} colorClass="text-[#F5A623] bg-[#F5A623]/10" />
              <InfoRow icon={MapPin} label="Location" value={user.profile?.location || user.location} colorClass="text-[#14B8A6] bg-[#14B8A6]/10" />
              <InfoRow icon={Mail} label="Email" value={user.email} colorClass="text-[white] bg-slate-100 border border-slate-200" />
            </div>

            {/* Social links */}
            {(user.profile?.linkedin_url || user.profile?.portfolio_url) && (
              <div className="pt-5 mt-5 border-t border-slate-200 space-y-2.5 relative z-10">
                {user.profile?.linkedin_url && (
                  <a href={user.profile.linkedin_url.startsWith("http") ? user.profile.linkedin_url : `https://${user.profile.linkedin_url}`}
                    target="_blank" rel="noreferrer"
                    className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-[#0A66C2]/10 border border-slate-200 hover:border-[#0A66C2]/30 transition-all group text-sm">
                    <div className="w-8 h-8 rounded-lg bg-[#0A66C2] flex items-center justify-center shrink-0 shadow-lg shadow-[#0A66C2]/20">
                      <Linkedin className="w-4 h-4 text-slate-900" />
                    </div>
                    <span className="flex-1 text-slate-900/70 font-semibold text-xs truncate group-hover:text-slate-900 transition-colors">LinkedIn Profile</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-900/20 group-hover:text-slate-900 transition-colors group-hover:translate-x-1" />
                  </a>
                )}
                {user.profile?.portfolio_url && (
                  <a href={user.profile.portfolio_url.startsWith("http") ? user.profile.portfolio_url : `https://${user.profile.portfolio_url}`}
                    target="_blank" rel="noreferrer"
                    className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-[#F5A623]/10 border border-slate-200 hover:border-[#F5A623]/30 transition-all group text-sm">
                    <div className="w-8 h-8 rounded-lg bg-[#F5A623] flex items-center justify-center shrink-0 shadow-lg shadow-[#F5A623]/20">
                      <Globe className="w-4 h-4 text-[#0D1B2A]" />
                    </div>
                    <span className="flex-1 text-slate-900/70 font-semibold text-xs truncate group-hover:text-slate-900 transition-colors">Personal Portfolio</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-900/20 group-hover:text-slate-900 transition-colors group-hover:translate-x-1" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ── Profile Completion Card ────────────────────────────────── */}
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xl relative overflow-hidden">
          {/* Subtle line decoration */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#14B8A6]/30 to-transparent opacity-50" />
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-6">
            <div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight mb-2 flex items-center gap-2">
                <Zap className="w-5 h-5 text-[#F5A623]" /> ATS Optimization Score
              </h3>
              <p className="text-[13px] text-slate-900/40 font-medium">Complete all milestones below to maximize your visibility to top recruiters.</p>
            </div>
            <div className="flex items-center gap-5 bg-slate-50 border border-slate-200 p-4 rounded-2xl md:min-w-[200px]">
              <div className="flex-1 relative">
                <Progress value={profileCompletion} className="h-2.5 bg-slate-200 [&>div]:bg-gradient-to-r [&>div]:from-[#14B8A6] [&>div]:to-[#F5A623] w-full shadow-inner" />
              </div>
              <div className="text-right shrink-0">
                <span className="text-2xl font-black text-slate-900">{profileCompletion}%</span>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <Milestone label="Add Experience" done={!!(user.profile?.experience_years || user.experience)} />
            <Milestone label="Add Education" done={!!user.profile?.education} />
            <Milestone
              label={isResumeUploaded ? "Resume Synced" : "Upload Resume (PDF/Doc)"}
              done={isResumeUploaded}
              action={() => fileInputRef.current?.click()}
            />
            <Milestone label="Add Social Links" done={!!(user.profile?.portfolio_url || user.profile?.linkedin_url)} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* ── Skills Card ────────────────────────────────────────────── */}
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xl relative overflow-hidden h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-black text-slate-900 tracking-tight">Neural Skill Graph</h3>
                <p className="text-[12px] text-slate-900/40 font-medium mt-1">AI-extracted technical and soft skills</p>
              </div>
              <Button variant="outline" size="sm" className="gap-2 rounded-xl text-xs font-bold border-slate-200 bg-slate-100 text-slate-900/50 hover:bg-white/10 hover:text-slate-900">
                <Edit className="w-3.5 h-3.5" /> Modify
              </Button>
            </div>

            {user.profile?.skills?.length > 0 ? (
              <div className="flex flex-wrap gap-2.5 mb-6">
                {user.profile.skills.map((skill, i) => (
                  <span key={i} className="px-3.5 py-1.5 rounded-lg bg-[#F5A623]/10 border border-[#F5A623]/20 text-[#F5A623] font-bold text-xs uppercase tracking-wider backdrop-blur-sm cursor-default hover:bg-[#F5A623]/20 transition-colors">
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-8 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-white/[0.01] mb-6 flex-1">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
                  <Zap className="w-5 h-5 text-slate-900/20" />
                </div>
                <p className="text-sm font-bold text-slate-900/50">Neural graph uninitialized</p>
                <p className="text-xs text-slate-900/30 mt-1 font-medium max-w-[200px]">Upload your resume or add roles to auto-seed your skill matrix.</p>
              </div>
            )}

            {/* AI suggestions */}
            <div className="mt-auto pt-6 border-t border-slate-200">
              <p className="text-[10px] font-black uppercase tracking-[0.15em] text-[#14B8A6] mb-3 flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5" /> High-Value Adjacencies
              </p>
              <div className="flex flex-wrap gap-2">
                {["Docker", "Kubernetes", "GraphQL", "Next.js", "Redis"].map((skill, i) => (
                  <button key={i}
                    className="px-3 py-1.5 text-xs rounded-lg border border-dashed border-slate-200 text-slate-900/40 hover:bg-white/10 hover:text-slate-900 hover:border-white/30 transition-all font-semibold cursor-pointer">
                    + {skill}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ── Resume Card ────────────────────────────────────────────── */}
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xl relative overflow-hidden h-full flex flex-col">
            <h3 className="text-lg font-black text-slate-900 tracking-tight mb-1">Resume Pipeline</h3>
            <p className="text-[12px] text-slate-900/40 font-medium mb-6">Master document for AI matching and auto-fill processing.</p>

            {isResumeUploaded ? (
              <div className="flex items-center gap-4 p-5 rounded-2xl bg-[#14B8A6]/5 border border-[#14B8A6]/20 mb-6 relative overflow-hidden group">
                <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-[#14B8A6]/10 to-transparent pointer-events-none" />
                <div className="w-12 h-12 rounded-xl bg-[#14B8A6]/15 flex items-center justify-center relative z-10 border border-[#14B8A6]/20 shadow-inner">
                  <FileText className="w-5 h-5 text-[#14B8A6]" />
                </div>
                <div className="flex-1 min-w-0 relative z-10">
                  <p className="text-sm font-bold text-[#14B8A6]">Neural Network Synced</p>
                  <p className="text-[11px] text-[#14B8A6]/60 truncate font-semibold mt-0.5">{user?.profile?.resume_name || "Parsed_Document.pdf"}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={handleDownload} className="text-[#14B8A6] hover:text-[#14B8A6] hover:bg-[#14B8A6]/10 rounded-lg relative z-10 font-bold border border-[#14B8A6]/20">
                  Preview
                </Button>
              </div>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-white/[0.01] mb-6">
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
                        <FileText className="w-5 h-5 text-slate-900/20" />
                    </div>
                <p className="text-sm font-bold text-slate-900/50">No resume in pipeline</p>
              </div>
            )}

            <div className="flex gap-3 mt-auto">
              <Button
                variant="outline"
                className={cn("flex-1 h-12 gap-2 rounded-xl font-bold border-slate-200", isResumeUploaded ? "bg-slate-100 text-slate-900 hover:bg-white/10" : "bg-[#F5A623] text-[#0D1B2A] hover:bg-[#FFCA6A] border-transparent shadow-[#F5A623]/20 shadow-lg")}
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
              >
                {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                {isResumeUploaded ? "Replace Resume" : "Upload PDF/DOC"}
              </Button>
              {isResumeUploaded && (
                <Button variant="outline" className="h-12 gap-2 rounded-xl font-bold bg-slate-100 text-slate-900 border-slate-200 hover:bg-white/10" onClick={handleDownload}>
                  <Download className="w-4 h-4 bg-white/10 rounded" /> Save
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* ── Role-specific profile form ─────────────────────────────── */}
        <div className="pt-6">
          {user.role === "jobseeker" && <JobSeekerProfileForm />}
          {user.role === "student" && <StudentProfileForm />}
        </div>

      </div>
    </DashboardLayout>
  );
};

export default Profile;
