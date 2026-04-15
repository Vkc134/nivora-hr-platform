import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import {
    Building2,
    MapPin,
    Clock,
    DollarSign,
    IndianRupee,
    Users,
    ChevronLeft,
    Share2,
    Bookmark,
    Calendar,
    Briefcase,
    Loader2,
    Zap,
    ArrowRight
} from "lucide-react";
import { toast } from "sonner";
import { useUser } from "@/contexts/UserContext";
import { JobApplyModal } from "@/components/dashboard/JobApplyModal";

const JobDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useUser();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState(false);
    const [applied, setApplied] = useState(false);
    const [showApplyModal, setShowApplyModal] = useState(false);

    useEffect(() => {
        const fetchJob = async () => {
            try {
                setLoading(true);
                // We'll use listJobs and find the one with the ID if there's no single fetch endpoint
                // or we can assume api.getJob exists if we check lib/api.js
                const data = await api.listJobs();
                const found = data.find(j => j.id === id);
                if (found) {
                    setJob(found);
                    setApplied(found.has_applied || false);
                } else {
                    toast.error("Job not found");
                    navigate("/dashboard/jobs");
                }
            } catch (err) {
                toast.error("Failed to load job details");
                navigate("/dashboard/jobs");
            } finally {
                setLoading(false);
            }
        };
        fetchJob();
    }, [id, navigate]);

    const handleApply = async () => {
        if (!user) {
            toast.error("Please log in to apply");
            return;
        }

        if (job.source_type === "external" && job.external_apply_url) {
            window.open(job.external_apply_url, "_blank", "noopener,noreferrer");
            return;
        }

        setShowApplyModal(true);
    };

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            </DashboardLayout>
        );
    }

    if (!job) return null;

    return (
        <DashboardLayout>
            <div className="max-w-4xl mx-auto pb-20">
                {/* Navigation & Actions */}
                <div className="flex items-center justify-between mb-8">
                    <Button
                        variant="ghost"
                        className="gap-2 -ml-2 text-muted-foreground hover:text-foreground"
                        onClick={() => navigate(-1)}
                    >
                        <ChevronLeft className="w-4 h-4" />
                        Back to Jobs
                    </Button>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="icon" className="rounded-full">
                            <Share2 className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="icon" className="rounded-full">
                            <Bookmark className="w-4 h-4" />
                        </Button>
                    </div>
                </div>

                {/* Header Section */}
                <div className="bg-card rounded-2xl border border-border p-8 mb-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                        <Building2 className="w-32 h-32" />
                    </div>

                    <div className="flex flex-col md:flex-row gap-6 relative z-10">
                        <div className="w-20 h-20 rounded-2xl bg-secondary flex items-center justify-center shrink-0 shadow-inner">
                            <Building2 className="w-10 h-10 text-muted-foreground" />
                        </div>
                        <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-3 mb-2">
                                <h1 className="text-3xl font-bold font-display">{job.title}</h1>
                                {job.isPromoted && (
                                    <Badge className="bg-amber-500/10 text-amber-600 border-amber-200">
                                        Featured
                                    </Badge>
                                )}
                            </div>
                            <p className="text-xl text-muted-foreground mb-4 flex items-center gap-2 font-medium">
                                {job.company?.name || job.company || "Unknown Company"}
                            </p>

                            <div className="flex flex-wrap gap-4 text-sm">
                                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary/50 rounded-full text-muted-foreground">
                                    <MapPin className="w-4 h-4" />
                                    {job.location}
                                </div>
                                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary/50 rounded-full text-muted-foreground">
                                    <Clock className="w-4 h-4" />
                                    {job.type}
                                </div>
                                {(job.salary_min || job.salary_max) && (
                                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 text-primary rounded-full font-medium">
                                        {job.salary_currency === 'INR' ? <IndianRupee className="w-4 h-4" /> : <DollarSign className="w-4 h-4" />}
                                        {job.salary_min?.toLocaleString()} - {job.salary_max?.toLocaleString()}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-8">
                        <section className="bg-card rounded-2xl border border-border p-8">
                            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                                <FileText className="w-5 h-5 text-primary" />
                                Job Description
                            </h2>
                            <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground leading-relaxed whitespace-pre-wrap">
                                {job.description}
                            </div>
                        </section>

                        <section className="bg-card rounded-2xl border border-border p-8">
                            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                                <Briefcase className="w-5 h-5 text-primary" />
                                Required Skills
                            </h2>
                            <div className="flex flex-wrap gap-3">
                                {job.skills?.map((skill, index) => (
                                    <Badge key={index} variant="secondary" className="px-4 py-2 text-sm font-medium">
                                        {skill}
                                    </Badge>
                                ))}
                            </div>
                        </section>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <div className="bg-card rounded-2xl border border-border p-6 sticky top-24">
                            {job.matchScore && (
                                <div className="mb-6 p-4 bg-primary/5 rounded-xl border border-primary/10">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-sm font-medium text-primary flex items-center gap-1.5">
                                            <Zap className="w-4 h-4" />
                                            AI Match Score
                                        </span>
                                        <span className="text-2xl font-bold text-primary">{job.matchScore}%</span>
                                    </div>
                                    <div className="w-full bg-primary/10 rounded-full h-2">
                                        <div
                                            className="bg-primary h-full rounded-full transition-all duration-1000"
                                            style={{ width: `${job.matchScore}%` }}
                                        />
                                    </div>
                                </div>
                            )}

                            <Button
                                className="w-full h-12 text-lg font-semibold shadow-lg shadow-primary/20 mb-4"
                                disabled={applying || (job.source_type !== "external" && applied)}
                                onClick={handleApply}
                            >
                                {applying ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                                {job.source_type === "external" ? "Apply on External Site" : (applied ? "Application Sent" : "Apply to this Role")}
                            </Button>

                            <div className="space-y-4 pt-4 border-t">
                                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                    <Calendar className="w-4 h-4" />
                                    <span>Posted on {new Date(job.created_at).toLocaleDateString()}</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                    <Users className="w-4 h-4" />
                                    <span>{job.applicant_count || 0} applicants so far</span>
                                </div>
                                {job.department && (
                                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                        <Briefcase className="w-4 h-4" />
                                        <span>{job.department} Department</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="bg-gradient-to-br from-primary/10 to-purple-500/10 rounded-2xl border border-primary/20 p-6">
                            <h3 className="font-semibold mb-2">Want to boost your match?</h3>
                            <p className="text-sm text-muted-foreground mb-4">
                                Our AI suggests updating your profile with these skills to increase your chances.
                            </p>
                            <Button variant="ghost" className="w-full justify-between text-primary hover:text-primary hover:bg-primary/5 group p-0">
                                Update Profile
                                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                            </Button>
                        </div>
                    </div>
                </div>

                <JobApplyModal
                    job={job}
                    open={showApplyModal}
                    onOpenChange={setShowApplyModal}
                    onSuccess={() => setApplied(true)}
                />
            </div>
        </DashboardLayout>
    );
};

// Simple icon bypass for FileText if not imported
function FileText(props) {
    return (
        <svg
            {...props}
            // xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <line x1="10" y1="9" x2="8" y2="9" />
        </svg>
    );
}

export default JobDetail;
