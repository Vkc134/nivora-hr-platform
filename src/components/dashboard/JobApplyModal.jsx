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
    const [previewScore, setPreviewScore] = useState(null);
    const [previewLabel, setPreviewLabel] = useState("");
    const [isCheckingMatch, setIsCheckingMatch] = useState(false);
    const [isGeneratingCL, setIsGeneratingCL] = useState(false);

    const hasProfileResume = !!user?.profile?.resume_url;

    const handleGenerateAI = async () => {
        if (!useProfileResume && !resumeFile) {
            toast.error("Please upload a resume first to generate a tailored cover letter");
            return;
        }

        setIsGeneratingCL(true);
        try {
            const data = await api.generateCoverLetter(job.id, useProfileResume ? null : resumeFile);
            setCoverLetter(data.cover_letter);
            toast.success("AI Cover Letter generated!");
        } catch (err) {
            toast.error(err.message || "Generation failed");
        } finally {
            setIsGeneratingCL(false);
        }
    };

    const handleCheckMatch = async (e) => {
        if (e) e.preventDefault();

        if (!useProfileResume && !resumeFile) {
            toast.error("Please upload a resume first");
            return;
        }

        setIsCheckingMatch(true);
        try {
            const data = await api.previewMatch(job.id, useProfileResume ? null : resumeFile);
            setPreviewScore(data.score);
            setPreviewLabel(data.label);
            toast.success(`Analysis Complete: ${data.score}% Match!`);
        } catch (err) {
            toast.error(err.message || "Match checking failed");
        } finally {
            setIsCheckingMatch(false);
        }
    };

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
                                onClick={() => {
                                    setUseProfileResume(true);
                                    setPreviewScore(null);
                                }}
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
                            onClick={() => {
                                setUseProfileResume(false);
                                setPreviewScore(null);
                            }}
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
                                        onChange={(e) => {
                                            setResumeFile(e.target.files[0]);
                                            setPreviewScore(null);
                                        }}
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

                        {/* AI Match Preview Button & Result */}
                        <div className="pt-2">
                            {previewScore !== null ? (
                                <div className={`p-4 rounded-xl border-2 flex items-center justify-between bg-white ${previewScore >= 80 ? "border-emerald-200" :
                                    previewScore >= 50 ? "border-amber-200" : "border-rose-200"
                                    }`}>
                                    <div className="flex items-center gap-3">
                                        <div className={`w-12 h-12 rounded-full border-4 flex items-center justify-center text-lg font-bold ${previewScore >= 80 ? "border-emerald-500 text-emerald-600 bg-emerald-50" :
                                            previewScore >= 50 ? "border-amber-500 text-amber-600 bg-amber-50" :
                                                "border-rose-500 text-rose-600 bg-rose-50"
                                            }`}>
                                            {previewScore}%
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold">{previewLabel}</p>
                                            <p className="text-xs text-muted-foreground">AI Match Score Preview</p>
                                        </div>
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={handleCheckMatch}
                                        disabled={isCheckingMatch}
                                        className="h-8 text-xs"
                                    >
                                        {isCheckingMatch ? "Checking..." : "Re-Check"}
                                    </Button>
                                </div>
                            ) : (
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full border-dashed border-2 hover:bg-primary/5 hover:border-primary/50 group"
                                    onClick={handleCheckMatch}
                                    disabled={isCheckingMatch || (!useProfileResume && !resumeFile)}
                                >
                                    {isCheckingMatch ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                            Analyzing Resume Compatibility...
                                        </>
                                    ) : (
                                        <>
                                            <Check className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
                                            Check AI Match Score Before Applying
                                        </>
                                    )}
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Cover Letter */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="cover-letter" className="text-base">Cover Letter (Optional)</Label>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={handleGenerateAI}
                                disabled={isGeneratingCL || (!useProfileResume && !resumeFile)}
                                className="text-xs h-8 text-primary hover:text-primary hover:bg-primary/10 gap-1.5"
                            >
                                {isGeneratingCL ? (
                                    <>
                                        <Loader2 className="w-3 h-3 animate-spin" />
                                        Drafting...
                                    </>
                                ) : (
                                    <>
                                        <Upload className="w-3 h-3" />
                                        Draft with AI
                                    </>
                                )}
                            </Button>
                        </div>
                        <Textarea
                            id="cover-letter"
                            placeholder="Briefly explain why you're a good fit for this role..."
                            className="min-h-[150px] text-sm leading-relaxed"
                            value={coverLetter}
                            onChange={(e) => setCoverLetter(e.target.value)}
                        />
                        <p className="text-[10px] text-muted-foreground text-right italic">
                            Tip: AI drafts are based on your selected resume and job description.
                        </p>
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
