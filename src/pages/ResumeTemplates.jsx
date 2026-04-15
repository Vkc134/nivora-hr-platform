import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import TemplateSelector from "@/components/resume-templates/TemplateSelector";
import LivePreviewPanel from "@/components/resume-templates/LivePreviewPanel";
import { toast } from "sonner";
import { ArrowLeft, Sparkles, Download, CheckCircle, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const generateResumeTemplate = async (session_id, templateName, fullNameOverride) => {
    const token = sessionStorage.getItem("auth_token");
    const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";
    const bodyPayload = { session_id, template: templateName };
    if (fullNameOverride) bodyPayload.full_name_override = fullNameOverride;

    const response = await fetch(`${baseUrl}/api/resume-template/generate`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(bodyPayload)
    });
    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.detail || "Failed to generate template");
    }
    return response.json();
};

export const saveResumeTemplate = async (session_id, templateName, fullNameOverride) => {
    const token = sessionStorage.getItem("auth_token");
    const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";
    const bodyPayload = { session_id, template: templateName };
    if (fullNameOverride) bodyPayload.full_name_override = fullNameOverride;

    const response = await fetch(`${baseUrl}/api/resume-template/save`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(bodyPayload)
    });
    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.detail || "Failed to save template");
    }
    return response.json();
};

export const fetchPreviewData = async (session_id) => {
    const token = sessionStorage.getItem("auth_token");
    const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";
    const response = await fetch(`${baseUrl}/api/resume-template/preview_data?session_id=${session_id}`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error("Failed to load preview data");
    }
    return response.json();
};

const ResumeTemplates = () => {
    const [searchParams] = useSearchParams();
    const sessionId = searchParams.get("session_id");
    const navigate = useNavigate();
    
    // Default to the first professional template
    const [selectedTemplate, setSelectedTemplate] = useState("ats_template");
    const [isGenerating, setIsGenerating] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    
    const [previewData, setPreviewData] = useState(null);
    const [isLoadingPreview, setIsLoadingPreview] = useState(true);
    const [overrideName, setOverrideName] = useState("");

    // Fetch the parsed resume data for the live HTML preview
    useEffect(() => {
        const loadPreview = async () => {
            if (!sessionId) {
                setIsLoadingPreview(false);
                return;
            }
            try {
                const data = await fetchPreviewData(sessionId);
                setPreviewData(data);
                if (data.name) {
                    setOverrideName(data.name);
                }
            } catch (error) {
                console.error("Preview data error:", error);
                toast.error("Could not load live preview data");
            } finally {
                setIsLoadingPreview(false);
            }
        };
        loadPreview();
    }, [sessionId]);

    const handleDownloadClick = async () => {
        if (!sessionId) {
            toast.error("Invalid session. Return to Resume Optimizer and try again.");
            return;
        }

        if (!selectedTemplate) {
            toast.error("Please select a template first");
            return;
        }

        setIsGenerating(true);
        try {
            const result = await generateResumeTemplate(sessionId, selectedTemplate, overrideName);
            const downloadUrl = (import.meta.env.VITE_API_URL || "http://localhost:8000") + result.download_url;

            // Auto trigger actual download via browser
            const link = document.createElement("a");
            link.href = downloadUrl;
            link.setAttribute("download", `Optimized_Resume_${selectedTemplate}.docx`);
            document.body.appendChild(link);
            link.click();
            link.remove();

            toast.success("Resume downloaded successfully!");
        } catch (error) {
            console.error("Generator error:", error);
            toast.error(error.message || "Failed to generate professional resume.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSaveClick = async () => {
        if (!sessionId || !selectedTemplate) {
            toast.error("Invalid state. Cannot save at this time.");
            return;
        }
        
        setIsSaving(true);
        try {
            await saveResumeTemplate(sessionId, selectedTemplate, overrideName);
            toast.success("Saved to Profile!", {
                description: "You can now apply to jobs directly with this resume."
            });
            // Redirect after a short delay so they can read the toast
            setTimeout(() => {
                navigate("/dashboard/jobs");
            }, 1500);
        } catch (error) {
            console.error("Save error:", error);
            toast.error(error.message || "Failed to save the resume to profile.");
        } finally {
            setIsSaving(false);
        }
    };

    // Calculate final presentation data
    const displayData = previewData ? { ...previewData, name: overrideName } : null;

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-start py-8 px-4 sm:px-8 relative overflow-hidden">
            {/* Background Decorators */}
            <div className="absolute top-0 inset-x-0 h-[50vh] bg-gradient-to-b from-primary/10 via-primary/5 to-transparent -z-10 blur-3xl" />

            <div className="w-full max-w-7xl animate-in slide-in-from-bottom-8 duration-700 fade-in zoom-in-95">
                
                {/* Header */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-border/50 mb-8">
                    <div className="space-y-3">
                        <button
                            onClick={() => navigate(-1)}
                            className="flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-primary transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4" /> Back to Optimizer
                        </button>
                        <h1 className="text-3xl md:text-4xl font-black tracking-tight flex items-center gap-3">
                            <Sparkles className="w-8 h-8 text-primary" />
                            Professional Templates
                        </h1>
                        <p className="text-muted-foreground font-medium max-w-2xl max-md:text-sm">
                            Select a premium design template. Override your Display Name if needed, then Save directly to your profile.
                        </p>
                    </div>

                    {/* Action buttons anchored top right on large screens */}
                    <div className="shrink-0 flex items-center gap-4 hidden md:flex">
                        <Button 
                            variant="outline"
                            size="lg" 
                            className="font-bold gap-2 h-12"
                            onClick={handleDownloadClick}
                            disabled={isGenerating || isSaving || !previewData}
                        >
                            {isGenerating ? "Exporting..." : "Download .docx"}
                            {!isGenerating && <Download className="w-4 h-4" />}
                        </Button>
                        <Button 
                            size="lg" 
                            className="shadow-xl font-bold gap-2 pl-6 pr-8 h-12 bg-indigo-600 hover:bg-indigo-700 text-white"
                            onClick={handleSaveClick}
                            disabled={isGenerating || isSaving || !previewData}
                        >
                            {isSaving ? "Saving..." : "Save to Profile"}
                            {!isSaving && <CheckCircle className="w-4 h-4" />}
                        </Button>
                    </div>
                </div>

                {/* Main Split Layout */}
                <div className="flex flex-col xl:flex-row gap-8 lg:gap-12">
                    
                    {/* Left: Template List */}
                    <div className="flex-1 xl:max-w-xl">
                        <TemplateSelector
                            selected={selectedTemplate}
                            onSelect={setSelectedTemplate}
                        />
                    </div>

                    {/* Right: Live Preview */}
                    <div className="xl:w-1/2 w-full flex flex-col relative group">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-4 gap-4">
                            <div>
                                <h3 className="text-xl font-bold flex items-center gap-2 mb-1">
                                    Live Preview
                                </h3>
                                <span className="text-xs text-muted-foreground bg-primary/10 px-3 py-1 rounded-full font-bold uppercase tracking-wider text-primary">
                                    HTML rendering
                                </span>
                            </div>
                            
                            {/* Display Name Override */}
                            <div className="flex flex-col gap-1 w-full sm:w-64">
                                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                                    Display Name
                                </label>
                                <Input 
                                    value={overrideName}
                                    onChange={(e) => setOverrideName(e.target.value)}
                                    placeholder="Enter your real name"
                                    className="h-9 focus-visible:ring-primary font-medium"
                                />
                            </div>
                        </div>
                        
                        <LivePreviewPanel 
                            contextData={displayData} 
                            templateId={selectedTemplate} 
                            isLoading={isLoadingPreview} 
                        />
                        
                        {/* Mobile Action Buttons */}
                        <div className="mt-8 md:hidden flex flex-col gap-4">
                            <Button 
                                size="lg" 
                                className="w-full shadow-lg font-bold gap-2 py-6 text-lg bg-indigo-600 hover:bg-indigo-700 text-white"
                                onClick={handleSaveClick}
                                disabled={isGenerating || isSaving || !previewData}
                            >
                                {isSaving ? "Saving..." : "Save to Profile"}
                                {!isSaving && <CheckCircle className="w-5 h-5" />}
                            </Button>
                            <Button 
                                variant="outline"
                                size="lg" 
                                className="w-full shadow-sm font-bold gap-2 py-6 text-lg"
                                onClick={handleDownloadClick}
                                disabled={isGenerating || isSaving || !previewData}
                            >
                                {isGenerating ? "Exporting..." : "Download (.docx)"}
                                {!isGenerating && <Download className="w-5 h-5" />}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResumeTemplates;
