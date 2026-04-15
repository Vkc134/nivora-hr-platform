import React, { useState, useEffect } from "react";
import { FileText, Save, Info, Sparkles, RefreshCcw, Eraser } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const ResumeEditor = ({ content, sessionId, onUpdate }) => {
    const [localContent, setLocalContent] = useState(content);
    const [isSaving, setIsSaving] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);

    useEffect(() => {
        setLocalContent(content);
        setHasChanges(false);
    }, [content]);

    const handleChange = (e) => {
        setLocalContent(e.target.value);
        setHasChanges(true);
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await api.applyResumeEdit({
                session_id: sessionId,
                edit_type: "manual_edit",
                new_text: localContent,
                change_summary: "Manual manual edit in editor"
            });
            toast.success("Resume saved successfully!");
            onUpdate();
            setHasChanges(false);
        } catch (error) {
            toast.error(error.message || "Failed to save update.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleReset = () => {
        if (window.confirm("Are you sure you want to discard your unsaved manual changes?")) {
            setLocalContent(content);
            setHasChanges(false);
        }
    };

    return (
        <Card className="h-full border-none shadow-2xl bg-white dark:bg-zinc-950 flex flex-col group overflow-hidden animate-in slide-in-from-left-4 duration-700">
            <CardHeader className="pb-4 relative">
                <div className="flex justify-between items-center">
                    <div className="space-y-1">
                        <CardTitle className="text-xl font-black flex items-center gap-3">
                            <div className="p-1.5 bg-primary/10 rounded-lg border border-primary/20">
                                <FileText className="w-5 h-5 text-primary" />
                            </div>
                            Optimized Canvas
                        </CardTitle>
                        <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
                            Live preview and manual refinement.
                        </CardDescription>
                    </div>
                    <div className="flex gap-2">
                        {hasChanges && (
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-9 px-3 border-destructive/20 text-destructive hover:bg-destructive/10 rounded-xl font-bold animate-in fade-in zoom-in-95"
                                onClick={handleReset}
                            >
                                <Eraser className="w-3.5 h-3.5 mr-1.5" />
                                Reset
                            </Button>
                        )}
                        <Button
                            size="sm"
                            className={`h-9 px-4 rounded-xl font-black uppercase tracking-widest transition-all ${hasChanges ? 'bg-primary shadow-lg shadow-primary/30' : 'bg-muted text-muted-foreground hover:bg-muted opacity-50'}`}
                            onClick={handleSave}
                            disabled={!hasChanges || isSaving}
                        >
                            <Save className={`w-3.5 h-3.5 mr-2 ${isSaving ? 'animate-spin' : ''}`} />
                            {isSaving ? 'Saving...' : 'Save Draft'}
                        </Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="flex-1 p-0 flex flex-col relative">
                <div className="absolute top-0 right-6 px-3 py-1 bg-primary/10 border-x border-b border-primary/20 rounded-b-xl text-[9px] font-black uppercase tracking-widest text-primary z-10 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                    <RefreshCcw className="w-2.5 h-2.5 inline mr-1" />
                    Live Editor
                </div>
                <Textarea
                    value={localContent}
                    onChange={handleChange}
                    placeholder="Enter or modify resume content here..."
                    className="flex-1 min-h-[600px] text-base leading-loose p-8 bg-transparent border-none focus-visible:ring-0 resize-none font-medium text-zinc-800 dark:text-zinc-200"
                    style={{ fontFamily: 'var(--font-serif)', fontSize: '15px' }}
                />

                <div className="p-4 bg-muted/20 border-t border-muted/50 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary/60" />
                            {localContent.length} characters
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary/60" />
                            {localContent.split(/\s+/).filter(Boolean).length} words
                        </div>
                    </div>
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger>
                                <div className="p-1.5 hover:bg-muted/50 rounded-lg text-muted-foreground transition-all">
                                    <Sparkles className="w-4 h-4" />
                                </div>
                            </TooltipTrigger>
                            <TooltipContent className="text-[10px] font-semibold">
                                Use the suggestions panel to auto-inject AI upgrades.
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>
            </CardContent>

            <style jsx>{`
                textarea::-webkit-scrollbar { width: 4px; }
                textarea::-webkit-scrollbar-track { background: transparent; }
                textarea::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.05); border-radius: 10px; }
                textarea:hover::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); }
            `}</style>
        </Card>
    );
};

export default ResumeEditor;
