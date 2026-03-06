import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { FileText, Upload, Check, Loader2, AlertCircle } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { useUser } from "@/contexts/UserContext";

export function JobApplyModal({ job, open, onOpenChange, onSuccess }) {
    const { user, refreshUser } = useUser();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [coverLetter, setCoverLetter] = useState("");
    const [resumeFile, setResumeFile] = useState(null);
    const [useProfileResume, setUseProfileResume] = useState(!!user?.profile?.resume_url);

    const hasProfileResume = !!user?.profile?.resume_url;

    const handleSubmit = async () => {
        if (!useProfileResume && !resumeFile) {
            toast.error("Please upload a resume or use your profile resume");
            return;
        }

        setIsSubmitting(true);
        try {
            if (!useProfileResume && resumeFile) {
                // Apply with new resume
                await api.applyToJobWithResume(job.id, coverLetter, resumeFile);
                // Refresh user as profile might be updated from the new resume parse
                await refreshUser();
            } else {
                // Apply with existing profile resume
                await api.applyToJob(job.id, coverLetter);
            }

            toast.success("Application submitted successfully!");
            if (onSuccess) onSuccess();
            onOpenChange(false);
        } catch (err) {
            toast.error(err.message || "Failed to submit application");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Apply for {job.title}</DialogTitle>
                    <DialogDescription>
                        {job.company_name || job.company?.name || "The Employer"} is looking for your talent.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Resume Selection */}
                    <div className="space-y-3">
                        <Label className="text-base">Resume *</Label>

                        {hasProfileResume && (
                            <div
                                className={`flex items-center justify-between p-3 rounded-xl border-2 cursor-pointer transition-all ${useProfileResume ? "border-primary bg-primary/5" : "border-border hover:border-border/80"
                                    }`}
                                onClick={() => setUseProfileResume(true)}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                                        <FileText className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">Use Resume from Profile</p>
                                        <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                                            {user.profile.resume_name || "your_resume.pdf"}
                                        </p>
                                    </div>
                                </div>
                                {useProfileResume && <Check className="w-5 h-5 text-primary" />}
                            </div>
                        )}

                        <div
                            className={`space-y-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${!useProfileResume ? "border-primary bg-primary/5" : "border-border hover:border-border/80"
                                }`}
                            onClick={() => setUseProfileResume(false)}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-600">
                                        <Upload className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">Upload New Resume</p>
                                        <p className="text-xs text-muted-foreground">PDF or Word (max 5MB)</p>
                                    </div>
                                </div>
                                {!useProfileResume && <Check className="w-5 h-5 text-primary" />}
                            </div>

                            {!useProfileResume && (
                                <div className="pt-2" onClick={(e) => e.stopPropagation()}>
                                    <Input
                                        type="file"
                                        accept=".pdf,.doc,.docx"
                                        onChange={(e) => setResumeFile(e.target.files[0])}
                                        className="cursor-pointer"
                                    />
                                    {resumeFile && (
                                        <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
                                            <Check className="w-3 h-3" /> Selected: {resumeFile.name}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>

                        {!hasProfileResume && useProfileResume && (
                            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-200 text-amber-600 flex gap-2">
                                <AlertCircle className="w-5 h-5 shrink-0" />
                                <p className="text-xs">
                                    You haven't uploaded a resume to your profile yet. Please upload a new one below.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Cover Letter */}
                    <div className="space-y-2">
                        <Label htmlFor="cover-letter" className="text-base">Cover Letter (Optional)</Label>
                        <Textarea
                            id="cover-letter"
                            placeholder="Briefly explain why you're a good fit for this role..."
                            className="min-h-[120px]"
                            value={coverLetter}
                            onChange={(e) => setCoverLetter(e.target.value)}
                        />
                    </div>
                </div>

                <DialogFooter className="flex flex-col sm:flex-row gap-3">
                    <Button
                        variant="ghost"
                        onClick={() => onOpenChange(false)}
                        disabled={isSubmitting}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={isSubmitting || (!useProfileResume && !resumeFile && !hasProfileResume)}
                        className="flex-1"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                Submitting...
                            </>
                        ) : (
                            "Submit Application"
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
