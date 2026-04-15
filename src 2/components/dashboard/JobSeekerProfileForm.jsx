import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { User, Briefcase, GraduationCap, MapPin, Phone, Mail, FileText, Building2, IndianRupee, Clock, X, Zap } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  lastName: z.string().optional(),
  skills: z.array(z.string()).min(1, "Add at least one skill"),
  isFresher: z.enum(["yes", "no"]),
  totalExperience: z.string().optional(),
  relevantExperience: z.string().optional(),
  currentCompany: z.string().optional(),
  previousCompanies: z.string().optional(),
  currentCTC: z.string().optional(),
  expectedCTC: z.string().optional(),
  noticePeriod: z.string(),
  highestEducation: z.string().min(1, "Education is required"),
  hasForm16: z.enum(["yes", "no"]),
  hasPF: z.enum(["yes", "no"]),
  currentLocation: z.string().min(1, "Location is required"),
  panNumber: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Invalid PAN format").optional().or(z.literal("")),
  hasCareerGaps: z.enum(["yes", "no"]),
  isCurrentlyWorking: z.enum(["yes", "no"]),
  mobileNumber: z.string().regex(/^[6-9]\d{9}$/, "Invalid mobile number"),
  email: z.string().email("Invalid email address"),
  overlaps: z.string().optional()
});
import { useUser } from "@/contexts/UserContext";

export function JobSeekerProfileForm() {
  const { user, updateProfile } = useUser();
  const [skillInput, setSkillInput] = useState("");
  const form = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.profile?.full_name || user?.name || "",
      lastName: user?.profile?.last_name || user?.lastName || "",
      skills: user?.profile?.skills || [],
      isFresher: user?.profile?.is_fresher ? "yes" : "no",
      totalExperience: user?.profile?.experience_years ? String(user.profile.experience_years) : "",
      relevantExperience: user?.profile?.relevant_experience ? String(user.profile.relevant_experience) : "",
      currentCompany: user?.profile?.current_company || "",
      previousCompanies: user?.profile?.previous_companies || "",
      currentCTC: user?.profile?.current_ctc ? String(user.profile.current_ctc) : "",
      expectedCTC: user?.profile?.expected_ctc ? String(user.profile.expected_ctc) : "",
      noticePeriod: user?.profile?.notice_period || "",
      highestEducation: user?.profile?.highest_education || user?.profile?.education || "",
      hasForm16: user?.profile?.has_form_16 ? "yes" : "no",
      hasPF: user?.profile?.has_pf ? "yes" : "no",
      currentLocation: user?.profile?.location || "",
      panNumber: user?.profile?.pan_number || "",
      hasCareerGaps: user?.profile?.has_career_gaps ? "yes" : "no",
      isCurrentlyWorking: user?.profile?.is_currently_working ? "yes" : "no",
      mobileNumber: user?.profile?.mobile_number || "",
      email: user?.email || "",
      overlaps: user?.profile?.overlaps || ""
    }
  });

  const skills = form.watch("skills");
  const isFresher = form.watch("isFresher");
  const isCurrentlyWorking = form.watch("isCurrentlyWorking");

  // Sync form with user data when it changes (e.g. after resume upload)
  useEffect(() => {
    if (user) {
      form.reset({
        name: user.profile?.full_name || user.name || "",
        lastName: user.profile?.last_name || user.lastName || "",
        skills: user.profile?.skills || [],
        isFresher: user.profile?.is_fresher ? "yes" : "no",
        totalExperience: user.profile?.experience_years ? String(user.profile.experience_years) : "",
        relevantExperience: user.profile?.relevant_experience ? String(user.profile.relevant_experience) : "",
        currentCompany: user.profile?.current_company || "",
        previousCompanies: user.profile?.previous_companies || "",
        currentCTC: user.profile?.current_ctc ? String(user.profile.current_ctc) : "",
        expectedCTC: user.profile?.expected_ctc ? String(user.profile.expected_ctc) : "",
        noticePeriod: user.profile?.notice_period || "",
        highestEducation: user.profile?.highest_education || user.profile?.education || "",
        hasForm16: user.profile?.has_form_16 ? "yes" : "no",
        hasPF: user.profile?.has_pf ? "yes" : "no",
        currentLocation: user.profile?.location || "",
        panNumber: user.profile?.pan_number || "",
        hasCareerGaps: user.profile?.has_career_gaps ? "yes" : "no",
        isCurrentlyWorking: user.profile?.is_currently_working ? "yes" : "no",
        mobileNumber: user.profile?.mobile_number || "",
        email: user.email || "",
        overlaps: user.profile?.overlaps || ""
      });
    }
  }, [user, form]);

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      form.setValue("skills", [...skills, trimmed]);
      setSkillInput("");
    }
  };

  const removeSkill = (skillToRemove) => {
    form.setValue("skills", skills.filter((s) => s !== skillToRemove));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addSkill();
    }
  };

  const onSubmit = async (data) => {
    try {
      await updateProfile({
        full_name: data.name,
        last_name: data.lastName,
        location: data.currentLocation,
        skills: data.skills,
        experience_years: data.totalExperience ? parseFloat(data.totalExperience) : 0,
        education: data.highestEducation,

        // Job seeker specific fields
        is_fresher: data.isFresher === "yes",
        relevant_experience: data.relevantExperience ? parseFloat(data.relevantExperience) : 0,
        current_company: data.currentCompany,
        previous_companies: data.previousCompanies,
        current_ctc: data.currentCTC ? parseFloat(data.currentCTC) : 0,
        expected_ctc: data.expectedCTC ? parseFloat(data.expectedCTC) : 0,
        notice_period: data.noticePeriod,
        has_form_16: data.hasForm16 === "yes",
        has_pf: data.hasPF === "yes",
        pan_number: data.panNumber,
        has_career_gaps: data.hasCareerGaps === "yes",
        is_currently_working: data.isCurrentlyWorking === "yes",
        overlaps: data.overlaps,
        mobile_number: data.mobileNumber
      });
      toast.success("Profile saved successfully!");
    } catch (error) {
      toast.error(error.message || "Failed to save profile");
    }
  };
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-2">
        <div>
          <h2 className="text-3xl font-black font-display tracking-tight text-foreground flex items-center gap-3">
            <User className="w-8 h-8 text-primary" />
            Talent Profile
          </h2>
          <p className="text-sm text-muted-foreground mt-1 font-medium max-w-xl">Optimize your professional visibility and refine your AI-driven career matching parameters.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="h-12 rounded-xl border-border px-8 font-bold" onClick={() => form.reset()}>
            Reset
          </Button>
          <Button className="h-12 rounded-xl bg-primary px-10 font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95" onClick={form.handleSubmit(onSubmit)}>
            Sync Profile
          </Button>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {/* About You Section */}
          <Card className="rounded-[2rem] border-border/50 shadow-sm overflow-hidden group hover:border-primary/20 transition-all">
            <CardHeader className="p-8 pb-4 border-b border-border/10 bg-secondary/10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-background flex items-center justify-center border border-border/50 shadow-inner group-hover:scale-110 transition-transform">
                  <User className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl font-black uppercase tracking-tight">About You</CardTitle>
                  <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Manage your core professional identity</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid md:grid-cols-2 gap-8">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">First Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter your first name" className="h-14 px-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Last Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter your last name" className="h-14 px-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Secure Email ID *</FormLabel>
                      <FormControl>
                        <div className="relative group">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
                          <Input placeholder="email@example.com" className="h-14 pl-12 pr-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="mobileNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Encrypted Mobile *</FormLabel>
                      <FormControl>
                        <div className="relative group">
                          <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
                          <Input placeholder="9876543210" className="h-14 pl-12 pr-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="currentLocation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Geographical Base *</FormLabel>
                      <FormControl>
                        <div className="relative group">
                          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
                          <Input placeholder="City, State" className="h-14 pl-12 pr-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="panNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Financial Identity (PAN)</FormLabel>
                      <FormControl>
                        <div className="relative group">
                          <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
                          <Input placeholder="ABCDE1234F" className="h-14 pl-12 pr-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold uppercase" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Skills Section */}
          <Card className="rounded-[2rem] border-border/50 shadow-sm overflow-hidden group hover:border-primary/20 transition-all">
            <CardHeader className="p-8 pb-4 border-b border-border/10 bg-secondary/10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-background flex items-center justify-center border border-border/50 shadow-inner group-hover:scale-110 transition-transform">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl font-black uppercase tracking-tight">Expertise Markers</CardTitle>
                  <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Define your technical and soft skill hierarchy</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <FormField
                control={form.control}
                name="skills"
                render={() => (
                  <FormItem>
                    <FormControl>
                      <div className="space-y-6">
                        <div className="flex gap-4">
                          <Input
                            placeholder="Type a skill and press Enter"
                            value={skillInput}
                            onChange={(e) => setSkillInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            className="h-14 px-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold"
                          />
                          <Button type="button" variant="outline" onClick={addSkill} className="h-14 px-8 rounded-2xl font-black text-xs uppercase tracking-widest">
                            Inject
                          </Button>
                        </div>
                        {skills.length > 0 && (
                          <div className="flex flex-wrap gap-3">
                            {skills.map((skill) => (
                              <Badge key={skill} variant="secondary" className="pl-4 pr-1.5 py-1.5 rounded-xl bg-primary/5 text-primary border border-primary/20 font-black text-[10px] uppercase tracking-widest gap-2 group/tag">
                                {skill}
                                <button
                                  type="button"
                                  onClick={() => removeSkill(skill)}
                                  className="w-5 h-5 rounded-lg hover:bg-primary/20 flex items-center justify-center transition-colors"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Experience Section */}
          <Card className="rounded-[2rem] border-border/50 shadow-sm overflow-hidden group hover:border-primary/20 transition-all">
            <CardHeader className="p-8 pb-4 border-b border-border/10 bg-secondary/10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-background flex items-center justify-center border border-border/50 shadow-inner group-hover:scale-110 transition-transform">
                  <Briefcase className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl font-black uppercase tracking-tight">Professional History</CardTitle>
                  <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Map your industry tenure and engagement</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid md:grid-cols-2 gap-8 mb-8">
                <FormField
                  control={form.control}
                  name="isFresher"
                  render={({ field }) => (
                    <FormItem className="space-y-4">
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Industry Status *</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value} className="flex gap-8">
                          <div className="flex items-center space-x-3">
                            <RadioGroupItem value="yes" id="fresher-yes" className="w-5 h-5" />
                            <label htmlFor="fresher-yes" className="text-sm font-bold uppercase tracking-widest text-foreground/70">Fresher / Grad</label>
                          </div>
                          <div className="flex items-center space-x-3">
                            <RadioGroupItem value="no" id="fresher-no" className="w-5 h-5" />
                            <label htmlFor="fresher-no" className="text-sm font-bold uppercase tracking-widest text-foreground/70">Experienced</label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="isCurrentlyWorking"
                  render={({ field }) => (
                    <FormItem className="space-y-4">
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Engagement Status *</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value} className="flex gap-8">
                          <div className="flex items-center space-x-3">
                            <RadioGroupItem value="yes" id="working-yes" className="w-5 h-5" />
                            <label htmlFor="working-yes" className="text-sm font-bold uppercase tracking-widest text-foreground/70">Engaged</label>
                          </div>
                          <div className="flex items-center space-x-3">
                            <RadioGroupItem value="no" id="working-no" className="w-5 h-5" />
                            <label htmlFor="working-no" className="text-sm font-bold uppercase tracking-widest text-foreground/70">Open / Immediate</label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {isFresher === "no" && (
                <div className="grid md:grid-cols-2 gap-8 mb-8">
                  <FormField
                    control={form.control}
                    name="totalExperience"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Total Tenure (Years)</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 3.5" className="h-14 px-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="relevantExperience"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Core Tenure (Years)</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 2" className="h-14 px-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {isCurrentlyWorking === "yes" && (
                <div className="mb-8">
                  <FormField
                    control={form.control}
                    name="currentCompany"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Active Organization</FormLabel>
                        <FormControl>
                          <div className="relative group">
                            <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
                            <Input placeholder="Current Entity" className="h-14 pl-12 pr-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {isFresher === "no" && (
                <FormField
                  control={form.control}
                  name="previousCompanies"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Historical Ecosystems</FormLabel>
                      <FormControl>
                        <Textarea placeholder="List previous nodes (comma separated)" className="min-h-[120px] rounded-[1.5rem] bg-secondary/20 border-border/50 focus:bg-background p-6 font-medium text-md transition-all resize-none shadow-inner" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </CardContent>
          </Card>

          {/* Compensation Card */}
          <Card className="rounded-[2rem] border-border/50 shadow-sm overflow-hidden group hover:border-primary/20 transition-all">
            <CardHeader className="p-8 pb-4 border-b border-border/10 bg-secondary/10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-background flex items-center justify-center border border-border/50 shadow-inner group-hover:scale-110 transition-transform">
                  <IndianRupee className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl font-black uppercase tracking-tight">Market Valuation</CardTitle>
                  <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Define your current and target compensation matrix</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid md:grid-cols-3 gap-8">
                {isFresher === "no" && (
                  <FormField
                    control={form.control}
                    name="currentCTC"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Active Valuation (LPA)</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 8.5" className="h-14 px-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                <FormField
                  control={form.control}
                  name="expectedCTC"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Target Valuation (LPA)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 12" className="h-14 px-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="noticePeriod"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Availability Window *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-14 rounded-2xl border-border/50 bg-secondary/20 font-bold">
                            <SelectValue placeholder="Notice Period" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="rounded-[1.5rem] bg-card/90 backdrop-blur-xl border-border/50 p-2">
                          <SelectItem value="immediate" className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">Immediate</SelectItem>
                          <SelectItem value="15days" className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">15 Days</SelectItem>
                          <SelectItem value="30days" className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">30 Days</SelectItem>
                          <SelectItem value="60days" className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">60 Days</SelectItem>
                          <SelectItem value="90days" className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">90 Days</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Education Card */}
          <Card className="rounded-[2rem] border-border/50 shadow-sm overflow-hidden group hover:border-primary/20 transition-all">
            <CardHeader className="p-8 pb-4 border-b border-border/10 bg-secondary/10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-background flex items-center justify-center border border-border/50 shadow-inner group-hover:scale-110 transition-transform">
                  <GraduationCap className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl font-black uppercase tracking-tight">Academic Foundation</CardTitle>
                  <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Specify your highest academic attainment</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <FormField
                control={form.control}
                name="highestEducation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Attainment Level *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-14 rounded-2xl border-border/50 bg-secondary/20 font-bold">
                          <SelectValue placeholder="Highest Education" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="rounded-[1.5rem] bg-card/90 backdrop-blur-xl border-border/50 p-2">
                        <SelectItem value="10th" className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">Secondary (10th)</SelectItem>
                        <SelectItem value="12th" className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">Sr. Secondary (12th)</SelectItem>
                        <SelectItem value="diploma" className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">Technical Diploma</SelectItem>
                        <SelectItem value="bachelors" className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">Bachelor's Degree</SelectItem>
                        <SelectItem value="masters" className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">Master's Degree</SelectItem>
                        <SelectItem value="phd" className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">PhD / Doctoral</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Documents & Compliance Card */}
          <Card className="rounded-[2rem] border-border/50 shadow-sm overflow-hidden group hover:border-primary/20 transition-all">
            <CardHeader className="p-8 pb-4 border-b border-border/10 bg-secondary/10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-background flex items-center justify-center border border-border/50 shadow-inner group-hover:scale-110 transition-transform">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl font-black uppercase tracking-tight">System Compliance</CardTitle>
                  <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Verify your documentation and career continuity</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid md:grid-cols-3 gap-8">
                <FormField
                  control={form.control}
                  name="hasForm16"
                  render={({ field }) => (
                    <FormItem className="space-y-4">
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Tax Document (Form 16)</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value} className="flex gap-6">
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="yes" id="form16-yes" />
                            <label htmlFor="form16-yes" className="text-sm font-bold uppercase tracking-widest text-foreground/60">Yes</label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="no" id="form16-no" />
                            <label htmlFor="form16-no" className="text-sm font-bold uppercase tracking-widest text-foreground/60">No</label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="hasPF"
                  render={({ field }) => (
                    <FormItem className="space-y-4">
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Retirement (PF) Benefits</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value} className="flex gap-6">
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="yes" id="pf-yes" />
                            <label htmlFor="pf-yes" className="text-sm font-bold uppercase tracking-widest text-foreground/60">Yes</label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="no" id="pf-no" />
                            <label htmlFor="pf-no" className="text-sm font-bold uppercase tracking-widest text-foreground/60">No</label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="hasCareerGaps"
                  render={({ field }) => (
                    <FormItem className="space-y-4">
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Attested Career Gaps</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value} className="flex gap-6">
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="yes" id="gaps-yes" />
                            <label htmlFor="gaps-yes" className="text-sm font-bold uppercase tracking-widest text-foreground/60">Yes</label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="no" id="gaps-no" />
                            <label htmlFor="gaps-no" className="text-sm font-bold uppercase tracking-widest text-foreground/60">No</label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Narrative & Overlaps Card */}
          <Card className="rounded-[2rem] border-border/50 shadow-sm overflow-hidden group hover:border-primary/20 transition-all">
            <CardHeader className="p-8 pb-4 border-b border-border/10 bg-secondary/10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-background flex items-center justify-center border border-border/50 shadow-inner group-hover:scale-110 transition-transform">
                  <Clock className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl font-black uppercase tracking-tight">Extended Protocol</CardTitle>
                  <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Document secondary engagements or technical overlaps</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <FormField
                control={form.control}
                name="overlaps"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Overlaps / Secondary Missions</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Describe concurrent engagements or mission overlaps..." className="min-h-[120px] rounded-[1.5rem] bg-secondary/20 border-border/50 focus:bg-background p-6 font-medium text-md transition-all resize-none shadow-inner" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4 pt-8">
            <Button type="button" variant="ghost" className="h-14 px-10 rounded-2xl font-black text-xs uppercase tracking-widest text-muted-foreground hover:bg-secondary/50 transition-all" onClick={() => form.reset()}>
              Discard Changes
            </Button>
            <Button type="submit" className="h-14 px-12 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black text-xs uppercase tracking-[2.5px] shadow-2xl shadow-primary/20 transition-all hover:scale-105 active:scale-95">
              Sync Talent Protocol
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
