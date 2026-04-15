import React from "react";
import { Briefcase, FileSearch } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

const JDInput = ({ text, setText }) => {
    return (
        <Card className="h-full border-2 border-dashed border-muted hover:border-primary/50 transition-colors">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-primary" />
                    Job Description (JD)
                </CardTitle>
                <CardDescription>
                    Paste the target job description to optimize your resume.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex flex-col items-center justify-center space-y-3 py-10 rounded-xl bg-muted/30 border-2 border-dashed border-muted-foreground/20">
                    <div className="p-3 bg-[#14B8A6]/10 rounded-full">
                        <FileSearch className="w-6 h-6 text-[#14B8A6]" />
                    </div>
                    <p className="font-semibold text-foreground">Target Role Details</p>
                    <p className="text-sm text-center text-muted-foreground max-w-xs">AI will extract key skills, keywords, and requirements from this text.</p>
                </div>

                <div className="relative">
                    <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center gap-4 text-xs font-bold text-muted-foreground uppercase tracking-widest pointer-events-none">
                        <div className="h-px flex-1 bg-muted" />
                        PASTE JD TEXT
                        <div className="h-px flex-1 bg-muted" />
                    </div>
                </div>

                <Textarea
                    placeholder="Paste the responsibility, requirements, and job description here..."
                    className="min-h-[250px] bg-slate-50 border-slate-200 focus-visible:ring-[#14B8A6]/40 leading-relaxed font-sans text-slate-700"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                />
            </CardContent>
        </Card>
    );
};

export default JDInput;
