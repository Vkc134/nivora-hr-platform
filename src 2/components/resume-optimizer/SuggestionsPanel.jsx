import React, { useState } from "react";
import { Sparkles, Check, X, Edit, Info, ChevronRight, CornerDownRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

const SuggestionsPanel = ({ suggestions = [], sessionId, onUpdate }) => {
    const [editingIndex, setEditingIndex] = useState(null);
    const [editedText, setEditedText] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    const handleApply = async (index, newText, summary) => {
        setIsSaving(true);
        try {
            await api.applyResumeEdit({
                session_id: sessionId,
                edit_type: "accept",
                suggestion_index: index,
                new_text: newText,
                change_summary: summary
            });
            toast.success("Change applied successfully!");
            onUpdate();
            setEditingIndex(null);
        } catch (error) {
            toast.error(error.message || "Failed to apply edit.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Card className="h-full border-none shadow-xl bg-gradient-to-br from-secondary/40 to-muted/20">
            <CardHeader className="pb-4">
                <CardTitle className="text-xl font-black flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-primary animate-pulse" />
                    AI Optimization Suggestions
                </CardTitle>
                <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
                    Constructive improvements based on target JD.
                </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
                <ScrollArea className="h-[600px] px-6 pb-6">
                    <div className="space-y-6">
                        {suggestions.length > 0 ? (
                            suggestions.map((suggestion, i) => (
                                <div key={i} className="group relative p-5 bg-white/5 dark:bg-black/10 border border-primary/10 rounded-2xl hover:border-primary/30 transition-all hover:translate-y-[-2px] hover:shadow-lg shadow-black/5 animate-in slide-in-from-right-4 duration-500" style={{ animationDelay: `${i * 100}ms` }}>
                                    <div className="flex gap-4 mb-3">
                                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
                                            <span className="text-xs font-black text-primary">{i + 1}</span>
                                        </div>
                                        <div className="flex-1 space-y-4">
                                            <div className="p-3 bg-destructive/5 dark:bg-destructive/10 border border-destructive/20 rounded-xl space-y-1">
                                                <p className="text-[10px] font-black uppercase tracking-widest text-destructive/60">Original</p>
                                                <p className="text-sm line-through text-muted-foreground/80 leading-relaxed italic">{suggestion.original_text}</p>
                                            </div>
                                            <div className="relative p-4 bg-primary/5 dark:bg-primary/10 border border-primary/20 rounded-xl space-y-2 shadow-inner">
                                                <p className="text-[10px] font-black uppercase tracking-widest text-primary/80">Improved</p>
                                                <div className="flex gap-3">
                                                    <CornerDownRight className="w-4 h-4 text-primary shrink-0 mt-0.5 opacity-50" />
                                                    <p className="text-sm font-semibold text-foreground leading-relaxed">
                                                        {suggestion.improved_text}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/20 p-2.5 rounded-lg border border-muted-foreground/10 italic">
                                                <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 opacity-50" />
                                                <p>Reason: {suggestion.reason}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex justify-end gap-2 pt-2">
                                        <Button variant="outline" size="sm" className="h-8 text-xs font-bold border-muted-foreground/20 hover:bg-secondary rounded-lg" onClick={() => { setEditingIndex(i); setEditedText(suggestion.improved_text); }}>
                                            <Edit className="w-3 h-3 mr-1.5" />
                                            Manual Edit
                                        </Button>
                                        <Button size="sm" className="h-8 text-xs font-black bg-primary/20 text-primary hover:bg-primary hover:text-white border-primary/20 shadow-none rounded-lg" onClick={() => handleApply(i, suggestion.improved_text, `Applied AI suggestion: ${suggestion.reason}`)}>
                                            <Check className="w-3 h-3 mr-1.5" />
                                            Apply Upgrade
                                        </Button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="py-20 text-center space-y-4">
                                <div className="p-4 bg-secondary/50 rounded-full w-fit mx-auto">
                                    <Sparkles className="w-8 h-8 text-muted-foreground/40" />
                                </div>
                                <p className="text-muted-foreground font-semibold">Our AI couldn't find major improvements. Your resume looks solid for this JD!</p>
                            </div>
                        )}
                    </div>
                </ScrollArea>

                {/* Manual Edit Dialog */}
                <Dialog open={editingIndex !== null} onOpenChange={() => setEditingIndex(null)}>
                    <DialogContent className="max-w-2xl bg-background border-2 border-primary/20 shadow-2xl rounded-[2rem]">
                        <DialogHeader>
                            <DialogTitle className="text-2xl font-black flex items-center gap-3">
                                <Edit className="w-6 h-6 text-primary" />
                                Refine Improvement
                            </DialogTitle>
                            <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
                                Perfect the suggestion before applying to your resume.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-6 py-6 border-y border-muted/50">
                            <div className="p-4 bg-muted/30 rounded-2xl space-y-1 border border-muted/50">
                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Referencing Original Text</p>
                                <p className="text-sm italic text-muted-foreground/80">
                                    "{editingIndex !== null && suggestions[editingIndex].original_text}"
                                </p>
                            </div>
                            <div className="space-y-3">
                                <p className="text-[10px] font-black uppercase tracking-widest text-primary/80">Your Version</p>
                                <Textarea
                                    value={editedText}
                                    onChange={(e) => setEditedText(e.target.value)}
                                    className="min-h-[150px] text-base leading-relaxed p-6 bg-primary/5 border-primary/20 rounded-2xl focus-visible:ring-primary/40 font-semibold"
                                />
                            </div>
                        </div>
                        <DialogFooter className="flex-row items-center justify-end gap-3 pt-4">
                            <Button variant="ghost" className="font-bold text-muted-foreground rounded-xl" onClick={() => setEditingIndex(null)}>Cancel</Button>
                            <Button className="px-8 font-black uppercase tracking-widest shadow-lg shadow-primary/20 rounded-xl" onClick={() => handleApply(editingIndex, editedText, "Applied manually refined AI suggestion")}>
                                <Check className="w-4 h-4 mr-2" />
                                Use this Version
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </CardContent>
        </Card>
    );
};

export default SuggestionsPanel;
