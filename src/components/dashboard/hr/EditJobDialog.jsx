import { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
    X,
    Briefcase,
    Loader2,
    Globe,
    MapPin,
    Clock,
    DollarSign,
    Target,
    Zap,
    Building2,
    ChevronRight,
    ShieldCheck,
    Lightbulb,
    Edit3
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

const jobFormSchema = z.object({
    title: z.string().min(3, "Title must be at least 3 characters").max(100),
    companyName: z.string().min(2, "Company Name is required").max(100),
    department: z.string().min(1, "Please select a department"),
    location: z.string().min(2, "Location is required").max(100),
    type: z.enum(["full-time", "part-time", "contract", "internship"]),
    experienceMin: z.coerce.number().min(0).max(20),
    experienceMax: z.coerce.number().min(0).max(30),
    salaryMin: z.coerce.number().min(0).optional().or(z.literal("")),
    salaryMax: z.coerce.number().min(0).optional().or(z.literal("")),
    salaryCurrency: z.enum(["USD", "INR"]),
    description: z.string().min(50, "Description must be at least 50 characters").max(5000),
});

const departments = [
    "Engineering",
    "Design",
    "Product",
    "Marketing",
    "Sales",
    "Data",
    "Operations",
    "Human Resources",
    "Finance",
];

export function EditJobDialog({ job, open, onOpenChange, onSuccess }) {
    const [skills, setSkills] = useState([]);
    const [skillInput, setSkillInput] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const { toast } = useToast();

    const form = useForm({
        resolver: zodResolver(jobFormSchema),
        defaultValues: {
            title: "",
            companyName: "",
            department: "",
            location: "",
            type: "full-time",
            experienceMin: 0,
            experienceMax: 5,
            salaryMin: "",
            salaryMax: "",
            salaryCurrency: "USD",
            description: "",
        },
    });

    useEffect(() => {
        if (job) {
            form.reset({
                title: job.title || "",
                companyName: job.company?.name || "",
                department: job.department?.toLowerCase() || "",
                location: job.location || "",
                type: job.type || "full-time",
                experienceMin: job.experience_min || 0,
                experienceMax: job.experience_max || 5,
                salaryMin: job.salary_min || "",
                salaryMax: job.salary_max || "",
                salaryCurrency: job.salary_currency || "USD",
                description: job.description || "",
            });
            setSkills(job.skills || []);
        }
    }, [job, form]);

    const addSkill = () => {
        const trimmed = skillInput.trim();
        if (trimmed && !skills.includes(trimmed) && skills.length < 10) {
            setSkills([...skills, trimmed]);
            setSkillInput("");
        }
    };

    const removeSkill = (skill) => {
        setSkills(skills.filter((s) => s !== skill));
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            addSkill();
        }
    };

    const onSubmit = async (data) => {
        setSubmitting(true);
        try {
            await api.updateJob(job.id, {
                title: data.title,
                department: data.department,
                location: data.location,
                type: data.type,
                experience_min: data.experienceMin,
                experience_max: data.experienceMax,
                salary_min: data.salaryMin === "" ? null : Number(data.salaryMin),
                salary_max: data.salaryMax === "" ? null : Number(data.salaryMax),
                salary_currency: data.salaryCurrency,
                skills,
                description: data.description,
            });

            toast({
                title: "Protocol Synchronized",
                description: `Deployment for "${data.title}" has been successfully updated.`,
            });

            onOpenChange(false);
            if (onSuccess) onSuccess();
        } catch (err) {
            toast({
                title: "Synchronization Failure",
                description: err.message,
                variant: "destructive",
            });
        } finally {
            setSubmitting(false);
        }
    };

    const onInvalid = (errors) => {
        const errorMessages = Object.keys(errors).map(key => errors[key].message).join(", ");
        toast({
            title: "Reconfiguration Failed",
            description: `Please correct the following parameters: ${errorMessages}`,
            variant: "destructive",
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl max-h-[90vh] p-0 rounded-[2.5rem] border-border/50 bg-card/95 backdrop-blur-3xl shadow-3xl overflow-hidden flex flex-col focus:outline-none animate-in fade-in zoom-in-95 duration-500">
                {/* Static Header */}
                <div className="p-8 pb-6 border-b border-border/10 bg-gradient-to-br from-amber-500/[0.05] to-transparent flex-shrink-0">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20 shadow-xl shadow-amber-500/5">
                            <Edit3 className="w-7 h-7 text-amber-600" />
                        </div>
                        <div>
                            <DialogTitle className="text-3xl font-black font-display tracking-tight text-foreground uppercase tracking-widest">
                                Reconfigure Protocol
                            </DialogTitle>
                            <DialogDescription className="text-sm text-muted-foreground font-medium mt-1">
                                Modify the parameters for this active recruitment sequence.
                            </DialogDescription>
                        </div>
                    </div>
                </div>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit, onInvalid)} className="flex-1 flex flex-col min-h-0 overflow-hidden">
                        {/* Scrollable Form Body */}
                        <div className="flex-1 overflow-y-auto p-8 pt-6 pr-2 space-y-10 custom-scrollbar">
                            {/* Identity Section */}
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 opacity-60">
                                    <span className="text-[10px] font-black uppercase tracking-[3px] text-primary">01</span>
                                    <div className="h-px flex-1 bg-border/20" />
                                    <span className="text-[10px] font-black uppercase tracking-[3px] text-muted-foreground">Identity Schema</span>
                                </div>

                                <div className="grid gap-6 sm:grid-cols-2">
                                    <FormField
                                        control={form.control}
                                        name="title"
                                        render={({ field }) => (
                                            <FormItem className="sm:col-span-2">
                                                <FormLabel className="text-[11px] font-black uppercase tracking-widest text-muted-foreground/80 pl-1">Protocol Title</FormLabel>
                                                <FormControl>
                                                    <div className="relative group">
                                                        <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
                                                        <Input
                                                            placeholder="e.g. Lead Architecture Engineer"
                                                            className="h-14 pl-12 rounded-2xl border-border/50 bg-secondary/20 focus:bg-background transition-all font-bold tracking-tight"
                                                            {...field}
                                                        />
                                                    </div>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="companyName"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-[11px] font-black uppercase tracking-widest text-muted-foreground/80 pl-1">Organization (Read-only)</FormLabel>
                                                <FormControl>
                                                    <div className="relative group">
                                                        <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/20 transition-colors" />
                                                        <Input
                                                            disabled
                                                            placeholder="Entity Name"
                                                            className="h-14 pl-12 rounded-2xl border-border/30 bg-secondary/10 opacity-60 cursor-not-allowed font-bold tracking-tight"
                                                            {...field}
                                                        />
                                                    </div>
                                                </FormControl>
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="location"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-[11px] font-black uppercase tracking-widest text-muted-foreground/80 pl-1">Deployment Node</FormLabel>
                                                <FormControl>
                                                    <div className="relative group">
                                                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
                                                        <Input
                                                            placeholder="Location / Remote"
                                                            className="h-14 pl-12 rounded-2xl border-border/50 bg-secondary/20 focus:bg-background transition-all font-bold tracking-tight"
                                                            {...field}
                                                        />
                                                    </div>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </div>

                            {/* Technical Specifications Section */}
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 opacity-60">
                                    <span className="text-[10px] font-black uppercase tracking-[3px] text-primary">02</span>
                                    <div className="h-px flex-1 bg-border/20" />
                                    <span className="text-[10px] font-black uppercase tracking-[3px] text-muted-foreground">System Specs</span>
                                </div>

                                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                    <FormField
                                        control={form.control}
                                        name="department"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-[11px] font-black uppercase tracking-widest text-muted-foreground/80 pl-1">Division</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger className="h-14 rounded-2xl border-border/50 bg-secondary/20 font-bold">
                                                            <SelectValue placeholder="Select Division" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent className="rounded-[1.5rem] bg-card/90 backdrop-blur-xl border-border/50 p-2">
                                                        {departments.map((dept) => (
                                                            <SelectItem key={dept} value={dept.toLowerCase()} className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">
                                                                {dept}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="type"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-[11px] font-black uppercase tracking-widest text-muted-foreground/80 pl-1">Commitment Model</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger className="h-14 rounded-2xl border-border/50 bg-secondary/20 font-bold">
                                                            <SelectValue placeholder="Contract Type" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent className="rounded-[1.5rem] bg-card/90 backdrop-blur-xl border-border/50 p-2">
                                                        <SelectItem value="full-time" className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">Full-time</SelectItem>
                                                        <SelectItem value="part-time" className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">Part-time</SelectItem>
                                                        <SelectItem value="contract" className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">Contract</SelectItem>
                                                        <SelectItem value="internship" className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">Internship</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <div className="flex flex-col gap-2">
                                        <FormLabel className="text-[11px] font-black uppercase tracking-widest text-muted-foreground/80 pl-1">Tenure Window (Years)</FormLabel>
                                        <div className="flex items-center gap-2">
                                            <FormField
                                                control={form.control}
                                                name="experienceMin"
                                                render={({ field }) => (
                                                    <FormControl>
                                                        <Input type="number" className="h-14 rounded-2xl border-border/50 bg-secondary/20 text-center font-black" {...field} />
                                                    </FormControl>
                                                )}
                                            />
                                            <span className="text-muted-foreground opacity-30">—</span>
                                            <FormField
                                                control={form.control}
                                                name="experienceMax"
                                                render={({ field }) => (
                                                    <FormControl>
                                                        <Input type="number" className="h-14 rounded-2xl border-border/50 bg-secondary/20 text-center font-black" {...field} />
                                                    </FormControl>
                                                )}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Economic Rewards Section */}
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 opacity-60">
                                    <span className="text-[10px] font-black uppercase tracking-[3px] text-primary">03</span>
                                    <div className="h-px flex-1 bg-border/20" />
                                    <span className="text-[10px] font-black uppercase tracking-[3px] text-muted-foreground">Compensation Matrix</span>
                                </div>

                                <div className="grid gap-6 sm:grid-cols-3">
                                    <FormField
                                        control={form.control}
                                        name="salaryCurrency"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-[11px] font-black uppercase tracking-widest text-muted-foreground/80 pl-1">Currency</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger className="h-14 rounded-2xl border-border/50 bg-secondary/20 font-bold">
                                                            <SelectValue placeholder="Currency" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent className="rounded-[1.5rem] bg-card/90 backdrop-blur-xl border-border/50 p-2">
                                                        <SelectItem value="USD" className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">USD ($)</SelectItem>
                                                        <SelectItem value="INR" className="rounded-xl py-2.5 font-bold uppercase text-[10px] tracking-widest">INR (₹)</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="salaryMin"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-[11px] font-black uppercase tracking-widest text-muted-foreground/80 pl-1">Lower Bound</FormLabel>
                                                <FormControl>
                                                    <div className="relative group">
                                                        <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-emerald-500 transition-colors" />
                                                        <Input
                                                            type="number"
                                                            placeholder="Base"
                                                            className="h-14 pl-12 rounded-2xl border-border/50 bg-secondary/20 focus:bg-background transition-all font-black tracking-tight"
                                                            {...field}
                                                        />
                                                    </div>
                                                </FormControl>
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="salaryMax"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-[11px] font-black uppercase tracking-widest text-muted-foreground/80 pl-1">Upper Bound</FormLabel>
                                                <FormControl>
                                                    <div className="relative group">
                                                        <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-emerald-500 transition-colors" />
                                                        <Input
                                                            type="number"
                                                            placeholder="Peak"
                                                            className="h-14 pl-12 rounded-2xl border-border/50 bg-secondary/20 focus:bg-background transition-all font-black tracking-tight"
                                                            {...field}
                                                        />
                                                    </div>
                                                </FormControl>
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </div>

                            {/* Skills Engine Section */}
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 opacity-60">
                                    <span className="text-[10px] font-black uppercase tracking-[3px] text-primary">04</span>
                                    <div className="h-px flex-1 bg-border/20" />
                                    <span className="text-[10px] font-black uppercase tracking-[3px] text-muted-foreground">Expertise Markers</span>
                                </div>

                                <div className="relative group p-6 rounded-[2rem] border border-dashed border-border/50 bg-secondary/5 transition-all hover:bg-secondary/10 hover:border-primary/30">
                                    <div className="flex gap-4">
                                        <div className="relative flex-1">
                                            <Zap className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary opacity-50" />
                                            <Input
                                                placeholder="Add expertise (e.g. Next.js, PyTorch)..."
                                                value={skillInput}
                                                onChange={(e) => setSkillInput(e.target.value)}
                                                onKeyDown={handleKeyDown}
                                                className="h-14 pl-12 rounded-2xl border-border/30 bg-background/50 focus:bg-background shadow-inner font-bold"
                                            />
                                        </div>
                                        <Button
                                            type="button"
                                            onClick={addSkill}
                                            className="h-14 px-8 rounded-2xl bg-secondary hover:bg-secondary/80 text-foreground font-black text-[10px] uppercase tracking-widest border border-border/50 transition-all active:scale-95"
                                        >
                                            Inject
                                        </Button>
                                    </div>

                                    {skills.length > 0 && (
                                        <div className="flex flex-wrap gap-2.5 mt-6">
                                            {skills.map((skill) => (
                                                <Badge
                                                    key={skill}
                                                    className="pl-3 pr-1.5 py-1.5 rounded-xl bg-primary/10 text-primary border border-primary/20 text-[10px] font-black uppercase tracking-widest flex items-center gap-2 group/tag animate-in fade-in slide-in-from-left-2 transition-all hover:bg-primary/20"
                                                >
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
                            </div>

                            {/* Narrative Brief Section */}
                            <div className="space-y-6 pb-4">
                                <div className="flex items-center gap-3 opacity-60">
                                    <span className="text-[10px] font-black uppercase tracking-[3px] text-primary">05</span>
                                    <div className="h-px flex-1 bg-border/20" />
                                    <span className="text-[10px] font-black uppercase tracking-[3px] text-muted-foreground">Protocol Narrative</span>
                                </div>

                                <FormField
                                    control={form.control}
                                    name="description"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-[11px] font-black uppercase tracking-widest text-muted-foreground/80 pl-1 flex items-center gap-2">
                                                Core Mission Brief
                                            </FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <Textarea
                                                        placeholder="Detail the mission objectives..."
                                                        className="min-h-[220px] rounded-[2rem] border-border/50 bg-secondary/20 focus:bg-background p-6 font-medium text-md leading-relaxed transition-all resize-none shadow-inner"
                                                        {...field}
                                                    />
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        {/* Fixed Footer */}
                        <div className="flex items-center justify-between p-8 pt-4 border-t border-white/10 bg-card/50 backdrop-blur-xl flex-shrink-0">
                            <div className="flex items-center gap-4">
                                <ShieldCheck className="w-6 h-6 text-emerald-500 opacity-60" />
                                <span className="text-[11px] font-black text-muted-foreground/60 uppercase tracking-[3px]">
                                    Schema Validated
                                </span>
                            </div>
                            <div className="flex gap-6">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => onOpenChange(false)}
                                    className="h-14 px-10 rounded-2xl font-black text-[11px] uppercase tracking-[3px] text-muted-foreground hover:bg-secondary transition-all"
                                >
                                    Discard Changes
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={submitting}
                                    className="h-14 px-12 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-black text-sm uppercase tracking-[3px] shadow-2xl shadow-amber-500/30 flex items-center gap-4 transition-all active:scale-95 disabled:opacity-50"
                                >
                                    {submitting ? (
                                        <Loader2 className="w-6 h-6 animate-spin" />
                                    ) : (
                                        <Zap className="w-6 h-6" />
                                    )}
                                    Synchronize Protocol
                                </Button>
                            </div>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
