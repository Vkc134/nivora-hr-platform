import { useState, useEffect } from "react";
import { UNIVERSITIES } from "@/lib/constants";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription
} from "@/components/ui/form";
import {
  GraduationCap,
  BookOpen,
  Calendar,
  Mail,
  Briefcase,
  Award,
  X,
  Plus,
  Save,
  Zap,
  Check,
  ChevronsUpDown
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { toast } from "sonner";
const studentProfileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  lastName: z.string().optional(),
  email: z.string().email("Invalid email address"),
  mobile: z.string().min(10, "Mobile number must be at least 10 digits"),
  location: z.string().min(2, "Location is required"),
  // Education Details
  institution: z.string().min(2, "Institution name is required"),
  course: z.string().min(2, "Course/Degree is required"),
  specialization: z.string().optional(),
  yearOfStudy: z.string().min(1, "Year of study is required"),
  expectedGraduation: z.string().min(1, "Expected graduation is required"),
  cgpa: z.string().optional(),
  // Academic Background
  tenthPercentage: z.string().optional(),
  twelfthPercentage: z.string().optional(),
  diplomaPercentage: z.string().optional(),
  // Internship Preferences
  lookingForInternship: z.boolean().default(true),
  internshipType: z.string().optional(),
  preferredDuration: z.string().optional(),
  preferredDomains: z.array(z.string()).default([]),
  preferredLocations: z.array(z.string()).default([]),
  willingToRelocate: z.boolean().default(false),
  remotePreferred: z.boolean().default(false),
  // Skills & Interests
  skills: z.array(z.string()).default([]),
  certifications: z.array(z.string()).default([]),
  projects: z.string().optional(),
  achievements: z.string().optional(),
  // Availability
  availableFrom: z.string().optional(),
  hoursPerWeek: z.string().optional()
});
import { useUser } from "@/contexts/UserContext";

// ... existing imports

export function StudentProfileForm() {
  const { user, updateProfile } = useUser();
  const [newSkill, setNewSkill] = useState("");
  const [newDomain, setNewDomain] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newCertification, setNewCertification] = useState("");
  const [institutionSearch, setInstitutionSearch] = useState("");

  const form = useForm({
    resolver: zodResolver(studentProfileSchema),
    defaultValues: {
      name: user?.profile?.full_name || user?.name || "",
      lastName: user?.profile?.last_name || user?.lastName || "",
      email: user?.email || "",
      mobile: user?.profile?.mobile || "",
      location: user?.profile?.location || "",
      institution: user?.profile?.institution || "",
      course: user?.profile?.course || "",
      specialization: user?.profile?.specialization || "",
      yearOfStudy: user?.profile?.year_of_study || "",
      expectedGraduation: user?.profile?.expected_graduation || "",
      cgpa: user?.profile?.cgpa ? String(user.profile.cgpa) : "",
      tenthPercentage: user?.profile?.tenth_percentage ? String(user.profile.tenth_percentage) : "",
      twelfthPercentage: user?.profile?.twelfth_percentage ? String(user.profile.twelfth_percentage) : "",
      diplomaPercentage: user?.profile?.diploma_percentage ? String(user.profile.diploma_percentage) : "",
      lookingForInternship: user?.profile?.looking_for_internship ?? true,
      internshipType: user?.profile?.internship_type || "",
      preferredDuration: user?.profile?.preferred_duration || "",
      preferredDomains: user?.profile?.preferred_domains || [],
      preferredLocations: user?.profile?.preferred_locations || [],
      willingToRelocate: user?.profile?.willing_to_relocate ?? false,
      remotePreferred: user?.profile?.remote_preferred ?? false,
      skills: user?.profile?.skills || [],
      certifications: user?.profile?.certifications || [],
      projects: user?.profile?.projects || "",
      achievements: user?.profile?.achievements || "",
      availableFrom: user?.profile?.available_from || "",
      hoursPerWeek: user?.profile?.hours_per_week || ""
    }
  });

  // Sync form with user data when it changes (e.g. after resume upload)
  useEffect(() => {
    if (user) {
      form.reset({
        name: user.profile?.full_name || user.name || "",
        lastName: user.profile?.last_name || user.lastName || "",
        email: user.email || "",
        mobile: user.profile?.mobile || "",
        location: user.profile?.location || "",
        institution: user.profile?.institution || "",
        course: user.profile?.course || "",
        specialization: user.profile?.specialization || "",
        yearOfStudy: user.profile?.year_of_study || "",
        expectedGraduation: user.profile?.expected_graduation || "",
        cgpa: user.profile?.cgpa ? String(user.profile.cgpa) : "",
        tenthPercentage: user.profile?.tenth_percentage ? String(user.profile.tenth_percentage) : "",
        twelfthPercentage: user.profile?.twelfth_percentage ? String(user.profile.twelfth_percentage) : "",
        diplomaPercentage: user.profile?.diploma_percentage ? String(user.profile.diploma_percentage) : "",
        lookingForInternship: user.profile?.looking_for_internship ?? true,
        internshipType: user.profile?.internship_type || "",
        preferredDuration: user.profile?.preferred_duration || "",
        preferredDomains: user.profile?.preferred_domains || [],
        preferredLocations: user.profile?.preferred_locations || [],
        willingToRelocate: user.profile?.willing_to_relocate ?? false,
        remotePreferred: user.profile?.remote_preferred ?? false,
        skills: user.profile?.skills || [],
        certifications: user.profile?.certifications || [],
        projects: user.profile?.projects || "",
        achievements: user.profile?.achievements || "",
        availableFrom: user.profile?.available_from || "",
        hoursPerWeek: user.profile?.hours_per_week || ""
      });
    }
  }, [user, form]);

  const onSubmit = async (data) => {
    try {
      await updateProfile({
        full_name: data.name,
        last_name: data.lastName,
        location: data.location,
        skills: data.skills,
        // Map other fields
        mobile: data.mobile,
        institution: data.institution,
        course: data.course,
        specialization: data.specialization,
        year_of_study: data.yearOfStudy,
        expected_graduation: data.expectedGraduation,
        cgpa: data.cgpa ? parseFloat(data.cgpa) : null,
        tenth_percentage: data.tenthPercentage ? parseFloat(data.tenthPercentage) : null,
        twelfth_percentage: data.twelfthPercentage ? parseFloat(data.twelfthPercentage) : null,
        diploma_percentage: data.diplomaPercentage ? parseFloat(data.diplomaPercentage) : null,
        looking_for_internship: data.lookingForInternship,
        internship_type: data.internshipType,
        preferred_duration: data.preferredDuration,
        preferred_domains: data.preferredDomains,
        preferred_locations: data.preferredLocations,
        willing_to_relocate: data.willingToRelocate,
        remote_preferred: data.remotePreferred,
        certifications: data.certifications,
        projects: data.projects,
        achievements: data.achievements,
        available_from: data.availableFrom,
        hours_per_week: data.hoursPerWeek
      });
      toast.success("Profile saved successfully!");
    } catch (error) {
      toast.error("Failed to save profile");
      console.error(error);
    }
  };
  const addSkill = () => {
    if (newSkill.trim()) {
      const current = form.getValues("skills");
      if (!current.includes(newSkill.trim())) {
        form.setValue("skills", [...current, newSkill.trim()]);
      }
      setNewSkill("");
    }
  };
  const removeSkill = (skill) => {
    const current = form.getValues("skills");
    form.setValue("skills", current.filter((s) => s !== skill));
  };
  const addDomain = () => {
    if (newDomain.trim()) {
      const current = form.getValues("preferredDomains");
      if (!current.includes(newDomain.trim())) {
        form.setValue("preferredDomains", [...current, newDomain.trim()]);
      }
      setNewDomain("");
    }
  };
  const removeDomain = (domain) => {
    const current = form.getValues("preferredDomains");
    form.setValue("preferredDomains", current.filter((d) => d !== domain));
  };
  const addPreferredLocation = () => {
    if (newLocation.trim()) {
      const current = form.getValues("preferredLocations");
      if (!current.includes(newLocation.trim())) {
        form.setValue("preferredLocations", [...current, newLocation.trim()]);
      }
      setNewLocation("");
    }
  };
  const removePreferredLocation = (location) => {
    const current = form.getValues("preferredLocations");
    form.setValue("preferredLocations", current.filter((l) => l !== location));
  };
  const addCertification = () => {
    if (newCertification.trim()) {
      const current = form.getValues("certifications");
      if (!current.includes(newCertification.trim())) {
        form.setValue("certifications", [...current, newCertification.trim()]);
      }
      setNewCertification("");
    }
  };
  const removeCertification = (cert) => {
    const current = form.getValues("certifications");
    form.setValue("certifications", current.filter((c) => c !== cert));
  };
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-2">
        <div>
          <h2 className="text-3xl font-black font-display tracking-tight text-foreground flex items-center gap-3">
            <GraduationCap className="w-8 h-8 text-primary" />
            Scholar Profile
          </h2>
          <p className="text-sm text-muted-foreground mt-1 font-medium max-w-xl">Curate your academic identity and refine your internship matching parameters for high-impact opportunities.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="h-12 rounded-xl border-border px-8 font-bold" onClick={() => form.reset()}>
            Reset
          </Button>
          <Button className="h-12 rounded-xl bg-primary px-10 font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95" onClick={form.handleSubmit(onSubmit)}>
            Sync Protocol
          </Button>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {/* Personal Information Card */}
          <Card className="rounded-[2rem] border-border/50 shadow-sm overflow-hidden group hover:border-primary/20 transition-all">
            <CardHeader className="p-8 pb-4 border-b border-border/10 bg-secondary/10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-background flex items-center justify-center border border-border/50 shadow-inner group-hover:scale-110 transition-transform">
                  <Mail className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl font-black uppercase tracking-tight">Identity Markers</CardTitle>
                  <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Core contact and location vectors</CardDescription>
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
                        <Input type="email" placeholder="your.email@example.com" className="h-14 px-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="mobile"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Mobile Access *</FormLabel>
                      <FormControl>
                        <Input placeholder="+91 98765 43210" className="h-14 px-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Geographical Base *</FormLabel>
                      <FormControl>
                        <Input placeholder="City, State" className="h-14 px-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Education Details Card */}
          <Card className="rounded-[2rem] border-border/50 shadow-sm overflow-hidden group hover:border-primary/20 transition-all">
            <CardHeader className="p-8 pb-4 border-b border-border/10 bg-secondary/10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-background flex items-center justify-center border border-border/50 shadow-inner group-hover:scale-110 transition-transform">
                  <BookOpen className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl font-black uppercase tracking-tight">Academic Nexus</CardTitle>
                  <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Define your institutional parameters</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid md:grid-cols-2 gap-8">
                <FormField
                  control={form.control}
                  name="institution"
                  render={({ field }) => (
                    <FormItem className="flex flex-col md:col-span-2">
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Institution / University *</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              role="combobox"
                              className={cn(
                                "h-14 px-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold justify-between",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value
                                ? UNIVERSITIES.find((uni) => uni === field.value) || field.value
                                : "Select or type university"}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 rounded-2xl border-border/50 shadow-2xl overflow-hidden" align="start">
                          <Command className="bg-background">
                            <CommandInput
                              placeholder="Search university base..."
                              value={institutionSearch}
                              onValueChange={setInstitutionSearch}
                              className="h-12 border-none focus:ring-0 font-bold"
                            />
                            <CommandList className="max-h-[300px]">
                              <CommandEmpty>
                                <div
                                  className="py-6 px-4 text-sm cursor-pointer hover:bg-secondary/50 transition-colors flex flex-col gap-2 border-t border-border/50"
                                  onClick={() => {
                                    if (institutionSearch) {
                                      form.setValue("institution", institutionSearch);
                                      setInstitutionSearch("");
                                    }
                                  }}
                                >
                                  <span className="font-black text-[10px] uppercase tracking-widest text-primary">Inject Custom Entity:</span>
                                  <span className="font-bold text-md">{institutionSearch}</span>
                                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium opacity-60">Click here to register this institution</p>
                                </div>
                              </CommandEmpty>
                              <CommandGroup heading="System Suggestions" className="font-black text-[10px] uppercase tracking-widest text-muted-foreground/50 p-2">
                                {UNIVERSITIES.filter(u => u.toLowerCase().includes(institutionSearch.toLowerCase())).map((uni) => (
                                  <CommandItem
                                    value={uni}
                                    key={uni}
                                    onSelect={() => {
                                      form.setValue("institution", uni);
                                      setInstitutionSearch("");
                                    }}
                                    className="rounded-xl py-3 px-4 font-bold text-sm cursor-pointer"
                                  >
                                    <Check
                                      className={cn(
                                        "mr-3 h-4 w-4 text-primary",
                                        uni === field.value ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                    {uni}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="course"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Degree / Course *</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., B.Tech Computer Science" className="h-14 px-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="specialization"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Core Specialization</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Artificial Intelligence" className="h-14 px-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="yearOfStudy"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Active Study Year *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-14 rounded-2xl border-border/50 bg-secondary/20 font-bold">
                            <SelectValue placeholder="Select year" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="rounded-2xl border-border/50 p-2">
                          <SelectItem value="1st Year" className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">1st Year</SelectItem>
                          <SelectItem value="2nd Year" className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">2nd Year</SelectItem>
                          <SelectItem value="3rd Year" className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">3rd Year</SelectItem>
                          <SelectItem value="Final Year" className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">Final Year</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="expectedGraduation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Graduation Horizon *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-14 rounded-2xl border-border/50 bg-secondary/20 font-bold">
                            <SelectValue placeholder="Select year" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="rounded-2xl border-border/50 p-2">
                          {["2024", "2025", "2026", "2027", "2028", "2029"].map(year => (
                            <SelectItem key={year} value={year} className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">{year}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="cgpa"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Academic Performance (CGPA)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 8.5 or 85%" className="h-14 px-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Academic Background Card */}
          <Card className="rounded-[2rem] border-border/50 shadow-sm overflow-hidden group hover:border-primary/20 transition-all">
            <CardHeader className="p-8 pb-4 border-b border-border/10 bg-secondary/10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-background flex items-center justify-center border border-border/50 shadow-inner group-hover:scale-110 transition-transform">
                  <Award className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl font-black uppercase tracking-tight">Historical Metrics</CardTitle>
                  <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Legacy academic performance indices</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid md:grid-cols-3 gap-8">
                <FormField
                  control={form.control}
                  name="tenthPercentage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Secondary (10th) %</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 92%" className="h-14 px-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="twelfthPercentage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Sr. Secondary (12th) %</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 88%" className="h-14 px-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="diplomaPercentage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Diploma Attainment %</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 75%" className="h-14 px-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Internship Preferences Card */}
          <Card className="rounded-[2rem] border-border/50 shadow-sm overflow-hidden group hover:border-primary/20 transition-all">
            <CardHeader className="p-8 pb-4 border-b border-border/10 bg-secondary/10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-background flex items-center justify-center border border-border/50 shadow-inner group-hover:scale-110 transition-transform">
                  <Briefcase className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl font-black uppercase tracking-tight">Mission Preferences</CardTitle>
                  <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Define your immersion parameters</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <FormField
                control={form.control}
                name="lookingForInternship"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-4 space-y-0 mb-8 p-4 rounded-2xl bg-secondary/20 border border-border/10">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        className="w-6 h-6 rounded-lg border-primary/20 data-[state=checked]:bg-primary transition-all"
                      />
                    </FormControl>
                    <FormLabel className="text-sm font-black uppercase tracking-tight text-foreground/80">
                      Actively seeking internship immersion
                    </FormLabel>
                  </FormItem>
                )}
              />
              <div className="grid md:grid-cols-2 gap-8 mb-8">
                <FormField
                  control={form.control}
                  name="internshipType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Engagement Model</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-14 rounded-2xl border-border/50 bg-secondary/20 font-bold">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="rounded-2xl border-border/50 p-2">
                          {["Full-time", "Part-time", "Summer", "Winter", "Any"].map(type => (
                            <SelectItem key={type} value={type} className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="preferredDuration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Immersion Duration</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-14 rounded-2xl border-border/50 bg-secondary/20 font-bold">
                            <SelectValue placeholder="Select duration" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="rounded-2xl border-border/50 p-2">
                          {["1-2 months", "2-3 months", "3-6 months", "6+ months", "Flexible"].map(dur => (
                            <SelectItem key={dur} value={dur} className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">{dur}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-8">
                {/* Domains */}
                <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Target Domains</Label>
                  <div className="flex gap-4">
                    <Input
                      placeholder="e.g., Machine Learning, Web3"
                      value={newDomain}
                      onChange={(e) => setNewDomain(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addDomain())}
                      className="h-14 px-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold"
                    />
                    <Button type="button" variant="outline" onClick={addDomain} className="h-14 px-8 rounded-2xl font-black text-xs uppercase tracking-widest">
                      Inject
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {form.watch("preferredDomains").map((domain, i) => (
                      <Badge key={i} variant="secondary" className="pl-4 pr-1.5 py-1.5 rounded-xl bg-primary/5 text-primary border border-primary/20 font-black text-[10px] uppercase tracking-widest gap-2">
                        {domain}
                        <button type="button" onClick={() => removeDomain(domain)} className="w-5 h-5 rounded-lg hover:bg-primary/20 flex items-center justify-center">
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Locations */}
                <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Preferred Node Hubs</Label>
                  <div className="flex gap-4">
                    <Input
                      placeholder="e.g., Bangalore, Remote"
                      value={newLocation}
                      onChange={(e) => setNewLocation(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addPreferredLocation())}
                      className="h-14 px-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold"
                    />
                    <Button type="button" variant="outline" onClick={addPreferredLocation} className="h-14 px-8 rounded-2xl font-black text-xs uppercase tracking-widest">
                      Inject
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {form.watch("preferredLocations").map((loc, i) => (
                      <Badge key={i} variant="secondary" className="pl-4 pr-1.5 py-1.5 rounded-xl bg-primary/5 text-primary border border-primary/20 font-black text-[10px] uppercase tracking-widest gap-2">
                        {loc}
                        <button type="button" onClick={() => removePreferredLocation(loc)} className="w-5 h-5 rounded-lg hover:bg-primary/20 flex items-center justify-center">
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-8 pt-4 border-t border-border/10">
                  <FormField
                    control={form.control}
                    name="willingToRelocate"
                    render={({ field }) => (
                      <FormItem className="flex items-center gap-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            className="w-5 h-5 rounded-lg border-primary/20"
                          />
                        </FormControl>
                        <FormLabel className="text-xs font-bold uppercase tracking-widest text-foreground/60">
                          Relocation Enabled
                        </FormLabel>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="remotePreferred"
                    render={({ field }) => (
                      <FormItem className="flex items-center gap-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            className="w-5 h-5 rounded-lg border-primary/20"
                          />
                        </FormControl>
                        <FormLabel className="text-xs font-bold uppercase tracking-widest text-foreground/60">
                          Remote First Bias
                        </FormLabel>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Skills & Certifications Card */}
          <Card className="rounded-[2rem] border-border/50 shadow-sm overflow-hidden group hover:border-primary/20 transition-all">
            <CardHeader className="p-8 pb-4 border-b border-border/10 bg-secondary/10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-background flex items-center justify-center border border-border/50 shadow-inner group-hover:scale-110 transition-transform">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl font-black uppercase tracking-tight">Expertise Markers</CardTitle>
                  <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Define your technical and certification hierarchy</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8 space-y-12">
              {/* Skills */}
              <div className="space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Technical Stack</Label>
                <div className="flex gap-4">
                  <Input
                    placeholder="e.g., Python, React, NLP"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                    className="h-14 px-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold"
                  />
                  <Button type="button" variant="outline" onClick={addSkill} className="h-14 px-8 rounded-2xl font-black text-xs uppercase tracking-widest">
                    Inject
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {form.watch("skills").map((skill, i) => (
                    <Badge key={i} className="pl-4 pr-1.5 py-1.5 rounded-xl bg-primary text-white border-0 font-black text-[10px] uppercase tracking-widest gap-2">
                      {skill}
                      <button type="button" onClick={() => removeSkill(skill)} className="w-5 h-5 rounded-lg hover:bg-white/20 flex items-center justify-center">
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Certifications */}
              <div className="space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Accreditations</Label>
                <div className="flex gap-4">
                  <Input
                    placeholder="e.g., AWS, Azure, Google"
                    value={newCertification}
                    onChange={(e) => setNewCertification(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCertification())}
                    className="h-14 px-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold"
                  />
                  <Button type="button" variant="outline" onClick={addCertification} className="h-14 px-8 rounded-2xl font-black text-xs uppercase tracking-widest">
                    Inject
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {form.watch("certifications").map((cert, i) => (
                    <Badge key={i} variant="outline" className="pl-3 pr-1.5 py-1.5 rounded-xl border-border/50 bg-secondary/50 font-bold text-[10px] uppercase tracking-widest gap-2">
                      <Award className="w-3 h-3 text-primary" />
                      {cert}
                      <button type="button" onClick={() => removeCertification(cert)} className="w-5 h-5 rounded-lg hover:bg-primary/20 flex items-center justify-center">
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="grid gap-8">
                <FormField
                  control={form.control}
                  name="projects"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Mission Log (Projects)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Document your key academic or research missions..."
                          className="min-h-[140px] rounded-[1.5rem] bg-secondary/20 border-border/50 focus:bg-background p-6 font-medium text-md transition-all resize-none shadow-inner"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription className="text-[10px] font-black uppercase tracking-wider opacity-60 ml-1">
                        Highlight titles, tech components, and mission impact
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="achievements"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Excellence Markers (Awards)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="List hackathons, merit awards, or system recognitions..."
                          className="min-h-[120px] rounded-[1.5rem] bg-secondary/20 border-border/50 focus:bg-background p-6 font-medium text-md transition-all resize-none shadow-inner"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Availability Card */}
          <Card className="rounded-[2rem] border-border/50 shadow-sm overflow-hidden group hover:border-primary/20 transition-all">
            <CardHeader className="p-8 pb-4 border-b border-border/10 bg-secondary/10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-background flex items-center justify-center border border-border/50 shadow-inner group-hover:scale-110 transition-transform">
                  <Calendar className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl font-black uppercase tracking-tight">Deployment Window</CardTitle>
                  <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Define your availability vectors</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid md:grid-cols-2 gap-8">
                <FormField
                  control={form.control}
                  name="availableFrom"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Deployment Readiness Date</FormLabel>
                      <FormControl>
                        <Input type="date" className="h-14 px-6 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background transition-all font-bold" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="hoursPerWeek"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 ml-1">Weekly Bandwidth Capacity</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-14 rounded-2xl border-border/50 bg-secondary/20 font-bold">
                            <SelectValue placeholder="Select hours" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="rounded-2xl border-border/50 p-2">
                          {["10-20 hours", "20-30 hours", "30-40 hours", "40+ hours (Full-time)"].map(opt => (
                            <SelectItem key={opt} value={opt} className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">{opt}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4 pt-8">
            <Button type="button" variant="ghost" className="h-14 px-10 rounded-2xl font-black text-xs uppercase tracking-widest text-muted-foreground hover:bg-secondary/50 transition-all" onClick={() => form.reset()}>
              Discard Changes
            </Button>
            <Button type="submit" className="h-14 px-12 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black text-xs uppercase tracking-[2.5px] shadow-2xl shadow-primary/20 transition-all hover:scale-105 active:scale-95">
              Sync Scholar Protocol
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
