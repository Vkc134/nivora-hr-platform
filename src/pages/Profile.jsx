import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { useUser } from "@/contexts/UserContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { JobSeekerProfileForm } from "@/components/dashboard/JobSeekerProfileForm";
import { StudentProfileForm } from "@/components/dashboard/StudentProfileForm";
import {
  User,
  MapPin,
  Mail,
  Calendar,
  Briefcase,
  Edit,
  Upload,
  Download,
  Github,
  Linkedin,
  Globe,
  CheckCircle,
  Zap,
  Loader2
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

const Profile = () => {
  const { user, refreshUser } = useUser();
  const navigate = useNavigate();
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (user?.role === "admin") {
      navigate("/dashboard");
    }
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

      const updatedFields = result.updated_fields || [];
      const friendlyNames = {
        skills: "Skills",
        experience_years: "Experience",
        education: "Education",
        full_name: "Full Name",
        last_name: "Last Name",
        mobile: "Phone",
        mobile_number: "Phone",
        location: "Location",
        certifications: "Certifications",
        current_company: "Current Company",
        previous_companies: "Work History",
        headline: "Headline",
        bio: "Summary",
        linkedin_url: "LinkedIn",
        portfolio_url: "Portfolio",
      };

      const seen = new Set();
      const labels = updatedFields
        .map((f) => friendlyNames[f])
        .filter((label) => label && !seen.has(label) && seen.add(label));

      if (labels.length > 0) {
        toast.success(`Resume uploaded! Auto-filled: ${labels.join(", ")}`);
      } else {
        toast.success("Resume uploaded successfully!");
      }
    } catch (err) {
      toast.error("Failed to upload resume");
      console.error(err);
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

  return (
    <DashboardLayout>
      {user && (
        <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-12">
          {/* Completion Warning Banner */}
          {profileCompletion < 90 && (user?.role === "student" || user?.role === "jobseeker") && (
            <div className="bg-gradient-to-r from-amber-500/10 to-amber-500/5 border border-amber-500/20 rounded-2xl p-6 flex items-center gap-6 shadow-xl shadow-amber-500/5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-amber-500/10 transition-colors" />
              <div className="w-14 h-14 rounded-2xl bg-amber-500/20 flex items-center justify-center shrink-0 border border-amber-500/20 shadow-inner">
                <Zap className="w-7 h-7 text-amber-600 animate-pulse" />
              </div>
              <div className="flex-1">
                <h4 className="font-black text-amber-900 uppercase tracking-wider text-xs mb-1">Boost Your Visibility</h4>
                <p className="text-sm text-amber-800/80 font-medium leading-relaxed">
                  Complete your profile beyond <span className="font-black">90%</span> to unlock AI-powered job matches and premium dashboard perks. You're almost there!
                </p>
              </div>
              <div className="hidden md:block min-w-[140px]">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-black text-amber-800 tracking-widest uppercase">Progress</span>
                  <span className="text-[10px] font-black text-amber-800">{profileCompletion}%</span>
                </div>
                <div className="w-full h-2.5 bg-amber-200/50 rounded-full overflow-hidden border border-amber-500/10">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-amber-600 shadow-lg transition-all duration-1000 ease-out"
                    style={{ width: `${profileCompletion}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept=".pdf,.doc,.docx"
            onChange={handleResumeUpload}
          />

          {/* Header Card */}
          <div className="bg-card/50 backdrop-blur-sm rounded-[2.5rem] border border-border/50 overflow-hidden shadow-2xl shadow-primary/5">
            {/* Cover */}
            <div className="h-48 bg-gradient-ai relative overflow-hidden">
              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
              <Button
                variant="glass"
                size="sm"
                className="absolute top-6 right-6 h-10 px-4 rounded-xl font-black text-[10px] uppercase tracking-widest backdrop-blur-md border-white/20 hover:bg-white/10"
              >
                <Edit className="w-4 h-4 mr-2" /> Change Cover
              </Button>
            </div>

            {/* Profile Info */}
            <div className="px-8 pb-8">
              <div className="flex flex-col sm:flex-row sm:items-end gap-6 -mt-16 mb-8">
                {/* Avatar */}
                <div className="relative group">
                  <div className="w-36 h-36 rounded-[2.5rem] bg-secondary/80 backdrop-blur-md border-[6px] border-card flex items-center justify-center shadow-2xl transition-transform group-hover:scale-[1.02] duration-300">
                    <User className="w-16 h-16 text-muted-foreground/40" />
                  </div>
                  <button className="absolute bottom-2 right-2 w-10 h-10 rounded-2xl bg-primary text-white flex items-center justify-center shadow-xl shadow-primary/30 hover:bg-primary/90 transition-all hover:scale-110 active:scale-95 border-4 border-card">
                    <Edit className="w-4 h-4" />
                  </button>
                </div>

                {/* Name & Headline */}
                <div className="flex-1 min-w-0 pb-2">
                  <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-foreground truncate">
                    {user.profile?.full_name || user.name} <span className="text-primary">{user.profile?.last_name || ""}</span>
                  </h1>
                  <p className="text-lg text-muted-foreground font-medium mt-1 leading-tight flex items-center gap-2">
                    {user.profile?.headline || user.headline || "Aspiring Professional"}
                    {profileCompletion >= 90 && <CheckCircle className="w-5 h-5 text-emerald-500" />}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pb-2">
                  <Button
                    variant="outline"
                    className="h-12 px-6 rounded-xl font-black text-xs uppercase tracking-widest gap-2 bg-background/50 border-border/50 hover:bg-secondary/50 transition-all font-bold"
                    onClick={handleDownload}
                    disabled={!isResumeUploaded}
                  >
                    <Download className="w-4 h-4" />
                    {isResumeUploaded ? "Resume" : "No Resume"}
                  </Button>
                  <Button className="h-12 px-8 rounded-xl font-black text-xs uppercase tracking-widest gap-2 shadow-xl shadow-primary/20 hover:shadow-primary/30 transition-all font-bold">
                    <Edit className="w-4 h-4" />
                    Edit
                  </Button>
                </div>
              </div>

              {/* Meta */}
              <div className="flex flex-wrap gap-6 text-sm text-muted-foreground pt-6 border-t border-border/50">
                <div className="flex items-center gap-2 font-black uppercase tracking-wider text-[10px]">
                  <div className="w-8 h-8 rounded-xl bg-secondary/50 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-primary" />
                  </div>
                  {user.profile?.location || user.location || "Location not set"}
                </div>
                <div className="flex items-center gap-2 font-black uppercase tracking-wider text-[10px]">
                  <div className="w-8 h-8 rounded-xl bg-secondary/50 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-primary" />
                  </div>
                  {user.email}
                </div>
                <div className="flex items-center gap-2 font-black uppercase tracking-wider text-[10px]">
                  <div className="w-8 h-8 rounded-xl bg-secondary/50 flex items-center justify-center shrink-0">
                    <Briefcase className="w-4 h-4 text-primary" />
                  </div>
                  {user.profile?.experience_years || user.experience || 0} Years Exp
                </div>
                <div className="flex items-center gap-2 font-black uppercase tracking-wider text-[10px]">
                  <div className="w-8 h-8 rounded-xl bg-secondary/50 flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4 text-primary" />
                  </div>
                  Joined {user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "Recently"}
                </div>
              </div>
            </div>
          </div>

          {/* Profile Completion */}
          <div className="bg-card/50 backdrop-blur-sm rounded-[2rem] border border-border/50 p-8 shadow-xl shadow-primary/5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
              <div>
                <h3 className="text-lg font-black uppercase tracking-widest text-foreground">Profile Achievement</h3>
                <p className="text-sm text-muted-foreground font-medium">Complete these milestones to verify your professional status.</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-4xl font-black text-primary drop-shadow-sm">{profileCompletion}%</span>
                <div className="w-px h-10 bg-border hidden md:block"></div>
                <div className="hidden md:block">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Status</p>
                  <Badge className={cn("px-2 py-0.5 rounded-md font-black text-[9px] uppercase tracking-wider", profileCompletion >= 90 ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-amber-500/10 text-amber-500 border-amber-500/20")}>
                    {profileCompletion >= 90 ? "COMPLETED" : "IN PROGRESS"}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="h-3 bg-secondary rounded-full overflow-hidden mb-8 border border-border/50 p-0.5">
              <div
                className="h-full bg-gradient-ai rounded-full transition-all duration-1000 ease-in-out shadow-[0_0_15px_rgba(var(--primary-rgb),0.4)]"
                style={{ width: `${profileCompletion}%` }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Experience", done: !!(user.profile?.experience_years || user.experience) },
                { label: "Education", done: !!user.profile?.education },
                { label: "Resume", done: isResumeUploaded, action: () => fileInputRef.current?.click() },
                { label: "Links", done: !!(user.profile?.portfolio_url || user.profile?.linkedin_url) }
              ].map((item, i) => (
                <div
                  key={i}
                  onClick={item.action}
                  className={cn(
                    "p-4 rounded-2xl border transition-all flex items-center gap-3 cursor-pointer",
                    item.done
                      ? "bg-emerald-500/[0.03] border-emerald-500/20 group hover:border-emerald-500/40 shadow-sm shadow-emerald-500/5"
                      : "bg-secondary/30 border-border/50 hover:border-primary/30"
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-inner",
                    item.done ? "bg-emerald-500/10 text-emerald-500" : "bg-muted text-muted-foreground/40"
                  )}>
                    {item.done ? <CheckCircle className="w-4 h-4" /> : <div className="w-1.5 h-1.5 rounded-full bg-current" />}
                  </div>
                  <span className={cn("text-[10px] font-black uppercase tracking-[1px]", item.done ? "text-emerald-700" : "text-muted-foreground")}>{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Profile Form based on role */}
          <div className="animate-fade-in-up" style={{ animationDelay: "100ms" }}>
            {user.role === "jobseeker" && <JobSeekerProfileForm />}
            {user.role === "student" && <StudentProfileForm />}
          </div>

          {/* Skills & Links for non-jobseekers */}
          {user.role !== "jobseeker" && (
            <div className="grid md:grid-cols-2 gap-8 animate-fade-in-up" style={{ animationDelay: "200ms" }}>
              {/* Skills */}
              <div className="bg-card/50 backdrop-blur-sm rounded-[2rem] border border-border/50 p-8 shadow-xl shadow-primary/5">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-base font-black uppercase tracking-widest text-foreground">Technical Arsenal</h3>
                  <Button variant="ghost" size="icon" className="w-9 h-9 rounded-xl hover:bg-secondary"><Edit className="w-4 h-4" /></Button>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {user.profile?.skills?.map((skill, i) => (
                    <Badge key={i} className="px-3 py-1.5 rounded-xl bg-primary/10 text-primary border-primary/20 font-bold hover:bg-primary transition-colors hover:text-white">
                      {skill}
                    </Badge>
                  ))}
                  {(!user.profile?.skills || user.profile.skills.length === 0) && (
                    <p className="text-sm text-muted-foreground italic font-medium">No skills showcased yet.</p>
                  )}
                </div>
                <div className="mt-8 p-6 bg-gradient-to-br from-primary/10 to-transparent rounded-[1.5rem] border border-primary/20 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -mr-12 -mt-12 blur-2xl group-hover:bg-primary/10 transition-colors" />
                  <div className="flex items-start gap-4 flex-col sm:flex-row">
                    <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center shrink-0 border border-primary/20">
                      <Zap className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-black uppercase tracking-wider text-primary mb-2">AI Smart Recommendations</p>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {["Docker", "Kubernetes", "GraphQL", "Next.js"].map((skill, i) => (
                          <Badge
                            key={i}
                            variant="outline"
                            className="px-2.5 py-1 rounded-lg cursor-pointer bg-white/50 border-primary/20 hover:bg-primary hover:text-white hover:border-primary transition-all text-xs font-bold"
                          >
                            + {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Links & Documents */}
              <div className="bg-card/50 backdrop-blur-sm rounded-[2rem] border border-border/50 p-8 shadow-xl shadow-primary/5">
                <h3 className="text-base font-black uppercase tracking-widest text-foreground mb-6">Digital Footprint</h3>
                <div className="space-y-4">
                  {user.profile?.linkedin_url && (
                    <a href={user.profile.linkedin_url.startsWith("http") ? user.profile.linkedin_url : `https://${user.profile.linkedin_url}`} target="_blank" rel="noreferrer" className="flex items-center gap-4 p-4 rounded-2xl bg-secondary/30 hover:bg-secondary/50 border border-border/50 transition-all group">
                      <div className="w-10 h-10 rounded-xl bg-[#0A66C2]/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                        <Linkedin className="w-5 h-5 text-[#0A66C2]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-0.5">LinkedIn Profile</p>
                        <p className="text-sm font-bold truncate text-foreground">{user.profile.linkedin_url}</p>
                      </div>
                    </a>
                  )}
                  {user.profile?.portfolio_url && (
                    <a href={user.profile.portfolio_url.startsWith("http") ? user.profile.portfolio_url : `https://${user.profile.portfolio_url}`} target="_blank" rel="noreferrer" className="flex items-center gap-4 p-4 rounded-2xl bg-secondary/30 hover:bg-secondary/50 border border-border/50 transition-all group">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                        <Globe className="w-5 h-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-0.5">Portfolio Website</p>
                        <p className="text-sm font-bold truncate text-foreground">{user.profile.portfolio_url}</p>
                      </div>
                    </a>
                  )}
                  {!user.profile?.linkedin_url && !user.profile?.portfolio_url && (
                    <div className="flex flex-col items-center justify-center py-4 bg-secondary/20 rounded-2xl border border-dashed border-border/50 text-center">
                      <Globe className="w-8 h-8 text-muted-foreground/20 mb-2" />
                      <p className="text-xs text-muted-foreground font-medium italic px-4">Display your professional links to attract top recruiters.</p>
                    </div>
                  )}
                </div>
                <div className="mt-8">
                  <Button
                    variant="outline"
                    className="w-full h-14 gap-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all bg-background border-border/50 hover:bg-secondary/50 hover:border-primary/30 group"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                  >
                    {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />}
                    {isResumeUploaded ? "Update Credentials" : "Upload Credentials"}
                  </Button>
                  {isResumeUploaded && (
                    <div className="mt-4 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700">{user?.profile?.resume_name || "Resume verified"}</span>
                      </div>
                      <Button variant="ghost" size="sm" className="h-7 text-[9px] font-black uppercase tracking-widest text-emerald-600 hover:text-emerald-700 hover:bg-emerald-500/10" onClick={handleDownload}>View</Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
};

export default Profile;
