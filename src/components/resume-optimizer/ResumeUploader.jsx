import React, { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, CheckCircle2, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

const ResumeUploader = ({ file, setFile, text, setText }) => {
    const onDrop = useCallback((acceptedFiles) => {
        setFile(acceptedFiles[0]);
        // When a file is dropped, we might clear the manual text or keep both
        // For simplicity, we prioritize the file in the backend
    }, [setFile]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf'],
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
        },
        maxFiles: 1
    });

    return (
        <Card className="h-full border-2 border-dashed border-muted hover:border-primary/50 transition-colors">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    Resume Input
                </CardTitle>
                <CardDescription>
                    Upload your current resume in PDF/DOCX or paste the text below.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div
                    {...getRootProps()}
                    className={`p-10 border-2 border-dashed rounded-xl cursor-not-allowed transition-all ${isDragActive ? 'bg-primary/5 border-primary' : 'bg-muted/30 border-muted-foreground/20'
                        }`}
                    style={{ cursor: 'pointer' }}
                >
                    <input {...getInputProps()} />
                    <div className="flex flex-col items-center text-center space-y-3">
                        <div className="p-3 bg-[#F5A623]/10 rounded-full">
                            <Upload className="w-6 h-6 text-[#F5A623]" />
                        </div>
                        {file ? (
                            <div className="flex items-center gap-2 text-primary font-semibold">
                                <CheckCircle2 className="w-4 h-4" />
                                {file.name}
                                <button
                                    onClick={(e) => { e.stopPropagation(); setFile(null); }}
                                    className="p-1 hover:bg-destructive/10 rounded-full"
                                >
                                    <X className="w-4 h-4 text-destructive" />
                                </button>
                            </div>
                        ) : (
                            <div>
                                <p className="font-semibold text-foreground">
                                    {isDragActive ? 'Drop it here!' : 'Click to upload or drag and drop'}
                                </p>
                                <p className="text-sm text-muted-foreground">PDF or DOCX (Max 5MB)</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="relative">
                    <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center gap-4 text-xs font-bold text-muted-foreground uppercase tracking-widest pointer-events-none">
                        <div className="h-px flex-1 bg-muted" />
                        OR PASTE TEXT
                        <div className="h-px flex-1 bg-muted" />
                    </div>
                </div>

                <Textarea
                    placeholder="Paste your resume content here..."
                    className="min-h-[200px] bg-slate-50 border-slate-200 focus-visible:ring-[#F5A623]/40 leading-relaxed font-sans text-slate-700"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    disabled={!!file}
                />
            </CardContent>
        </Card>
    );
};

export default ResumeUploader;
