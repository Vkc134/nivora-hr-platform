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
    Clock, DollarSign, Building2, User2, EyeOff,
    CheckCircle2, History, Send, Video, Trophy, Plus, X,
    Download, ScanEye, MessageSquare
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { useUser } from "@/contexts/UserContext";
import { ResumePreviewModal } from "./ResumePreviewModal";
import { InterviewScheduler } from "./InterviewScheduler";
import { OfferLetterComposer } from "./OfferLetterComposer";
import { CandidateChat } from "../CandidateChat";

const stageConfig = {
    new: { label: "Shortlisted", className: "bg-blue-500/10 text-blue-500 border-blue-500/20" },
    screening: { label: "Screening", className: "bg-purple-500/10 text-purple-500 border-purple-500/20" },
    interview: { label: "Interviewing", className: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20" },
    offer: { label: "Offer Sent", className: "bg-teal-500/10 text-teal-500 border-teal-500/20" },
    hired: { label: "Hired", className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" },
    rejected: { label: "Rejected", className: "bg-rose-500/10 text-rose-500 border-rose-500/20" },
    applied: { label: "Applied", className: "bg-blue-500/10 text-blue-500 border-blue-500/20" },
    pending_admin_review: { label: "Pending Review", className: "bg-amber-500/10 text-amber-500 border-amber-500/20" },
};

export function CandidateDetailView({ candidateId, open, onOpenChange, onResumeRequest, onResumeView }) {
    const { user } = useUser();
    const [candidate, setCandidate] = useState(null);
    const [loading, setLoading] = useState(false);
    const [note, setNote] = useState("");
    const [requestingResume, setRequestingResume] = useState(false);
    const [previewOpen, setPreviewOpen] = useState(false);
    const [chatOpen, setChatOpen] = useState(false);
    const [interviews, setInterviews] = useState([]);
    const [offer, setOffer] = useState(null);
    const [assessments, setAssessments] = useState([]);
    const [timeline, setTimeline] = useState([]);
    const [isScheduling, setIsScheduling] = useState(false);
    const [isAssigningAssessment, setIsAssigningAssessment] = useState(false);
    const [newAssessment, setNewAssessment] = useState({ title: "", description: "", duration_minutes: 60 });
    const [editingAssessmentId, setEditingAssessmentId] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [savingQuestions, setSavingQuestions] = useState(false);
    const [activeTab, setActiveTab] = useState("overview");

    useEffect(() => {
        if (!candidateId || !open) {
            setCandidate(null);
            return;
        }
        const fetchDetail = async () => {
            setLoading(true);
            try {
                const [appData, interviewData, assessmentData, offerData] = await Promise.all([
                    api.getCandidateDetail(candidateId),
                    api.get("/api/interviews/application/" + candidateId + "/slots"),
                    api.getAssessments(candidateId),
                    api.getOfferForApplication(candidateId)
                ]);
                setCandidate(appData);
                setInterviews(interviewData || []);
                setAssessments(assessmentData || []);
                setOffer(offerData);
                
                // Fetch timeline/history
                const history = await api.get(`/api/applications/${candidateId}/history`);
                setTimeline(history || []);
            } catch (err) {
                console.error(err);
                toast.error("Failed to load candidate protocols: " + err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchDetail();
    }, [candidateId, open]);

    const refreshCandidate = async () => {
        if (!candidateId) return;
        try {
            const appData = await api.getCandidateDetail(candidateId);
            setCandidate(appData);
            
            // Refresh other parts to be safe
            const [interviewData, offerData] = await Promise.all([
                api.get("/api/interviews/application/" + candidateId + "/slots"),
                api.getOfferForApplication(candidateId)
            ]);
            setInterviews(interviewData || []);
            setOffer(offerData);
            
            const history = await api.get(`/api/applications/${candidateId}/history`);
            setTimeline(history || []);
        } catch (err) {
            console.error("Refresh failed:", err);
        }
    };

    const handleUpdateStatus = async (newStatus) => {
        if (!candidateId) return;
        try {
            await api.updateApplication(candidateId, newStatus);
            toast.success(`Candidate status protocol updated to ${newStatus}`);
            refreshCandidate();
        } catch (err) {
            toast.error("Failed to update status: " + err.message);
        }
    };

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
                <DialogHeader className="sr-only">
                    <DialogTitle>Candidate Profile: {candidate?.candidate_name || "Detail View"}</DialogTitle>
                </DialogHeader>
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
                                    <Badge variant="secondary" className="bg-primary/10 text-primary border border-primary/20">
                                        Match: {candidate.match_score}%
                                    </Badge>
                                )}
                                
                                <div className="w-full mt-2">
                                    <select 
                                        value={candidate.status} 
                                        onChange={(e) => handleUpdateStatus(e.target.value)}
                                        className={cn(
                                            "w-full px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider border outline-none transition-all cursor-pointer",
                                            stage.className
                                        )}
                                    >
                                        {Object.entries(stageConfig).map(([key, cfg]) => (
                                            <option key={key} value={key} className="bg-background text-foreground font-bold">
                                                {cfg.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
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

                            {/* Recruitment Actions - Integrated into Tabs now, but keeping sidebar clean */}
                            {candidateId && (
                                <div className="mt-4 w-full flex flex-col gap-2 pt-4 border-t border-border/10">
                                    <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest text-left mb-2 opacity-50">
                                        Active Links
                                    </div>
                                    <Button 
                                        variant="outline"
                                        onClick={() => setActiveTab("messages")}
                                        className="h-10 px-4 rounded-xl gap-2 border-primary/20 hover:bg-primary/5 text-primary font-bold text-xs uppercase tracking-wider transition-all"
                                    >
                                        <MessageSquare className="w-4 h-4" />
                                        Initialize Protocol Link
                                    </Button>
                                </div>
                            )}

                            {/* Resume Button */}
                            <div className="mt-6 w-full">
                                {candidate.resume_unlocked_by_admin ? (
                                    <div className="flex flex-col gap-2 w-full">
                                        <Button
                                            className="w-full gap-2 bg-primary/90 hover:bg-primary text-white font-bold h-11 shadow-lg shadow-primary/20 transition-all active:scale-95"
                                            onClick={handleViewResume}
                                        >
                                            <ScanEye className="w-4 h-4" />
                                            Preview Resume
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="w-full gap-2 border-emerald-500/20 text-emerald-600 hover:bg-emerald-500/5 font-bold transition-all"
                                            onClick={handleDownloadResume}
                                        >
                                            <Download className="w-4 h-4" />
                                            Download File
                                        </Button>
                                    </div>
                                ) : candidate.resume_requested_by_hr ? (
                                    <Button variant="outline" className="w-full gap-2 text-amber-600 border-amber-500/30 font-bold h-11" disabled>
                                        <Clock className="w-4 h-4 animate-pulse" />
                                        Pending Admin Review
                                    </Button>
                                ) : (
                                    <Button
                                        variant="outline"
                                        className="w-full gap-3 h-11 rounded-xl border-primary/20 hover:bg-primary/5 transition-all text-primary font-bold shadow-sm"
                                        onClick={handleResumeRequest}
                                        disabled={requestingResume}
                                    >
                                        {requestingResume ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <Lock className="w-4 h-4" />
                                        )}
                                        Request Resume Access
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Main Content */}
                        <div className="flex-1 p-6">
                            <ScrollArea className="h-[calc(90vh-100px)]">
                                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                                    <TabsList className="mb-8 p-1 bg-secondary/15 rounded-2xl border border-border/40 backdrop-blur-xl flex-wrap h-auto min-h-[44px] justify-start gap-1">
                                        <TabsTrigger value="overview" className="rounded-xl px-3 py-1.5 font-bold text-[10px] uppercase tracking-wider data-[state=active]:bg-background data-[state=active]:shadow-lg transition-all">Overview</TabsTrigger>
                                        <TabsTrigger value="experience" className="rounded-xl px-3 py-1.5 font-bold text-[10px] uppercase tracking-wider data-[state=active]:bg-background transition-all">Experience</TabsTrigger>
                                        <TabsTrigger value="compensation" className="rounded-xl px-3 py-1.5 font-bold text-[10px] uppercase tracking-wider data-[state=active]:bg-background transition-all">Pay</TabsTrigger>
                                         <TabsTrigger value="interview" className="rounded-xl px-3 py-1.5 font-bold text-[10px] uppercase tracking-wider data-[state=active]:bg-amber-500/15 data-[state=active]:text-amber-500 transition-all">Interview</TabsTrigger>
                                         <TabsTrigger value="offer" className="rounded-xl px-3 py-1.5 font-bold text-[10px] uppercase tracking-wider data-[state=active]:bg-teal-500/15 data-[state=active]:text-teal-500 transition-all">Offer</TabsTrigger>
                                         <TabsTrigger value="assessment" className="rounded-xl px-3 py-1.5 font-bold text-[10px] uppercase tracking-wider data-[state=active]:bg-purple-500/15 data-[state=active]:text-purple-500 transition-all">Assessment</TabsTrigger>
                                        <TabsTrigger value="messages" className="rounded-xl px-3 py-1.5 font-bold text-[10px] uppercase tracking-wider data-[state=active]:bg-blue-500/15 data-[state=active]:text-blue-500 transition-all">Chat</TabsTrigger>
                                        <TabsTrigger value="timeline" className="rounded-xl px-3 py-1.5 font-bold text-[10px] uppercase tracking-wider data-[state=active]:bg-emerald-500/15 data-[state=active]:text-emerald-500 transition-all">History</TabsTrigger>
                                        <TabsTrigger value="notes" className="rounded-xl px-3 py-1.5 font-bold text-[10px] uppercase tracking-wider data-[state=active]:bg-background transition-all">Notes</TabsTrigger>
                                    </TabsList>

                                    {/* Cover Letter */}
                                    <TabsContent value="cover-letter" className="space-y-6">
                                        <section>
                                            <h4 className="text-sm font-semibold uppercase tracking-wider mb-4 flex items-center gap-2">
                                                <FileText className="w-5 h-5 text-primary" /> Application Cover Letter
                                            </h4>
                                            {candidate.cover_letter ? (
                                                <div className="p-8 rounded-[2rem] bg-secondary/5 border border-border/10 backdrop-blur-sm shadow-inner leading-relaxed text-sm whitespace-pre-wrap text-foreground/90 font-medium">
                                                    {candidate.cover_letter}
                                                </div>
                                            ) : (
                                                <div className="p-12 text-center rounded-2xl bg-secondary/10 border border-dashed border-border text-muted-foreground italic">
                                                    No cover letter was submitted with this application.
                                                </div>
                                            )}
                                        </section>
                                    </TabsContent>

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

                                    {/* Interview Hub */}
                                    <TabsContent value="interview" className="space-y-6">
                                        <div className="p-8 rounded-[2.5rem] bg-amber-500/[0.03] border border-amber-500/10 backdrop-blur-md">
                                            <div className="flex items-center justify-between mb-8">
                                                <h4 className="text-xs font-black uppercase tracking-[3px] flex items-center gap-3">
                                                    <Calendar className="w-5 h-5 text-amber-500" />
                                                    Scheduled Protocols
                                                </h4>
                                                <InterviewScheduler 
                                                    applicationId={candidate.id} 
                                                    onSuccess={() => {
                                                        refreshCandidate();
                                                    }}
                                                />
                                            </div>

                                            <div className="space-y-4">
                                                {interviews.length === 0 ? (
                                                    <div className="p-12 text-center rounded-3xl border border-dashed border-amber-500/20 opacity-40">
                                                        <Clock className="w-10 h-10 mx-auto mb-4 text-amber-500" />
                                                        <p className="text-[10px] font-black uppercase tracking-widest">No Temporal Nodes Established</p>
                                                    </div>
                                                ) : (
                                                    interviews.map((slot) => (
                                                        <div 
                                                            key={slot.id} 
                                                            className={cn(
                                                                "p-5 rounded-[2rem] border transition-all shadow-sm flex flex-wrap items-center justify-between gap-4 group",
                                                                slot.status === "available" 
                                                                    ? "bg-blue-500/[0.02] border-blue-500/10 hover:border-blue-500/30" 
                                                                    : "bg-card/60 border-border/40 hover:border-amber-500/30"
                                                            )}
                                                        >
                                                            <div className="flex items-center gap-4">
                                                                <div className={cn(
                                                                    "w-10 h-10 rounded-xl flex items-center justify-center border shadow-inner",
                                                                    slot.status === "available" ? "bg-blue-500/10 border-blue-500/20" : "bg-amber-500/10 border-amber-500/20"
                                                                )}>
                                                                    <Clock className={cn("w-5 h-5", slot.status === "available" ? "text-blue-500" : "text-amber-500")} />
                                                                </div>
                                                                <div>
                                                                    <div className="flex items-center gap-2">
                                                                        <p className="text-xs font-black uppercase tracking-tight">
                                                                            {new Intl.DateTimeFormat("en-US", { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(slot.start_time))}
                                                                        </p>
                                                                        <Badge variant="outline" className={cn(
                                                                            "text-[8px] h-4 px-1.5 font-black uppercase tracking-tighter border-0",
                                                                            slot.status === "available" ? "bg-blue-500/10 text-blue-500" : "bg-amber-500/10 text-amber-500"
                                                                        )}>
                                                                            {slot.status}
                                                                        </Badge>
                                                                    </div>
                                                                    <p className="text-[9px] font-bold text-muted-foreground/40 uppercase mt-0.5">
                                                                        {Math.round((new Date(slot.end_time) - new Date(slot.start_time)) / 60000)} MIN DURATION
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                {slot.status === "scheduled" && slot.meeting_link && (
                                                                    <Button size="sm" variant="outline" className="h-8 rounded-lg font-bold text-[9px] uppercase gap-1.5 border-amber-500/20 hover:bg-amber-500/10" asChild>
                                                                        <a href={slot.meeting_link} target="_blank" rel="noreferrer">
                                                                            <Video className="w-3 h-3" /> Join
                                                                        </a>
                                                                    </Button>
                                                                )}
                                                                <Button 
                                                                    size="icon" 
                                                                    variant="ghost" 
                                                                    className="h-8 w-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                                                                    onClick={async (e) => {
                                                                        e.stopPropagation();
                                                                        if (window.confirm("Confirm protocol termination for this slot?")) {
                                                                            try {
                                                                                await api.deleteInterviewSlot(slot.id);
                                                                                toast.success("Protocol slot removed");
                                                                                setInterviews(interviews.filter(s => s.id !== slot.id));
                                                                            } catch (err) {
                                                                                toast.error(err.message);
                                                                            }
                                                                        }
                                                                    }}
                                                                >
                                                                    <X className="w-4 h-4" />
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </div>
                                    </TabsContent>

                                    {/* Economic Offer Hub */}
                                    <TabsContent value="offer" className="space-y-6">
                                        <div className="p-8 rounded-[2.5rem] bg-teal-500/[0.03] border border-teal-500/10 backdrop-blur-md">
                                            <div className="flex items-center justify-between mb-8">
                                                <h4 className="text-xs font-black uppercase tracking-[3px] flex items-center gap-3">
                                                    <DollarSign className="w-5 h-5 text-teal-500" />
                                                    Economic Protocol Detail
                                                </h4>
                                                {!offer && (
                                                    <OfferLetterComposer 
                                                        applicationId={candidate.id} 
                                                        candidateId={candidate.user_id}
                                                        onSuccess={(newOffer) => {
                                                            setOffer(newOffer);
                                                            refreshCandidate();
                                                        }}
                                                    />
                                                )}
                                            </div>

                                            {offer ? (
                                                <div className="space-y-6">
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div className="p-4 rounded-2xl bg-teal-500/5 border border-teal-500/10">
                                                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-1">Proposed Salary</p>
                                                            <p className="text-xl font-black text-teal-600">{offer.currency} {offer.salary.toLocaleString()}</p>
                                                        </div>
                                                        <div className="p-4 rounded-2xl bg-teal-500/5 border border-teal-500/10">
                                                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-1">Status</p>
                                                            <Badge className={cn(
                                                                "h-6 px-2 font-black uppercase tracking-widest border-0",
                                                                offer.status === 'pending' ? 'bg-amber-500/10 text-amber-500' :
                                                                offer.status === 'accepted' ? 'bg-emerald-500/10 text-emerald-500' : 
                                                                'bg-rose-500/10 text-rose-500'
                                                            )}>
                                                                {offer.status}
                                                            </Badge>
                                                        </div>
                                                    </div>

                                                    <div className="p-6 rounded-3xl bg-card border border-border/40 shadow-inner">
                                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 mb-3">Terms & Conditions</p>
                                                        <div className="text-sm font-medium leading-relaxed whitespace-pre-wrap">
                                                            {offer.terms}
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center justify-between pt-4 border-t border-border/10">
                                                       <div className="flex gap-4">
                                                            <div className="flex flex-col">
                                                                <span className="text-[9px] font-black text-muted-foreground/40 uppercase">Start Date</span>
                                                                <span className="text-xs font-bold">{new Date(offer.start_date).toLocaleDateString()}</span>
                                                            </div>
                                                            <div className="flex flex-col">
                                                                <span className="text-[9px] font-black text-muted-foreground/40 uppercase">Expiry</span>
                                                                <span className="text-xs font-bold">{new Date(offer.expiry_date).toLocaleDateString()}</span>
                                                            </div>
                                                       </div>
                                                       
                                                       <Button 
                                                            variant="ghost" 
                                                            className="rounded-xl text-rose-500 hover:bg-rose-500/10 gap-2 font-bold text-[10px] uppercase tracking-widest"
                                                            onClick={async () => {
                                                                if (window.confirm("Are you sure you want to revoke this offer? This will reset the candidate status to Interview.")) {
                                                                    try {
                                                                        await api.deleteOfferLetter(offer.id);
                                                                        toast.success("Offer protocol revoked");
                                                                        setOffer(null);
                                                                        setCandidate({...candidate, status: 'interview'});
                                                                    } catch (err) {
                                                                        toast.error(err.message);
                                                                    }
                                                                }
                                                            }}
                                                        >
                                                            <X className="w-4 h-4" />
                                                            Revoke Offer
                                                       </Button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="p-16 text-center rounded-[3rem] border border-dashed border-teal-500/20 opacity-40">
                                                    <DollarSign className="w-12 h-12 mx-auto mb-4 text-teal-500" />
                                                    <p className="text-xs font-black uppercase tracking-[2px]">No offer letter sent yet</p>
                                                </div>
                                            )}
                                        </div>
                                    </TabsContent>

                                    {/* Assessment Protocol */}
                                    <TabsContent value="assessment" className="space-y-6">
                                        <div className="p-8 rounded-[2.5rem] bg-purple-500/[0.03] border border-purple-500/10 backdrop-blur-md">
                                            <div className="flex items-center justify-between mb-8">
                                                <h4 className="text-xs font-black uppercase tracking-[3px] flex items-center gap-3">
                                                    <Trophy className="w-5 h-5 text-purple-500" />
                                                    Evaluation Metrics
                                                </h4>
                                                {!isAssigningAssessment ? (
                                                    <Button 
                                                        onClick={() => setIsAssigningAssessment(true)}
                                                        className="rounded-xl gap-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-500 border border-purple-500/20 font-bold text-xs uppercase"
                                                    >
                                                        <Plus className="w-4 h-4" /> Assign New
                                                    </Button>
                                                ) : (
                                                    <Button variant="ghost" size="sm" onClick={() => setIsAssigningAssessment(false)}>
                                                        <X className="w-4 h-4" />
                                                    </Button>
                                                )}
                                            </div>

                                            {isAssigningAssessment ? (
                                                <div className="space-y-6 p-6 rounded-3xl bg-secondary/20 border border-border/50 animate-in fade-in slide-in-from-top-4 duration-300">
                                                    <div className="space-y-2">
                                                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Assessment Title *</Label>
                                                        <Input 
                                                            placeholder="e.g. System Architecture Design" 
                                                            className="rounded-xl border-border/50 focus:ring-purple-500"
                                                            value={newAssessment.title}
                                                            onChange={e => setNewAssessment({...newAssessment, title: e.target.value})}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Description / Instructions</Label>
                                                        <Textarea 
                                                            placeholder="Describe the assessment task..." 
                                                            className="rounded-xl border-border/50 min-h-[80px]"
                                                            value={newAssessment.description}
                                                            onChange={e => setNewAssessment({...newAssessment, description: e.target.value})}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Duration (minutes)</Label>
                                                        <Input
                                                            type="number" min={5}
                                                            className="rounded-xl border-border/50 w-32"
                                                            value={newAssessment.duration_minutes}
                                                            onChange={e => setNewAssessment({...newAssessment, duration_minutes: Number(e.target.value)})}
                                                        />
                                                    </div>

                                                    {/* Question Builder */}
                                                    <div className="space-y-3">
                                                        <div className="flex items-center justify-between">
                                                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Questions ({questions.length})</Label>
                                                            <div className="flex gap-2">
                                                                <Button size="sm" variant="outline" className="h-7 text-[9px] rounded-lg font-black uppercase border-blue-500/20 text-blue-500 hover:bg-blue-500/10"
                                                                    onClick={() => setQuestions([...questions, { text: "", type: "mcq", options: ["Option A", "Option B", "Option C", "Option D"], correct_answer: "Option A" }])}>
                                                                    + MCQ
                                                                </Button>
                                                                <Button size="sm" variant="outline" className="h-7 text-[9px] rounded-lg font-black uppercase border-purple-500/20 text-purple-500 hover:bg-purple-500/10"
                                                                    onClick={() => setQuestions([...questions, { text: "", type: "open_ended", options: [], correct_answer: null }])}>
                                                                    + Open
                                                                </Button>
                                                                <Button size="sm" variant="outline" className="h-7 text-[9px] rounded-lg font-black uppercase border-emerald-500/20 text-emerald-500 hover:bg-emerald-500/10"
                                                                    onClick={() => setQuestions([...questions, { text: "", type: "coding", language: "python", starter_code: "# Write your code here", test_cases: [] }])}>
                                                                    + Coding
                                                                </Button>
                                                            </div>
                                                        </div>
                                                        {questions.map((q, idx) => (
                                                            <div key={idx} className="p-4 rounded-2xl bg-card border border-border/40 space-y-3">
                                                                <div className="flex items-center justify-between gap-2">
                                                                    <span className="text-[9px] font-black text-muted-foreground uppercase">{q.type === "mcq" ? "MCQ" : q.type === "coding" ? "Coding" : "Open-ended"} Q{idx + 1}</span>
                                                                    <Button size="icon" variant="ghost" className="h-6 w-6 rounded-full" onClick={() => setQuestions(questions.filter((_, i) => i !== idx))}>
                                                                        <X className="w-3 h-3 text-muted-foreground" />
                                                                    </Button>
                                                                </div>
                                                                <Input placeholder="Question text/problem statement..." className="rounded-xl text-xs" value={q.text}
                                                                    onChange={e => { const updated = [...questions]; updated[idx].text = e.target.value; setQuestions(updated); }} />
                                                                {q.type === "mcq" && (
                                                                    <div className="space-y-2">
                                                                        {q.options.map((opt, oi) => (
                                                                            <div key={oi} className="flex items-center gap-2">
                                                                                <input type="radio" name={`correct_${idx}`} checked={q.correct_answer === opt}
                                                                                    onChange={() => { const updated = [...questions]; updated[idx].correct_answer = opt; setQuestions(updated); }}
                                                                                    className="accent-purple-500" />
                                                                                <Input placeholder={`Option ${oi + 1}`} className="rounded-lg text-xs h-8 flex-1" value={opt}
                                                                                    onChange={e => { const updated = [...questions]; updated[idx].options[oi] = e.target.value; setQuestions(updated); }} />
                                                                            </div>
                                                                        ))}
                                                                        <p className="text-[9px] text-muted-foreground">Select the correct answer with the radio button</p>
                                                                    </div>
                                                                )}
                                                                {q.type === "coding" && (
                                                                    <div className="space-y-4 pt-2 border-t border-border/40">
                                                                        <div className="flex gap-2">
                                                                            <select className="px-3 py-1.5 rounded-lg border text-xs" value={q.language} onChange={e => { const updated = [...questions]; updated[idx].language = e.target.value; setQuestions(updated); }}>
                                                                                <option value="python">Python 3</option>
                                                                                <option value="javascript">JavaScript (Node)</option>
                                                                                <option value="java">Java</option>
                                                                                <option value="cpp">C++</option>
                                                                            </select>
                                                                        </div>
                                                                        <Textarea className="font-mono text-xs rounded-xl h-24" placeholder="def solution():\n    pass" value={q.starter_code || ""} onChange={e => { const updated = [...questions]; updated[idx].starter_code = e.target.value; setQuestions(updated); }} />
                                                                        <div className="space-y-2">
                                                                            <div className="flex justify-between items-center text-[10px] font-bold uppercase text-muted-foreground">
                                                                                <span>Test Cases ({(q.test_cases || []).length})</span>
                                                                                <Button size="sm" variant="outline" className="h-6" onClick={() => { const updated = [...questions]; if(!updated[idx].test_cases) updated[idx].test_cases = []; updated[idx].test_cases.push({input:"", expected_output:""}); setQuestions(updated); }}>+ Add Case</Button>
                                                                            </div>
                                                                            {(q.test_cases || []).map((tc, tcIdx) => (
                                                                                <div key={tcIdx} className="flex gap-2 relative group p-2 border rounded-lg bg-background">
                                                                                    <div className="flex-1 space-y-1">
                                                                                        <Input placeholder="Stdin Input" className="h-6 text-xs font-mono" value={tc.input} onChange={e => { const updated = [...questions]; updated[idx].test_cases[tcIdx].input = e.target.value; setQuestions(updated); }} />
                                                                                        <Input placeholder="Expected Output" className="h-6 text-xs font-mono" value={tc.expected_output} onChange={e => { const updated = [...questions]; updated[idx].test_cases[tcIdx].expected_output = e.target.value; setQuestions(updated); }} />
                                                                                    </div>
                                                                                    <Button size="icon" variant="ghost" className="h-6 w-6 text-rose-500 shrink-0" onClick={() => { const updated = [...questions]; updated[idx].test_cases = updated[idx].test_cases.filter((_, i) => i !== tcIdx); setQuestions(updated); }}><X className="w-3 h-3" /></Button>
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>

                                                    <div className="flex gap-4">
                                                        <Button 
                                                            className="flex-1 rounded-xl bg-purple-500 font-black text-[10px] uppercase"
                                                            onClick={async () => {
                                                                try {
                                                                    const created = await api.createAssessment({
                                                                        application_id: candidate.id,
                                                                        ...newAssessment
                                                                    });
                                                                    if (questions.length > 0) {
                                                                        await api.addQuestions(created.id, questions);
                                                                    }
                                                                    // Auto-copy the candidate test link
                                                                    const testLink = window.location.origin + `/assessment/${created.id}`;
                                                                    try { await navigator.clipboard.writeText(testLink); } catch (_) {}
                                                                    toast.success(`Test created! Link copied to clipboard — share it with the candidate.`);
                                                                    setIsAssigningAssessment(false);
                                                                    setNewAssessment({ title: "", description: "", duration_minutes: 60 });
                                                                    setQuestions([]);
                                                                    const data = await api.getAssessments(candidate.id);
                                                                    setAssessments(data);
                                                                } catch (err) {
                                                                    toast.error(err.message);
                                                                }
                                                            }}
                                                        >
                                                            Assign Assessment
                                                        </Button>
                                                        <Button variant="ghost" className="rounded-xl" onClick={() => { setIsAssigningAssessment(false); setQuestions([]); }}>Cancel</Button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="space-y-4">
                                                    {assessments.length === 0 ? (
                                                        <div className="p-12 text-center rounded-3xl border border-dashed border-purple-500/20 opacity-40">
                                                            <Trophy className="w-10 h-10 mx-auto mb-4 text-purple-500" />
                                                            <p className="text-[10px] font-black uppercase tracking-widest">No tests assigned yet</p>
                                                            <p className="text-[9px] text-muted-foreground mt-1">Click "Create Test" above to assign a test to this candidate</p>
                                                        </div>
                                                    ) : (
                                                        assessments.map(item => (
                                                            <div key={item.id} className="p-5 rounded-[2rem] bg-card/60 border border-border/40 flex flex-col gap-3 group hover:border-purple-500/30 transition-all shadow-sm">
                                                                <div className="flex items-center justify-between">
                                                                    <div>
                                                                        <p className="text-xs font-black uppercase tracking-tight">{item.title}</p>
                                                                        <p className="text-[9px] font-bold text-muted-foreground/60 uppercase mt-0.5">
                                                                            Status: <span className={item.status === "reviewed" ? "text-emerald-500" : item.status === "submitted" ? "text-amber-500" : "text-purple-500"}>{item.status}</span>
                                                                            {" · "}{(item.questions || []).length} question{(item.questions || []).length !== 1 ? "s" : ""}
                                                                        </p>
                                                                    </div>
                                                                    <div className="flex items-center gap-2">
                                                                        <Badge className="rounded-lg bg-purple-500/10 text-purple-500 font-black text-[10px] border border-purple-500/20">{item.duration_minutes}m</Badge>
                                                                    </div>
                                                                </div>
                                                                <div className="flex items-center gap-2 flex-wrap">
                                                                    <Button
                                                                        size="sm"
                                                                        variant="outline"
                                                                        className="h-7 rounded-lg font-bold text-[9px] uppercase border-purple-500/20 hover:bg-purple-500/5 text-purple-500 gap-1"
                                                                        onClick={() => {
                                                                            const url = `/assessment/${item.id}`;
                                                                            navigator.clipboard.writeText(window.location.origin + url);
                                                                            toast.success("Test link copied to clipboard!");
                                                                        }}
                                                                    >
                                                                        Copy Link
                                                                    </Button>
                                                                    {(item.status === "submitted" || item.status === "reviewed") && (
                                                                        <Button
                                                                            size="sm"
                                                                            className="h-7 rounded-lg font-black text-[9px] uppercase bg-purple-500/10 text-purple-500 hover:bg-purple-500/20 border border-purple-500/20 gap-1"
                                                                            onClick={() => window.open(`/assessment/${item.id}/review`, "_blank")}
                                                                        >
                                                                            Review Submission
                                                                        </Button>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        ))
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </TabsContent>

                                    {/* Integrated Message Hub */}
                                    <TabsContent value="messages" className="min-h-[500px]">
                                        <div className="h-[500px] rounded-[2.5rem] bg-secondary/5 border border-border/50 overflow-hidden flex flex-col">
                                            <div className="px-8 py-4 border-b border-border/50 bg-background/40 flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                                                    <span className="text-xs font-black uppercase tracking-widest">Direct Messaging</span>
                                                </div>
                                                <span className="text-[10px] font-bold text-muted-foreground/40 uppercase">Secure Channel</span>
                                            </div>
                                            <div className="flex-1 overflow-hidden relative">
                                                <CandidateChat 
                                                    applicationId={candidate.id} 
                                                    currentUser={user} 
                                                    isFloating={false}
                                                />
                                            </div>
                                        </div>
                                    </TabsContent>

                                    {/* Application Timeline */}
                                    <TabsContent value="timeline" className="space-y-6">
                                        <div className="p-8 rounded-[2.5rem] bg-emerald-500/[0.03] border border-emerald-500/10">
                                            <h4 className="text-xs font-black uppercase tracking-[3px] mb-8 flex items-center gap-3">
                                                <History className="w-5 h-5 text-emerald-500" />
                                                Application History
                                            </h4>
                                            
                                            <div className="space-y-8 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-emerald-500/10">
                                                {/* Applied Node */}
                                                <div className="relative pl-10">
                                                    <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-background border-2 border-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                                                        <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className="text-xs font-black uppercase tracking-tight">Application Submitted</span>
                                                            <Badge variant="outline" className="text-[8px] h-4 font-black uppercase">Initial</Badge>
                                                        </div>
                                                        <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-60">
                                                            {new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", hour: 'numeric', minute: '2-digit' }).format(new Date(candidate.created_at))}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* History Nodes */}
                                                {timeline.map((event) => (
                                                    <div key={event.id} className="relative pl-10">
                                                        <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-background border-2 border-border/50 flex items-center justify-center">
                                                            <CheckCircle2 className="w-3 h-3 text-muted-foreground/40" />
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <span className="text-xs font-black uppercase tracking-tight">Status Changed to: {event.to_stage}</span>
                                                            </div>
                                                            <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-60">
                                                                {new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(new Date(event.created_at))}
                                                            </p>
                                                            {event.reason && <p className="text-[10px] mt-1 text-muted-foreground/80 italic">"{event.reason}"</p>}
                                                        </div>
                                                    </div>
                                                ))}

                                                {/* Recruitments Flags */}
                                                {candidate.resume_requested_by_hr && (
                                                    <div className="relative pl-10">
                                                        <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-amber-500/10 border-2 border-amber-500/20 flex items-center justify-center">
                                                            <Lock className="w-3 h-3 text-amber-500" />
                                                        </div>
                                                        <div>
                                                            <p className="text-xs font-black uppercase tracking-tight text-amber-600">Protocol Unlock Requested</p>
                                                            {candidate.resume_unlocked_by_admin && <p className="text-[10px] text-emerald-600 font-bold uppercase mt-1">Status: Decrypted</p>}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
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
