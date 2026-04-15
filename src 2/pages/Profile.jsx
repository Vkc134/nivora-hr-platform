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
const InfoRow = ({ icon: Icon, label, value, color = "text-primary" }) => (
  <div className="flex items-center gap-3 py-2.5 border-b border-border/40 last:border-0">
    <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center bg-secondary/60 shrink-0", color)}>
      <Icon className="w-4 h-4" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-[11px] text-muted-foreground font-medium">{label}</p>
      <p className="text-sm font-semibold text-foreground truncate">{value || <span className="text-muted-foreground/50 italic font-normal">Not set</span>}</p>
    </div>
  </div>
);

// ─── Milestone chip ───────────────────────────────────────────────────────────
const Milestone = ({ label, done, action }) => (
  <button
    onClick={action}
    className={cn(
      "flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all w-full text-left",
      done
        ? "bg-green-500/8 border-green-500/20 text-green-600 dark:text-green-400"
        : "bg-secondary/40 border-border/50 text-muted-foreground hover:border-primary/30 hover:text-primary"
    )}
  >
    <span className={cn(
      "w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold",
      done ? "bg-green-500 text-white" : "bg-muted text-muted-foreground"
    )}>
      {done ? <CheckCircle2 className="w-3 h-3" /> : "·"}
    </span>
    <span className="flex-1">{label}</span>
    {!done && <ChevronRight className="w-3.5 h-3.5 opacity-40" />}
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
      <div className="max-w-5xl mx-auto pb-12 space-y-6 animate-fade-in">

        {/* ── Incomplete profile alert ───────────────────────────────── */}
        {profileCompletion < 90 && (user?.role === "student" || user?.role === "jobseeker") && (
          <div className="flex items-center gap-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/25">
            <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
            <p className="text-sm text-amber-600 dark:text-amber-400 font-medium flex-1">
              Your profile is <strong>{profileCompletion}%</strong> complete. Complete it to unlock AI-powered job matches.
            </p>
            <Progress value={profileCompletion} className="w-24 h-2 hidden sm:block" />
            <span className="text-sm font-bold text-amber-600 dark:text-amber-400">{profileCompletion}%</span>
          </div>
        )}

        <input type="file" ref={fileInputRef} className="hidden" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} />

        {/* ── Top grid: Hero card + Quick Info ──────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Hero Card */}
          <div className="lg:col-span-2 bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
            {/* Cover Banner */}
            <div className="h-28 relative" style={{
              background: "linear-gradient(135deg, hsl(38 91% 55% / 0.8), hsl(173 100% 42% / 0.6), hsl(217 55% 18%))"
            }}>
              <div className="absolute inset-0 opacity-30"
                style={{ backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.15) 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
            </div>

            <div className="px-6 pb-6">
              {/* Avatar row */}
              <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12 mb-5">
                <div className="relative group w-fit">
                  <div className="w-20 h-20 rounded-2xl bg-secondary border-4 border-card flex items-center justify-center shadow-lg">
                    <User className="w-9 h-9 text-muted-foreground/40" />
                  </div>
                  <button className="absolute -bottom-1 -right-1 w-7 h-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shadow-md hover:scale-110 transition-transform border-2 border-card">
                    <Edit className="w-3 h-3" />
                  </button>
                </div>

                <div className="flex-1 min-w-0 pb-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-2xl font-bold text-foreground">
                      {user.profile?.full_name || user.name}{user.profile?.last_name ? ` ${user.profile.last_name}` : ""}
                    </h1>
                    {profileCompletion >= 90 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-500/10 border border-green-500/20 text-green-600 text-xs font-semibold">
                        <CheckCircle2 className="w-3 h-3" /> Verified
                      </span>
                    )}
                  </div>
                  <p className="text-muted-foreground text-sm mt-0.5">
                    {user.profile?.headline || "Aspiring Professional"}
                  </p>
                </div>

                {/* Action buttons */}
                <div className="flex gap-2 pb-1">
                  <Button
                    variant="outline" size="sm"
                    className="gap-2 rounded-xl text-sm"
                    onClick={handleDownload}
                    disabled={!isResumeUploaded}
                  >
                    <Download className="w-4 h-4" />
                    Resume
                  </Button>
                  <Button size="sm" className="gap-2 rounded-xl text-sm">
                    <Edit className="w-4 h-4" /> Edit Profile
                  </Button>
                </div>
              </div>

              {/* Bio */}
              {user.profile?.bio && (
                <p className="text-sm text-muted-foreground leading-relaxed mb-5 border-t border-border/40 pt-4">
                  {user.profile.bio}
                </p>
              )}

              {/* Meta pills */}
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                {(user.profile?.location || user.location) && (
                  <span className="flex items-center gap-1.5 bg-secondary/50 px-3 py-1.5 rounded-lg">
                    <MapPin className="w-3.5 h-3.5 text-primary" />
                    {user.profile?.location || user.location}
                  </span>
                )}
                <span className="flex items-center gap-1.5 bg-secondary/50 px-3 py-1.5 rounded-lg">
                  <Mail className="w-3.5 h-3.5 text-primary" />
                  {user.email}
                </span>
                {(user.profile?.experience_years || user.experience) > 0 && (
                  <span className="flex items-center gap-1.5 bg-secondary/50 px-3 py-1.5 rounded-lg">
                    <Briefcase className="w-3.5 h-3.5 text-primary" />
                    {user.profile?.experience_years || user.experience} yrs experience
                  </span>
                )}
                <span className="flex items-center gap-1.5 bg-secondary/50 px-3 py-1.5 rounded-lg">
                  <Calendar className="w-3.5 h-3.5 text-primary" />
                  Joined {user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "Recently"}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Info Sidebar Card */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-sm space-y-1">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Star className="w-4 h-4 text-primary" /> Quick Info
            </h3>
            <InfoRow icon={BookOpen} label="Education" value={user.profile?.education} />
            <InfoRow icon={Briefcase} label="Current Company" value={user.profile?.current_company} />
            <InfoRow icon={MapPin} label="Location" value={user.profile?.location || user.location} />
            <InfoRow icon={Mail} label="Email" value={user.email} />

            {/* Social links */}
            <div className="pt-3 space-y-2">
              {user.profile?.linkedin_url && (
                <a href={user.profile.linkedin_url.startsWith("http") ? user.profile.linkedin_url : `https://${user.profile.linkedin_url}`}
                  target="_blank" rel="noreferrer"
                  className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-secondary/50 border border-border/40 hover:border-primary/20 transition-all group text-sm">
                  <div className="w-8 h-8 rounded-lg bg-[#0A66C2]/10 flex items-center justify-center">
                    <Linkedin className="w-4 h-4 text-[#0A66C2]" />
                  </div>
                  <span className="flex-1 text-muted-foreground font-medium truncate">LinkedIn</span>
                  <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/40 group-hover:text-primary transition-colors" />
                </a>
              )}
              {user.profile?.portfolio_url && (
                <a href={user.profile.portfolio_url.startsWith("http") ? user.profile.portfolio_url : `https://${user.profile.portfolio_url}`}
                  target="_blank" rel="noreferrer"
                  className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-secondary/50 border border-border/40 hover:border-primary/20 transition-all group text-sm">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Globe className="w-4 h-4 text-primary" />
                  </div>
                  <span className="flex-1 text-muted-foreground font-medium truncate">Portfolio</span>
                  <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/40 group-hover:text-primary transition-colors" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* ── Profile Completion Card ────────────────────────────────── */}
        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-foreground">Profile Completion</h3>
              <p className="text-sm text-muted-foreground">Complete all steps to improve your job match score</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-primary">{profileCompletion}%</span>
              <p className="text-xs text-muted-foreground">
                {profileCompletion >= 90 ? "✅ Complete" : "In Progress"}
              </p>
            </div>
          </div>
          <Progress value={profileCompletion} className="h-2 mb-5" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <Milestone label="Add Experience" done={!!(user.profile?.experience_years || user.experience)} />
            <Milestone label="Add Education" done={!!user.profile?.education} />
            <Milestone
              label={isResumeUploaded ? "Resume Uploaded ✓" : "Upload Resume"}
              done={isResumeUploaded}
              action={() => fileInputRef.current?.click()}
            />
            <Milestone label="Add Social Links" done={!!(user.profile?.portfolio_url || user.profile?.linkedin_url)} />
          </div>
        </div>

        {/* ── Skills Card ────────────────────────────────────────────── */}
        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-foreground">Skills</h3>
              <p className="text-sm text-muted-foreground">Your technical and professional skills</p>
            </div>
            <Button variant="outline" size="sm" className="gap-2 rounded-xl text-xs">
              <Edit className="w-3.5 h-3.5" /> Edit
            </Button>
          </div>

          {user.profile?.skills?.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {user.profile.skills.map((skill, i) => (
                <Badge key={i} className="px-3 py-1 rounded-lg bg-primary/10 text-primary border-primary/20 font-medium text-sm hover:bg-primary hover:text-primary-foreground transition-colors cursor-default">
                  {skill}
                </Badge>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center border border-dashed border-border/50 rounded-xl bg-secondary/20">
              <Zap className="w-8 h-8 text-muted-foreground/30 mb-2" />
              <p className="text-sm text-muted-foreground">No skills added yet</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Upload your resume to auto-detect skills</p>
            </div>
          )}

          {/* AI suggestions */}
          <div className="mt-4 pt-4 border-t border-border/40">
            <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-primary" /> Suggested skills based on your profile
            </p>
            <div className="flex flex-wrap gap-2">
              {["Docker", "Kubernetes", "GraphQL", "Next.js"].map((skill, i) => (
                <button key={i}
                  className="px-3 py-1 text-xs rounded-lg border border-dashed border-primary/30 text-primary/70 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all font-medium">
                  + {skill}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Resume Card ────────────────────────────────────────────── */}
        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
          <h3 className="text-base font-semibold text-foreground mb-1">Resume / CV</h3>
          <p className="text-sm text-muted-foreground mb-5">Upload your resume for AI analysis and auto-fill your profile</p>

          {isResumeUploaded ? (
            <div className="flex items-center gap-4 p-4 rounded-xl bg-green-500/5 border border-green-500/20 mb-4">
              <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                <FileText className="w-5 h-5 text-green-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-green-600 dark:text-green-400">Resume uploaded</p>
                <p className="text-xs text-muted-foreground truncate">{user?.profile?.resume_name || "resume.pdf"}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={handleDownload} className="text-green-600 hover:text-green-700 hover:bg-green-500/10 rounded-lg">
                View
              </Button>
            </div>
          ) : null}

          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1 h-11 gap-2 rounded-xl"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
            >
              {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              {isResumeUploaded ? "Update Resume" : "Upload Resume"}
            </Button>
            {isResumeUploaded && (
              <Button variant="outline" className="h-11 gap-2 rounded-xl" onClick={handleDownload}>
                <Download className="w-4 h-4" /> Download
              </Button>
            )}
          </div>
        </div>

        {/* ── Role-specific profile form ─────────────────────────────── */}
        <div>
          {user.role === "jobseeker" && <JobSeekerProfileForm />}
          {user.role === "student" && <StudentProfileForm />}
        </div>

      </div>
    </DashboardLayout>
  );
};

export default Profile;
