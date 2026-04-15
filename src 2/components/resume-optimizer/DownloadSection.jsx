import React, { useState } from "react";
import { Download, FileText, CheckCircle2, Loader2, Info, ChevronRight, FileArchive, Zap, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { toast } from "sonner";

const DownloadSection = ({ sessionId }) => {
    const navigate = useNavigate();
    const [isDownloading, setIsDownloading] = useState({ docx: false, pdf: false });

    const handleDownload = async (format) => {
        setIsDownloading(prev => ({ ...prev, [format]: true }));
        try {
            const token = api.getToken();
            const baseUrl = api.getBaseUrl() || "http://localhost:8000"; // Fallback to common dev port
            const downloadUrl = `${baseUrl}/api/resume-optimize/${sessionId}/download?format=${format}`;

            const response = await fetch(downloadUrl, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.detail || `Download failed (HTTP ${response.status})`);
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;

            // Try to extract filename from content-disposition header if possible
            const contentDisposition = response.headers.get('Content-Disposition');
            let filename = `Resume_Optimized.${format}`;
            if (contentDisposition && contentDisposition.includes('filename=')) {
                filename = contentDisposition.split('filename=')[1].replace(/["']/g, '');
            }

            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

            toast.success(`${format.toUpperCase()} downloaded successfully!`);
        } catch (error) {
            console.error("Download error:", error);
            toast.error(error.message || "Failed to download file.");
        } finally {
            setIsDownloading(prev => ({ ...prev, [format]: false }));
        }
    };

    return (
        <Card className="max-w-4xl mx-auto border-none shadow-2xl bg-gradient-to-br from-primary/10 to-transparent rounded-[3rem] overflow-hidden">
            <CardHeader className="p-12 pb-6 relative">
                <div className="absolute top-10 right-10 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                    <Zap className="w-56 h-56 text-primary animate-pulse" />
                </div>
                <div className="space-y-3">
                    <CardTitle className="text-4xl font-black flex items-center gap-4">
                        <div className="p-4 bg-primary rounded-3xl shadow-xl shadow-primary/30">
                            <Download className="w-8 h-8 text-white" />
                        </div>
                        Craft Finished!
                    </CardTitle>
                    <CardDescription className="text-lg font-bold text-muted-foreground/80 pl-2">
                        Your resume is optimized. Download and start applying.
                    </CardDescription>
                </div>
            </CardHeader>
            <CardContent className="p-12 pt-6">
                <div
                    className="mb-8 p-6 bg-primary/10 rounded-[2rem] border-2 border-primary/20 flex flex-col md:flex-row gap-6 items-center justify-between cursor-pointer hover:bg-primary/20 hover:border-primary/40 transition-all group"
                    onClick={() => navigate(`/resume-templates?session_id=${sessionId}`)}
                >
                    <div className="flex gap-4 items-center">
                        <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center shrink-0">
                            <Sparkles className="w-6 h-6 text-primary group-hover:scale-110 transition-transform" />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-foreground">Premium Templates</h3>
                            <p className="text-sm font-bold text-muted-foreground">Export your optimized resume into ATS-friendly or Modern designs.</p>
                        </div>
                    </div>
                    <Button className="rounded-2xl font-black uppercase tracking-widest px-8 h-12 shrink-0 group-hover:scale-105 transition-transform">
                        Choose Template
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                    <Card className="bg-white/80 dark:bg-black/40 border-primary/10 shadow-xl hover:shadow-2xl transition-all rounded-[2.5rem] group hover:-translate-y-2 cursor-pointer duration-500 overflow-hidden" onClick={() => handleDownload("docx")}>
                        <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-blue-500 to-transparent" />
                        <CardHeader className="pb-2">
                            <div className="p-3 bg-blue-500/10 rounded-2xl w-fit mb-2">
                                <FileArchive className="w-6 h-6 text-blue-500" />
                            </div>
                            <CardTitle className="text-xl font-black">Professional DOCX</CardTitle>
                            <CardDescription className="text-xs font-bold uppercase tracking-widest opacity-60">Easily editable in MS Word.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <ul className="space-y-2">
                                <li className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> Standard Professional Format
                                </li>
                                <li className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> Optimized for ATS Scanners
                                </li>
                            </ul>
                            <Button
                                variant="outline"
                                className="w-full h-12 rounded-2xl font-black uppercase tracking-widest text-[10px] border-blue-500/20 text-blue-500 group-hover:bg-blue-500 group-hover:text-white group-hover:shadow-lg group-hover:shadow-blue-500/30 transition-all active:scale-95"
                                disabled={isDownloading.docx}
                            >
                                {isDownloading.docx ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Generating File...
                                    </>
                                ) : (
                                    <>
                                        <Download className="w-4 h-4 mr-2" />
                                        Download DOCX
                                    </>
                                )}
                            </Button>
                        </CardContent>
                    </Card>

                    <Card className="bg-white/80 dark:bg-black/40 border-primary/10 shadow-xl hover:shadow-2xl transition-all rounded-[2.5rem] group hover:-translate-y-2 cursor-pointer duration-500 overflow-hidden" onClick={() => handleDownload("pdf")}>
                        <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-red-500 to-transparent" />
                        <CardHeader className="pb-2">
                            <div className="p-3 bg-red-500/10 rounded-2xl w-fit mb-2">
                                <FileText className="w-6 h-6 text-red-500" />
                            </div>
                            <CardTitle className="text-xl font-black">Clean PDF</CardTitle>
                            <CardDescription className="text-xs font-bold uppercase tracking-widest opacity-60">Fixed layout for applications.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <ul className="space-y-2">
                                <li className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> Precise Visual Consistency
                                </li>
                                <li className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> Ready to Email/Upload
                                </li>
                            </ul>
                            <Button
                                variant="outline"
                                className="w-full h-12 rounded-2xl font-black uppercase tracking-widest text-[10px] border-red-500/20 text-red-500 group-hover:bg-red-500 group-hover:text-white group-hover:shadow-lg group-hover:shadow-red-500/30 transition-all active:scale-95"
                                disabled={isDownloading.pdf}
                            >
                                {isDownloading.pdf ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Converting...
                                    </>
                                ) : (
                                    <>
                                        <Download className="w-4 h-4 mr-2" />
                                        Download PDF
                                    </>
                                )}
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 flex gap-4 items-center">
                    <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                        <Info className="w-5 h-5 text-primary" />
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm font-black tracking-tight">Version Control active.</p>
                        <p className="text-xs font-bold text-muted-foreground/80 leading-relaxed uppercase tracking-wider">
                            You can always go back to the history tab to revert or export previous versions of this resume.
                        </p>
                    </div>
                    <div className="ml-auto hidden md:block">
                        <ChevronRight className="w-6 h-6 text-primary opacity-20" />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default DownloadSection;
