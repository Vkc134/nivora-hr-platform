import React from "react";
import { History, RotateCcw, CheckCircle2, ChevronRight, CornerDownRight, Calendar, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

const VersionHistory = ({ history = [], sessionId, onUpdate }) => {
    const sortedHistory = [...history].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    const handleRevert = async (versionId, changesMade) => {
        if (!window.confirm(`Revert resume to version: "${changesMade}"?`)) return;

        try {
            await api.post(`/api/resume-optimize/${sessionId}/revert`, { version_id: versionId });
            toast.success("Reverted to selected version!");
            onUpdate();
        } catch (error) {
            toast.error(error.message || "Failed to revert version.");
        }
    };

    return (
        <Card className="max-w-4xl mx-auto border-none shadow-2xl bg-white dark:bg-zinc-950 rounded-[2.5rem] overflow-hidden">
            <CardHeader className="p-8 pb-4 relative">
                <div className="absolute top-0 right-10 flex gap-4 opacity-10 pointer-events-none">
                    <History className="w-40 h-40 text-primary rotate-12" />
                </div>
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/10 rounded-2xl border border-primary/20">
                        <History className="w-6 h-6 text-primary" />
                    </div>
                    <div className="space-y-1">
                        <CardTitle className="text-2xl font-black flex items-center gap-3">
                            Resume Evolution
                        </CardTitle>
                        <CardDescription className="text-sm font-bold uppercase tracking-widest text-muted-foreground/60">
                            Track every optimization and manual change.
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
                <div className="relative pl-8 border-l-2 border-dashed border-primary/20 space-y-10">
                    {sortedHistory.length > 0 ? (
                        sortedHistory.map((version, i) => (
                            <div key={version.version_id} className="relative animate-in slide-in-from-left-4 duration-500" style={{ animationDelay: `${i * 100}ms` }}>
                                {/* Timeline Dot */}
                                <div className={`absolute top-0 -left-[41px] w-6 h-6 rounded-full border-4 border-background flex items-center justify-center transition-all ${i === 0 ? 'bg-primary shadow-lg shadow-primary/40 scale-125' : 'bg-secondary'}`}>
                                    {i === 0 && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                                </div>

                                <div className={`p-6 rounded-3xl border transition-all hover:translate-x-2 ${i === 0 ? 'bg-primary/5 border-primary/20 shadow-xl shadow-primary/5' : 'bg-muted/30 border-muted/50 hover:bg-muted/50'}`}>
                                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                        <div className="space-y-3 flex-1">
                                            <div className="flex items-center gap-3">
                                                <Badge variant="outline" className={`h-6 text-[10px] font-black uppercase tracking-widest px-2 py-0 border-none rounded-lg ${i === 0 ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground opacity-50'}`}>
                                                    {i === 0 ? 'Current Live' : `Version ${sortedHistory.length - i}`}
                                                </Badge>
                                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-bold italic opacity-60">
                                                    <Calendar className="w-3.5 h-3.5" />
                                                    {format(new Date(version.created_at), "MMM d, yyyy • h:mm a")}
                                                </div>
                                            </div>
                                            <div className="flex gap-3">
                                                <CornerDownRight className="w-4 h-4 text-primary shrink-0 opacity-40 mt-1" />
                                                <div className="space-y-1">
                                                    <p className="text-lg font-black tracking-tight text-foreground leading-tight">{version.changes_made}</p>
                                                    <p className="text-xs font-semibold text-muted-foreground/80 flex items-center gap-1.5 uppercase tracking-wide">
                                                        <User className="w-3 h-3" />
                                                        Authored by You
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        {i > 0 && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="h-10 px-6 rounded-2xl font-black uppercase tracking-widest text-xs border-primary/20 hover:bg-primary hover:text-white hover:border-primary transition-all shadow-none group"
                                                onClick={() => handleRevert(version.version_id, version.changes_made)}
                                            >
                                                <RotateCcw className="w-4 h-4 mr-2 group-hover:-rotate-180 transition-transform duration-500" />
                                                Revert
                                            </Button>
                                        )}
                                    </div>

                                    {/* Content Sample */}
                                    <div className="mt-6 p-4 rounded-2xl bg-white/50 dark:bg-black/20 border border-muted/50 overflow-hidden relative">
                                        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white/90 dark:from-zinc-950/90 to-transparent pointer-events-none" />
                                        <p className="text-xs text-muted-foreground/60 leading-relaxed line-clamp-2 italic font-medium">
                                            {version.resume_content}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-muted-foreground italic">No history available yet.</p>
                    )}
                </div>
            </CardContent>
        </Card>
    );
};

export default VersionHistory;
