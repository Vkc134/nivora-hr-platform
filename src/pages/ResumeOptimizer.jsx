import React, { useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import ResumeUploader from "@/components/resume-optimizer/ResumeUploader";
import JDInput from "@/components/resume-optimizer/JDInput";
import MatchOverview from "@/components/resume-optimizer/MatchOverview";
import SuggestionsPanel from "@/components/resume-optimizer/SuggestionsPanel";
import ResumeEditor from "@/components/resume-optimizer/ResumeEditor";
import VersionHistory from "@/components/resume-optimizer/VersionHistory";
import DownloadSection from "@/components/resume-optimizer/DownloadSection";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Loader2, Sparkles, FileText, CheckCircle2, History, Download, LayoutDashboard } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const ResumeOptimizer = () => {
    const [resumeFile, setResumeFile] = useState(null);
    const [resumeText, setResumeText] = useState("");
    const [jdText, setJdText] = useState("");
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [session, setSession] = useState(null);
    const [activeTab, setActiveTab] = useState("input");

    const handleAnalyze = async () => {
        if (!jdText) {
            toast.error("Please provide a Job Description.");
            return;
        }
        if (!resumeFile && !resumeText) {
            toast.error("Please upload a resume or paste your resume text.");
            return;
        }

        setIsAnalyzing(true);
        try {
            const formData = new FormData();
            if (resumeFile) formData.append("resume_file", resumeFile);
            if (resumeText) formData.append("resume_text", resumeText);
            formData.append("job_description", jdText);

            const result = await api.analyzeResume(formData);
            // Fetch the full session immediately (includes version_history)
            const sessionId = result.session_id || result.id;
            const fullSession = await api.getResumeSession(sessionId).catch(() => result);
            setSession({ ...result, ...fullSession, id: sessionId });
            setActiveTab("analysis");
            toast.success("Resume analyzed successfully!");
        } catch (error) {
            console.error("Analysis failed:", error);
            toast.error(error.message || "Failed to analyze resume.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const refreshSession = async (sessionId) => {
        try {
            const updated = await api.getResumeSession(sessionId);
            setSession(updated);
        } catch (error) {
            console.error("Failed to refresh session:", error);
        }
    };

    return (
        <DashboardLayout>
            {isAnalyzing && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/80 backdrop-blur-xl transition-all">
                    <div className="flex flex-col items-center gap-6 p-10 bg-white rounded-[2.5rem] shadow-[0_0_50px_rgba(0,0,0,0.05)] border border-slate-100 animate-in zoom-in-95 duration-500 max-w-sm w-full mx-4 text-center">
                        <div className="relative flex items-center justify-center w-28 h-28 mb-2">
                            {/* Outer pinging ring */}
                            <div className="absolute inset-0 rounded-full border-2 border-[#F5A623] animate-[ping_2.5s_ease-in-out_infinite] opacity-20" />
                            <div className="absolute inset-3 rounded-full border-2 border-[#14B8A6] animate-[ping_2s_ease-in-out_infinite] opacity-20 delay-300" />
                            
                            {/* Orbital spinning rings */}
                            <div className="absolute inset-4 rounded-full border-2 border-[#14B8A6] animate-[spin_3s_linear_infinite] border-t-transparent border-l-transparent opacity-80" />
                            <div className="absolute inset-4 rounded-full border-2 border-[#F5A623] animate-[spin_2s_linear_infinite_reverse] border-b-transparent border-r-transparent opacity-80" />
                            
                            {/* Center glowing orb */}
                            <div className="w-14 h-14 bg-gradient-to-tr from-[#F5A623] to-[#14B8A6] rounded-full flex items-center justify-center animate-pulse shadow-[0_0_30px_rgba(245,166,35,0.4)]">
                                <Sparkles className="w-7 h-7 text-white" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <h3 className="font-black text-xl text-foreground font-display tracking-tight">Optimizing Resume</h3>
                            <p className="text-sm text-muted-foreground font-medium animate-pulse">Running semantic analysis and ATS keyword alignment. Please wait...</p>
                        </div>
                    </div>
                </div>
            )}
            <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-[3px] mb-3">
                            <Sparkles className="w-3 h-3 animate-pulse" />
                            Premium Optimization
                        </div>
                        <h1 className="text-4xl font-[900] tracking-tight text-foreground flex items-center gap-3">
                            Resume AI Optimizer
                        </h1>
                        <p className="text-base text-muted-foreground mt-2 font-medium max-w-xl opacity-70">
                            Tailor your resume for specific job descriptions using our advanced AI to improve match rates.
                        </p>
                    </div>
                    {session && (
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                className="rounded-xl font-bold border-primary/20 hover:bg-primary/5 text-primary"
                                onClick={() => setActiveTab("input")}
                            >
                                <LayoutDashboard className="w-4 h-4 mr-2" />
                                New Analysis
                            </Button>
                        </div>
                    )}
                </div>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="flex bg-slate-50 p-1.5 rounded-[1.25rem] w-fit mb-8 border border-slate-200">
                        <TabsTrigger value="input" className="rounded-xl px-6 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-lg data-[state=active]:text-primary transition-all font-bold gap-2">
                            <FileText className="w-4 h-4" />
                            Input
                        </TabsTrigger>
                        <TabsTrigger value="analysis" disabled={!session} className="rounded-xl px-6 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-lg data-[state=active]:text-primary transition-all font-bold gap-2">
                            <Sparkles className="w-4 h-4" />
                            Analysis
                        </TabsTrigger>
                        <TabsTrigger value="history" disabled={!session} className="rounded-xl px-6 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-lg data-[state=active]:text-primary transition-all font-bold gap-2">
                            <History className="w-4 h-4" />
                            History
                        </TabsTrigger>
                        <TabsTrigger value="export" disabled={!session} className="rounded-xl px-6 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-lg data-[state=active]:text-primary transition-all font-bold gap-2">
                            <Download className="w-4 h-4" />
                            Export
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="input" className="mt-0 space-y-8 animate-in fade-in-up duration-500">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <ResumeUploader
                                file={resumeFile}
                                setFile={setResumeFile}
                                text={resumeText}
                                setText={setResumeText}
                            />
                            <JDInput
                                text={jdText}
                                setText={setJdText}
                            />
                        </div>
                        <div className="flex justify-center pt-4">
                            <Button
                                size="lg"
                                className="px-10 py-7 text-xl font-black uppercase tracking-widest bg-gradient-to-r from-primary to-primary/80 shadow-2xl shadow-primary/30 hover:scale-[1.02] active:scale-[0.98] transition-all rounded-2xl group"
                                onClick={handleAnalyze}
                                disabled={isAnalyzing}
                            >
                                {isAnalyzing ? (
                                    <>
                                        <Loader2 className="w-6 h-6 mr-3 animate-spin" />
                                        Analyzing...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="w-6 h-6 mr-3 group-hover:rotate-12 transition-transform" />
                                        Optimize Resume
                                    </>
                                )}
                            </Button>
                        </div>
                    </TabsContent>

                    <TabsContent value="analysis" className="mt-0 space-y-8 animate-in fade-in-up duration-500">
                        {session && (
                            <>
                                <MatchOverview
                                    score={session.match_score}
                                    projectedScore={session.projected_score || 0}
                                    matchedSkills={session.matched_skills || []}
                                    missingSkills={session.missing_skills || []}
                                    sessionId={session.id || session.session_id}
                                    optimizedResume={session.optimized_resume || ""}
                                    onUpdate={() => refreshSession(session.id || session.session_id)}
                                />
                                <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                                    <div className="space-y-8">
                                        <SuggestionsPanel
                                            suggestions={session.suggestions}
                                            sessionId={session.id || session.session_id}
                                            onUpdate={() => refreshSession(session.id || session.session_id)}
                                        />
                                    </div>
                                    <div className="space-y-8">
                                        <ResumeEditor
                                            content={session.optimized_resume}
                                            sessionId={session.id || session.session_id}
                                            onUpdate={() => refreshSession(session.id || session.session_id)}
                                        />
                                    </div>
                                </div>
                            </>
                        )}
                    </TabsContent>

                    <TabsContent value="history" className="mt-0 animate-in fade-in-up duration-500">
                        {session && (
                            <VersionHistory
                                history={session.version_history}
                                sessionId={session.id || session.session_id}
                                onUpdate={() => refreshSession(session.id || session.session_id)}
                            />
                        )}
                    </TabsContent>

                    <TabsContent value="export" className="mt-0 animate-in fade-in-up duration-500">
                        {session && (
                            <DownloadSection
                                sessionId={session.id || session.session_id}
                            />
                        )}
                    </TabsContent>
                </Tabs>
            </div>
        </DashboardLayout>
    );
};

export default ResumeOptimizer;
