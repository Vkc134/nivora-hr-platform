import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
    Mail, Phone, MapPin, Briefcase, GraduationCap, Award,
    FileText, Calendar, Star, Loader2, Lock, ShieldCheck,
    Clock, DollarSign, Building2, User2, EyeOff
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { ResumePreviewModal } from "./ResumePreviewModal";
import { Download, ScanEye } from "lucide-react";

const stageConfig = {
    new: { label: "New", className: "bg-blue-500/10 text-blue-500" },
    screening: { label: "Screening", className: "bg-purple-500/10 text-purple-500" },
    interview: { label: "Interview", className: "bg-amber-500/10 text-amber-500" },
    offer: { label: "Offer", className: "bg-teal-500/10 text-teal-500" },
    hired: { label: "Hired", className: "bg-emerald-500/10 text-emerald-500" },
    rejected: { label: "Rejected", className: "bg-muted text-muted-foreground" },
    applied: { label: "Applied", className: "bg-blue-500/10 text-blue-500" },
};

export function CandidateDetailView({ candidateId, open, onOpenChange, onResumeRequest, onResumeView }) {
    const [candidate, setCandidate] = useState(null);
    const [loading, setLoading] = useState(false);
    const [note, setNote] = useState("");
    const [requestingResume, setRequestingResume] = useState(false);
    const [previewOpen, setPreviewOpen] = useState(false);

    useEffect(() => {
        if (!candidateId || !open) {
            setCandidate(null);
            return;
        }
        const fetchDetail = async () => {
            setLoading(true);
            try {
                const data = await api.getCandidateDetail(candidateId);
                setCandidate(data);
            } catch (err) {
                toast.error("Failed to load candidate details: " + err.message);
                onOpenChange(false);
            } finally {
                setLoading(false);
            }
        };
        fetchDetail();
    }, [candidateId, open]);

    const handleAddNote = () => {
        if (!note.trim()) return;
        toast.success("Internal note added");
        setNote("");
    };

    const handleResumeRequest = async () => {
        if (!candidate) return;
        setRequestingResume(true);
        try {
            const response = await api.requestResumeAccess(candidate.id);
            if (response.auto_approved) {
                setCandidate(prev => ({
                    ...prev,
                    resume_requested_by_hr: true,
                    resume_unlocked_by_admin: true
                }));
                toast.success(response.message || "Resume automatically unlocked!");
            } else {
                setCandidate(prev => ({
                    ...prev,
                    resume_requested_by_hr: true
                }));
                toast.success("Resume access request sent to Admin for approval");
            }
        } catch (err) {
            toast.error("Failed to request resume: " + err.message);
        } finally {
            setRequestingResume(false);
        }
    };

    const handleViewResume = () => {
        if (!candidate?.resume_unlocked_by_admin) {
            toast.error("Resume not yet unlocked by admin");
            return;
        }
        setPreviewOpen(true);
    };

    const handleDownloadResume = () => {
        if (!candidate?.resume_unlocked_by_admin) {
            toast.error("Resume not yet unlocked by admin");
            return;
        }
        if (candidate.resume_url) {
            const url = candidate.resume_url.startsWith("http")
                ? candidate.resume_url
                : `${import.meta.env.VITE_API_URL || "http://localhost:8000"}${candidate.resume_url}`;

            const link = document.createElement('a');
            link.href = url;
            link.download = `Resume_${candidate.candidate_name.replace(/\s+/g, '_')}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } else {
            toast.info("No resume file available");
        }
    };

    if (!open) return null;

    const stage = candidate ? (stageConfig[candidate.status] || stageConfig.new) : stageConfig.new;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl p-0 overflow-hidden max-h-[90vh]">
                {loading || !candidate ? (
                    <div className="flex items-center justify-center py-24">
                        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                    </div>
                ) : (
                    <div className="flex h-full flex-col md:flex-row">
                        {/* Sidebar / Profile Info */}
                        <div className="w-full md:w-80 bg-secondary/30 p-6 border-r flex flex-col items-center text-center">
                            <Avatar className="w-24 h-24 mb-4 ring-2 ring-primary/20">
                                <AvatarFallback className="text-2xl bg-primary/10 text-primary">
                                    {candidate.candidate_name?.startsWith("Candidate #") ? "C#" : candidate.candidate_name?.charAt(0)}
                                </AvatarFallback>
                            </Avatar>
                            <h3 className="text-xl font-bold">{candidate.candidate_name}</h3>
                            <p className="text-sm text-primary font-medium mb-2">{candidate.headline || "Candidate"}</p>

                            <div className="flex flex-wrap gap-2 justify-center mb-4">
                                {candidate.match_score != null && (
                                    <Badge variant="secondary" className="bg-primary/10 text-primary">
                                        Match: {candidate.match_score}%
                                    </Badge>
                                )}
                                <Badge variant="outline" className={stage.className}>
                                    {stage.label}
                                </Badge>
                            </div>

                            {/* Masked Contact Info */}
                            <div className="w-full space-y-3 text-left pt-4 border-t">
                                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                    <Mail className="w-4 h-4 flex-shrink-0" />
                                    <div className="flex items-center gap-1.5">
                                        <EyeOff className="w-3 h-3" />
                                        <span className="italic">{candidate.candidate_email}</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                    <Phone className="w-4 h-4 flex-shrink-0" />
                                    <div className="flex items-center gap-1.5">
                                        <EyeOff className="w-3 h-3" />
                                        <span className="italic">{candidate.candidate_phone}</span>
                                    </div>
                                </div>
                                {candidate.location && (
                                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                        <MapPin className="w-4 h-4 flex-shrink-0" />
                                        <span>{candidate.location}</span>
                                    </div>
                                )}
                            </div>

                            {/* Security Notice */}
                            <div className="mt-4 w-full p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/10">
                                <p className="text-[10px] text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                                    <ShieldCheck className="w-3 h-3 flex-shrink-0" />
                                    Contact info masked for PII protection
                                </p>
                            </div>

                            {/* Resume Button */}
                            <div className="mt-6 w-full">
                                {candidate.resume_unlocked_by_admin ? (
                                    <div className="flex flex-col gap-2 w-full">
                                        <Button
                                            className="w-full gap-2 bg-primary hover:bg-primary/90 text-white font-bold h-11 shadow-lg shadow-primary/20"
                                            onClick={handleViewResume}
                                        >
                                            <ScanEye className="w-4 h-4" />
                                            Preview Resume
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="w-full gap-2 border-emerald-500/30 text-emerald-600 hover:bg-emerald-50 font-bold"
                                            onClick={handleDownloadResume}
                                        >
                                            <Download className="w-4 h-4" />
                                            Download File
                                        </Button>
                                    </div>
                                ) : candidate.resume_requested_by_hr ? (
                                    <Button variant="outline" className="w-full gap-2 text-amber-600 border-amber-500/30" disabled>
                                        <Clock className="w-4 h-4" />
                                        Pending Admin Approval
                                    </Button>
                                ) : (
                                    <Button
                                        variant="outline"
                                        className="w-full gap-2"
                                        onClick={handleResumeRequest}
                                        disabled={requestingResume}
                                    >
                                        {requestingResume ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <Lock className="w-4 h-4" />
                                        )}
                                        🔒 Request Resume Access
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Main Content */}
                        <div className="flex-1 p-6">
                            <ScrollArea className="h-[calc(90vh-100px)]">
                                <Tabs defaultValue="overview" className="w-full">
                                    <TabsList className="mb-6">
                                        <TabsTrigger value="overview">Overview</TabsTrigger>
                                        <TabsTrigger value="experience">Experience & Skills</TabsTrigger>
                                        <TabsTrigger value="compensation">Compensation</TabsTrigger>
                                        <TabsTrigger value="notes">Notes</TabsTrigger>
                                    </TabsList>

                                    {/* Overview */}
                                    <TabsContent value="overview" className="space-y-6">
                                        {candidate.bio && (
                                            <section>
                                                <h4 className="text-sm font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
                                                    <User2 className="w-4 h-4 text-primary" /> Bio
                                                </h4>
                                                <p className="text-sm text-muted-foreground leading-relaxed">{candidate.bio}</p>
                                            </section>
                                        )}

                                        <section>
                                            <h4 className="text-sm font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
                                                <Star className="w-4 h-4 text-primary" /> Key Skills
                                            </h4>
                                            <div className="flex flex-wrap gap-2">
                                                {(candidate.skills || []).length > 0 ? (
                                                    candidate.skills.map(skill => (
                                                        <Badge key={skill} variant="secondary" className="px-3 py-1 font-normal">
                                                            {skill}
                                                        </Badge>
                                                    ))
                                                ) : (
                                                    <p className="text-sm text-muted-foreground italic">No skills listed</p>
                                                )}
                                            </div>
                                        </section>

                                        <section>
                                            <h4 className="text-sm font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
                                                <GraduationCap className="w-4 h-4 text-primary" /> Education
                                            </h4>
                                            {candidate.education ? (
                                                <div className="p-4 rounded-lg bg-secondary/20">
                                                    <p className="font-medium text-sm">{candidate.education}</p>
                                                </div>
                                            ) : (
                                                <p className="text-sm text-muted-foreground italic">No education info available</p>
                                            )}
                                        </section>

                                        {(candidate.certifications || []).length > 0 && (
                                            <section>
                                                <h4 className="text-sm font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
                                                    <Award className="w-4 h-4 text-primary" /> Certifications
                                                </h4>
                                                <div className="grid grid-cols-2 gap-2">
                                                    {candidate.certifications.map((cert, i) => (
                                                        <div key={i} className="p-3 border rounded-md text-sm">{cert}</div>
                                                    ))}
                                                </div>
                                            </section>
                                        )}

                                        {candidate.projects && (
                                            <section>
                                                <h4 className="text-sm font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
                                                    <Briefcase className="w-4 h-4 text-primary" /> Projects
                                                </h4>
                                                <p className="text-sm text-muted-foreground">{candidate.projects}</p>
                                            </section>
                                        )}
                                    </TabsContent>

                                    {/* Experience & Skills */}
                                    <TabsContent value="experience" className="space-y-6">
                                        <section>
                                            <h4 className="text-sm font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
                                                <Briefcase className="w-4 h-4 text-primary" /> Experience Summary
                                            </h4>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="p-4 rounded-lg bg-secondary/20">
                                                    <p className="text-xs text-muted-foreground mb-1">Total Experience</p>
                                                    <p className="font-bold text-lg">{candidate.experience_years} years</p>
                                                </div>
                                                {candidate.relevant_experience != null && (
                                                    <div className="p-4 rounded-lg bg-secondary/20">
                                                        <p className="text-xs text-muted-foreground mb-1">Relevant Experience</p>
                                                        <p className="font-bold text-lg">{candidate.relevant_experience} years</p>
                                                    </div>
                                                )}
                                                <div className="p-4 rounded-lg bg-secondary/20">
                                                    <p className="text-xs text-muted-foreground mb-1">Fresher</p>
                                                    <p className="font-bold text-lg">{candidate.is_fresher ? "Yes" : "No"}</p>
                                                </div>
                                                <div className="p-4 rounded-lg bg-secondary/20">
                                                    <p className="text-xs text-muted-foreground mb-1">Currently Working</p>
                                                    <p className="font-bold text-lg">{candidate.is_currently_working ? "Yes" : "No"}</p>
                                                </div>
                                            </div>
                                        </section>

                                        {candidate.current_company && (
                                            <section>
                                                <h4 className="text-sm font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
                                                    <Building2 className="w-4 h-4 text-primary" /> Current Company
                                                </h4>
                                                <div className="p-4 rounded-lg bg-secondary/20">
                                                    <p className="font-medium">{candidate.current_company}</p>
                                                </div>
                                            </section>
                                        )}

                                        {candidate.previous_companies && (
                                            <section>
                                                <h4 className="text-sm font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
                                                    <Building2 className="w-4 h-4 text-muted-foreground" /> Previous Companies
                                                </h4>
                                                <p className="text-sm text-muted-foreground">{candidate.previous_companies}</p>
                                            </section>
                                        )}

                                        <section>
                                            <h4 className="text-sm font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
                                                <Star className="w-4 h-4 text-primary" /> Skills
                                            </h4>
                                            <div className="flex flex-wrap gap-2">
                                                {(candidate.skills || []).map(skill => (
                                                    <Badge key={skill} variant="secondary" className="px-3 py-1 font-normal uppercase text-[10px]">
                                                        {skill}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </section>
                                    </TabsContent>

                                    {/* Compensation */}
                                    <TabsContent value="compensation" className="space-y-6">
                                        <section>
                                            <h4 className="text-sm font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
                                                <DollarSign className="w-4 h-4 text-primary" /> Compensation Details
                                            </h4>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="p-4 rounded-lg bg-secondary/20">
                                                    <p className="text-xs text-muted-foreground mb-1">Current CTC</p>
                                                    <p className="font-bold text-lg">
                                                        {candidate.current_ctc != null ? `₹${candidate.current_ctc.toLocaleString()} LPA` : "Not Disclosed"}
                                                    </p>
                                                </div>
                                                <div className="p-4 rounded-lg bg-secondary/20">
                                                    <p className="text-xs text-muted-foreground mb-1">Expected CTC</p>
                                                    <p className="font-bold text-lg">
                                                        {candidate.expected_ctc != null ? `₹${candidate.expected_ctc.toLocaleString()} LPA` : "Not Disclosed"}
                                                    </p>
                                                </div>
                                            </div>
                                        </section>

                                        <section>
                                            <h4 className="text-sm font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
                                                <Clock className="w-4 h-4 text-primary" /> Notice Period & Availability
                                            </h4>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="p-4 rounded-lg bg-secondary/20">
                                                    <p className="text-xs text-muted-foreground mb-1">Notice Period</p>
                                                    <p className="font-bold text-lg">{candidate.notice_period || "Not specified"}</p>
                                                </div>
                                                <div className="p-4 rounded-lg bg-secondary/20">
                                                    <p className="text-xs text-muted-foreground mb-1">Application Stage</p>
                                                    <Badge className={stage.className}>{stage.label}</Badge>
                                                </div>
                                            </div>
                                        </section>
                                    </TabsContent>

                                    {/* Notes */}
                                    <TabsContent value="notes" className="space-y-6">
                                        <div className="space-y-4">
                                            <Label className="text-sm font-medium">Add Internal Note</Label>
                                            <Textarea
                                                placeholder="Write your observations about this candidate..."
                                                value={note}
                                                onChange={(e) => setNote(e.target.value)}
                                            />
                                            <div className="flex justify-end">
                                                <Button onClick={handleAddNote} disabled={!note.trim()}>Add Note</Button>
                                            </div>
                                        </div>

                                        <div className="pt-6 border-t space-y-4">
                                            <h4 className="text-sm font-semibold flex items-center gap-2">
                                                <Calendar className="w-4 h-4" /> Application Timeline
                                            </h4>
                                            <div className="space-y-4">
                                                <div className="bg-muted/30 p-3 rounded-md">
                                                    <p className="text-xs text-muted-foreground mb-1">
                                                        Applied • {new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(new Date(candidate.created_at))}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        Application submitted for {candidate.job?.title || "position"}
                                                    </p>
                                                </div>
                                                {candidate.resume_requested_by_hr && (
                                                    <div className="bg-amber-500/5 p-3 rounded-md border border-amber-500/10">
                                                        <p className="text-xs text-amber-600 dark:text-amber-400 mb-1">Resume Access</p>
                                                        <p className="text-sm text-muted-foreground">
                                                            {candidate.resume_unlocked_by_admin
                                                                ? "✅ Admin has approved resume access"
                                                                : "⏳ Resume access requested, pending admin approval"}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </TabsContent>
                                </Tabs>
                            </ScrollArea>
                        </div>
                    </div>
                )}
            </DialogContent>
            <ResumePreviewModal
                open={previewOpen}
                onOpenChange={setPreviewOpen}
                applicationId={candidate?.id}
                candidateName={candidate?.candidate_name}
            />
        </Dialog>
    );
}
