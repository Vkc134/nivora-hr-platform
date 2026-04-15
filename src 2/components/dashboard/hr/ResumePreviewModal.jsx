import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Download, X, Maximize2, Minimize2, ShieldAlert } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function ResumePreviewModal({ open, onOpenChange, applicationId, candidateName }) {
    const [loading, setLoading] = useState(false);
    const [blobUrl, setBlobUrl] = useState(null);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [iframeLoading, setIframeLoading] = useState(true);
    const [refreshKey, setRefreshKey] = useState(0);

    const previewUrl = applicationId ? `${api.getResumePreviewUrl(applicationId)}&v=${refreshKey}` : null;

    useEffect(() => {
        if (open) {
            setIframeLoading(true);
        }
    }, [open, applicationId, refreshKey]);

    const handleDownload = () => {
        if (!previewUrl) return;
        window.open(previewUrl, '_blank');
    };

    const handleRefresh = () => {
        setRefreshKey(prev => prev + 1);
        setIframeLoading(true);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className={`${isFullscreen ? "max-w-[95vw] h-[95vh]" : "max-w-5xl h-[90vh]"} p-0 overflow-hidden flex flex-col rounded-2xl transition-all duration-300 border-none shadow-2xl`}>
                <DialogHeader className="p-5 border-b bg-gradient-to-r from-primary/5 to-transparent flex flex-row items-center justify-between space-y-0">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                            <ShieldAlert className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <DialogTitle className="text-lg font-black uppercase tracking-tight flex items-center gap-2">
                                Secure Document Preview
                            </DialogTitle>
                            <DialogDescription className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-0.5">
                                Candidate: <span className="text-primary">{candidateName}</span> • Encrypted Session
                            </DialogDescription>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 pr-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 px-3 rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-secondary gap-2"
                            onClick={handleRefresh}
                        >
                            <div className={cn("w-2 h-2 rounded-full", iframeLoading ? "bg-amber-500 animate-pulse" : "bg-emerald-500")} />
                            Refresh Engine
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg hover:bg-secondary"
                            onClick={() => setIsFullscreen(!isFullscreen)}
                        >
                            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                        </Button>
                        <Button
                            variant="primary"
                            size="sm"
                            className="gap-2 font-bold text-[10px] uppercase tracking-wider h-8 px-4 rounded-lg shadow-lg shadow-primary/20"
                            onClick={handleDownload}
                        >
                            <Download className="w-3.5 h-3.5" />
                            Download PDF
                        </Button>
                    </div>
                </DialogHeader>

                <div className="flex-1 bg-secondary/5 relative overflow-hidden group">
                    {iframeLoading && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background/80 backdrop-blur-md z-10">
                            <div className="w-12 h-12 rounded-2xl border-2 border-primary border-t-transparent animate-spin" />
                            <div className="flex flex-col items-center gap-1">
                                <p className="text-xs font-black uppercase tracking-[3px] animate-pulse">Initializing PDF Viewer...</p>
                                <p className="text-[9px] font-medium text-muted-foreground uppercase tracking-widest">Applying security protocols</p>
                            </div>
                        </div>
                    )}

                    {previewUrl ? (
                        <iframe
                            key={`${applicationId}-${refreshKey}`}
                            src={`${previewUrl}#toolbar=0&navpanes=0`}
                            className={cn(
                                "w-full h-full border-none transition-opacity duration-500",
                                iframeLoading ? "opacity-0" : "opacity-100"
                            )}
                            onLoad={() => setIframeLoading(false)}
                            title="Resume Preview"
                        />
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-4">
                            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                                <ShieldAlert className="w-8 h-8 opacity-20" />
                            </div>
                            <p className="text-sm font-bold uppercase tracking-widest opacity-40">Document identifier missing</p>
                        </div>
                    )}

                    {/* Security Overlay (Subtle) */}
                    <div className="absolute inset-0 pointer-events-none border-4 border-primary/5 rounded-inner z-20" />
                </div>

                <div className="p-3 bg-muted/20 border-t flex items-center justify-between px-6">
                    <p className="text-[9px] font-bold text-muted-foreground flex items-center gap-2 uppercase tracking-widest">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        End-to-End Encrypted Trace: {applicationId?.slice(0, 8)}
                    </p>
                    <p className="text-[9px] font-medium text-muted-foreground/60 uppercase tracking-tight">
                        Internal Use Only • Distributed by CloudPyIT Security Center
                    </p>
                </div>
            </DialogContent>
        </Dialog>
    );
}

