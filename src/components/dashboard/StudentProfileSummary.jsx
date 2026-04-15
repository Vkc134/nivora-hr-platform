import { useUser } from "@/contexts/UserContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  GraduationCap,
  MapPin,
  BookOpen,
  Calendar,
  Target,
  Edit,
  CheckCircle,
  Zap
} from "lucide-react";
import { Link } from "react-router-dom";
export function StudentProfileSummary() {
  const { user } = useUser();
  const profile = user?.profile || {};

  const studentProfile = {
    institution: profile.institution || "Institution not set",
    course: profile.course || "Course not set",
    specialization: profile.specialization || "",
    yearOfStudy: profile.year_of_study || "",
    expectedGraduation: profile.expected_graduation || "",
    cgpa: profile.cgpa ? String(profile.cgpa) : "N/A",
    lookingForInternship: profile.looking_for_internship ?? true,
    internshipType: profile.internship_type || "",
    preferredDuration: profile.preferred_duration || "",
    preferredDomains: profile.preferred_domains || [],
    skills: profile.skills || [],
    certifications: profile.certifications || [],
    availableFrom: profile.available_from || ""
  };
  const profileCompletion = user?.profileCompletion || 0;
  const quickStats = [
    { label: "Year", value: studentProfile.yearOfStudy, icon: Calendar },
    { label: "CGPA", value: studentProfile.cgpa, icon: GraduationCap },
    { label: "Graduation", value: studentProfile.expectedGraduation, icon: Target }
  ];
  return (
    <div className="bg-card/50 backdrop-blur-sm rounded-[2rem] border border-border/50 overflow-hidden shadow-2xl shadow-primary/5 transition-all duration-500 hover:shadow-primary/10 group">
      {/* Header with gradient */}
      <div className="bg-slate-50 border-b border-slate-200 p-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-200 via-transparent to-transparent"></div>
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center border border-slate-200 shadow-sm group-hover:scale-110 transition-transform duration-500">
              <GraduationCap className="w-7 h-7 text-[#F5A623]" />
            </div>
            <div>
              <h3 className="font-display font-black text-slate-900 text-xl tracking-tight leading-tight uppercase">Academic Profile</h3>
              <p className="text-sm text-slate-600 font-medium">Your gateway to dream internships</p>
            </div>
          </div>
          <Link to="/dashboard/profile">
            <Button variant="outline" size="sm" className="h-10 px-5 rounded-xl font-black text-[10px] uppercase tracking-widest bg-white text-slate-900 border-slate-200 hover:bg-slate-100 group/btn transition-all shadow-sm">
              <Edit className="w-4 h-4 mr-2 group-hover/btn:rotate-12 transition-transform" />
              Upgrade Profile
            </Button>
          </Link>
        </div>
        <div className="mt-8 p-4 bg-white rounded-xl border border-slate-200 relative z-10 flex items-center gap-3 shadow-sm">
          <p className="text-xs text-slate-900 font-bold tracking-tight">Complete your profile to unlock better job matches.</p>
        </div>
      </div>

      <div className="p-8 space-y-8">
        {/* Profile Completion */}
        <div className="p-6 bg-secondary/30 rounded-2xl border border-border/50 relative overflow-hidden group/progress">
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -mr-12 -mt-12 blur-2xl group-hover/progress:bg-primary/10 transition-colors" />
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[1.5px]">Profile Velocity</span>
            </div>
            <span className="font-black text-2xl tabular-nums drop-shadow-sm text-primary">{profileCompletion}%</span>
          </div>
          <div className="h-2.5 bg-background rounded-full overflow-hidden border border-border/50 p-0.5">
            <div
              className="h-full bg-gradient-to-r from-[#F5A623] to-[#14B8A6] rounded-full transition-all duration-1000 ease-out shadow-sm"
              style={{ width: `${profileCompletion}%` }}
            />
          </div>
        </div>

        {/* Education Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[2px]">Institution Details</p>
            <div className="flex items-start gap-4 p-4 rounded-xl bg-secondary/30 border border-border/50 transition-all hover:border-primary/30">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 border border-primary/10">
                <BookOpen className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-sm text-foreground">{studentProfile.course}</p>
                <p className="text-xs text-muted-foreground font-medium mt-0.5">{studentProfile.institution}</p>
                {studentProfile.specialization && (
                  <Badge variant="secondary" className="mt-2 text-[10px] bg-primary/5 text-primary border-primary/10 font-black uppercase tracking-wider">
                    {studentProfile.specialization}
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 rounded-xl bg-secondary/30 border border-border/50">
              <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-muted-foreground" />
              </div>
              <span className="text-sm font-bold text-foreground">{user?.location || "Remote / Global"}</span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-secondary/30 rounded-2xl border border-border/50 transition-all hover:scale-105 duration-300">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center mx-auto mb-3 border border-indigo-500/10">
                  <Calendar className="w-4 h-4 text-indigo-500" />
                </div>
                <p className="font-black text-sm text-foreground mb-1 tracking-tight">{studentProfile.yearOfStudy || "TBD"}</p>
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Year</p>
              </div>
              <div className="text-center p-4 bg-secondary/30 rounded-2xl border border-border/50 transition-all hover:scale-105 duration-300">
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center mx-auto mb-3 border border-purple-500/10">
                  <BookOpen className="w-4 h-4 text-purple-500" />
                </div>
                <p className="font-black text-sm text-foreground mb-1 tracking-tight">{studentProfile.skills.length}</p>
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Skills</p>
              </div>
              <div className="text-center p-4 bg-secondary/30 rounded-2xl border border-border/50 transition-all hover:scale-105 duration-300">
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center mx-auto mb-3 border border-blue-500/10">
                  <BookOpen className="w-4 h-4 text-blue-500" />
                </div>
                <p className="font-black text-sm text-foreground mb-1 tracking-tight">{profile.projects?.length || 0}</p>
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Projects</p>
              </div>
              <div className="text-center p-4 bg-secondary/30 rounded-2xl border border-border/50 transition-all hover:scale-105 duration-300">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center mx-auto mb-3 border border-emerald-500/10">
                  <Target className="w-4 h-4 text-emerald-500" />
                </div>
                <p className="font-black text-sm text-foreground mb-1 tracking-tight">{studentProfile.cgpa || "N/A"}</p>
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">CGPA</p>
              </div>
            </div>
          </div>
        </div>

        {/* Internship Status */}
        {studentProfile.lookingForInternship && (
          <div className="p-6 bg-emerald-500/5 border border-emerald-500/10 rounded-[1.5rem] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full -mr-16 -mt-16 blur-2xl" />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center border border-emerald-500/20">
                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <span className="text-sm font-black text-emerald-900 uppercase tracking-wider">Open for Internships</span>
                  <p className="text-xs text-emerald-700/70 font-medium">Ready to contribute to real-world projects</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-emerald-500/10 text-emerald-700 border-emerald-500/20 px-3 py-1 font-bold text-[10px] uppercase tracking-wider">
                  {studentProfile.internshipType || "Full-time"}
                </Badge>
                <Badge className="bg-emerald-500/10 text-emerald-700 border-emerald-500/20 px-3 py-1 font-bold text-[10px] uppercase tracking-wider">
                  {studentProfile.preferredDuration || "3-6 Months"}
                </Badge>
              </div>
            </div>
          </div>
        )}

        {/* Interests & Skills */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[10px] font-black text-muted-foreground uppercase tracking-[2px]">
              <Target className="w-3.5 h-3.5 text-primary" />
              Interested Domains
            </div>
            <div className="flex flex-wrap gap-2">
              {studentProfile.preferredDomains.map((domain, i) => (
                <Badge key={i} variant="outline" className="px-3 py-1 rounded-xl bg-background border-border/50 text-xs font-bold hover:border-primary/30 transition-colors">
                  {domain}
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[10px] font-black text-muted-foreground uppercase tracking-[2px]">
              <Zap className="w-3.5 h-3.5 text-primary" />
              Showcased Expertise
            </div>
            <div className="flex flex-wrap gap-2">
              {studentProfile.skills.slice(0, 5).map((skill, i) => (
                <Badge key={i} className="px-3 py-1 rounded-xl bg-primary/10 text-primary border-primary/20 text-xs font-black uppercase tracking-wider">
                  {skill}
                </Badge>
              ))}
              {studentProfile.skills.length > 5 && (
                <Badge variant="secondary" className="px-3 py-1 rounded-xl text-xs font-bold">
                  +{studentProfile.skills.length - 5}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* CTA */}
        <Link to="/dashboard/profile" className="block pt-4">
          <Button variant="outline" className="w-full h-14 gap-3 rounded-[1.5rem] font-black text-xs uppercase tracking-widest bg-background border-border/50 hover:bg-secondary transition-all shadow-xl shadow-primary/5">
            <Edit className="w-4 h-4" />
            Complete Comprehensive Profile
          </Button>
        </Link>
      </div>
    </div>
  );
}
