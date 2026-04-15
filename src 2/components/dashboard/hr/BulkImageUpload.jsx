import { useState, useRef } from "react";
import {
    Image as ImageIcon,
    Upload,
    AlertCircle,
    CheckCircle2,
    XCircle,
    Loader2,
    Trash2,
    FileImage
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

export function BulkImageUpload({ onSuccess }) {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [previewData, setPreviewData] = useState([]);
    const [result, setResult] = useState(null);
    const [step, setStep] = useState("select"); // select, preview, result
    const fileInputRef = useRef(null);
    const { toast } = useToast();

    const handleFileSelect = (e) => {
        const selectedFile = e.target.files[0];
        if (!selectedFile) return;

        const isImage = /\.(jpe?g|png)$/i.test(selectedFile.name);
        if (!isImage) {
            toast({
                title: "Invalid file type",
                description: "Please upload a .jpg or .png image",
                variant: "destructive"
            });
            return;
        }

        if (selectedFile.size > 10 * 1024 * 1024) {
            toast({
                title: "File too large",
                description: "Maximum image size is 10MB",
                variant: "destructive"
            });
            return;
        }

        setFile(selectedFile);
        setStep("select");

        // Show preview
        const reader = new FileReader();
        reader.onloadend = () => setPreview(reader.result);
        reader.readAsDataURL(selectedFile);
    };

    const handlePreview = async () => {
        if (!file) return;

        setUploading(true);
        try {
            const formData = new FormData();
            formData.append("file", file);

            const response = await api.request("/api/jobs/image-preview", {
                method: "POST",
                body: formData,
                headers: { "Content-Type": undefined }
            });

            if (response.detected_jobs && response.detected_jobs.length > 0) {
                setPreviewData(response.detected_jobs);
                setStep("preview");
                toast({
                    title: "Text Extracted",
                    description: `Found ${response.detected_jobs.length} potential jobs. Please review them.`,
                });
            } else {
                toast({
                    title: "No Jobs Detected",
                    description: "We couldn't find a clear table in this image. Try another image.",
                    variant: "destructive"
                });
            }
        } catch (err) {
            toast({
                title: "Extraction Failed",
                description: err.message,
                variant: "destructive"
            });
        } finally {
            setUploading(false);
        }
    };

    const handleConfirm = async () => {
        if (previewData.length === 0) return;

        setUploading(true);
        try {
            const response = await api.request("/api/jobs/image-confirm", {
                method: "POST",
                body: JSON.stringify({ jobs: previewData }),
                headers: { "Content-Type": "application/json" }
            });

            setResult(response);
            setStep("result");

            if (response.successful > 0) {
                toast({
                    title: "Upload Successful",
                    description: `Successfully posted ${response.successful} jobs.`,
                });
                if (onSuccess) onSuccess();
            }
        } catch (err) {
            toast({
                title: "Upload Failed",
                description: err.message,
                variant: "destructive"
            });
        } finally {
            setUploading(false);
        }
    };

    const updatePreviewItem = (index, field, value) => {
        const newData = [...previewData];
        newData[index] = { ...newData[index], [field]: value };
        setPreviewData(newData);
    };

    const removePreviewItem = (index) => {
        setPreviewData(prev => prev.filter((_, i) => i !== index));
    };

    const reset = () => {
        setFile(null);
        setPreview(null);
        setPreviewData([]);
        setResult(null);
        setStep("select");
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    return (
        <div className="space-y-6 max-h-full overflow-y-auto px-1">
            {step === "select" && (
                <div className="space-y-4">
                    {!file ? (
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="border-2 border-dashed border-muted-foreground/20 rounded-xl p-10 flex flex-col items-center justify-center gap-3 hover:bg-muted/50 transition-colors cursor-pointer group"
                        >
                            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                                <ImageIcon className="w-6 h-6 text-primary" />
                            </div>
                            <div className="text-center">
                                <p className="font-medium">Upload Table Image</p>
                                <p className="text-sm text-muted-foreground">JPG or PNG (max 10MB)</p>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="relative group rounded-lg overflow-hidden border border-border bg-black/5">
                                <img
                                    src={preview}
                                    alt="Preview"
                                    className="max-h-[300px] w-full object-contain mx-auto"
                                />
                                <div className="absolute top-2 right-2">
                                    <Button
                                        variant="destructive"
                                        size="icon"
                                        className="h-8 w-8"
                                        onClick={reset}
                                        disabled={uploading}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-primary/5 rounded-lg border border-primary/10">
                                <div className="flex items-center gap-2">
                                    <FileImage className="w-5 h-5 text-primary" />
                                    <span className="text-sm font-medium">{file.name}</span>
                                </div>
                                <Button onClick={handlePreview} disabled={uploading}>
                                    {uploading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Upload className="w-4 h-4 mr-2" />}
                                    {uploading ? "Analyzing Image..." : "Analyze and Preview"}
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {step === "preview" && (
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-lg">Review Detected Jobs</h3>
                        <p className="text-sm text-muted-foreground">{previewData.length} jobs detected</p>
                    </div>

                    <ScrollArea className="h-[280px] rounded-xl border border-border bg-card">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Role</TableHead>
                                    <TableHead>Experience</TableHead>
                                    <TableHead>Location</TableHead>
                                    <TableHead className="w-10"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {previewData.map((job, idx) => (
                                    <TableRow key={idx}>
                                        <TableCell>
                                            <input
                                                className="bg-transparent border-none focus:ring-1 focus:ring-primary rounded px-1 w-full text-sm font-medium"
                                                value={job.title}
                                                onChange={(e) => updatePreviewItem(idx, 'title', e.target.value)}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <input
                                                className="bg-transparent border-none focus:ring-1 focus:ring-primary rounded px-1 w-full text-sm"
                                                value={job.experience}
                                                onChange={(e) => updatePreviewItem(idx, 'experience', e.target.value)}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <input
                                                className="bg-transparent border-none focus:ring-1 focus:ring-primary rounded px-1 w-full text-sm"
                                                value={job.location}
                                                onChange={(e) => updatePreviewItem(idx, 'location', e.target.value)}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                                onClick={() => removePreviewItem(idx)}
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </ScrollArea>

                    <div className="flex gap-3 pt-2">
                        <Button variant="outline" className="flex-1" onClick={() => setStep("select")}>
                            Back
                        </Button>
                        <Button className="flex-1" onClick={handleConfirm} disabled={uploading || previewData.length === 0}>
                            {uploading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
                            Confirm and Save All
                        </Button>
                    </div>
                </div>
            )}

            {step === "result" && result && (
                <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-emerald-500/10 p-4 rounded-lg text-center border border-emerald-500/20">
                            <p className="text-xs text-emerald-600 uppercase font-bold">Successful</p>
                            <p className="text-2xl font-bold text-emerald-600">{result.successful}</p>
                        </div>
                        <div className="bg-destructive/10 p-4 rounded-lg text-center border border-destructive/20">
                            <p className="text-xs text-destructive uppercase font-bold">Failed</p>
                            <p className="text-2xl font-bold text-destructive">{result.failed}</p>
                        </div>
                    </div>

                    {result.errors && result.errors.length > 0 && (
                        <div className="space-y-2">
                            <h4 className="text-sm font-semibold text-destructive">Errors</h4>
                            <div className="text-xs space-y-1 bg-destructive/5 p-3 rounded border border-destructive/10 max-h-[100px] overflow-auto">
                                {result.errors.map((err, i) => (
                                    <p key={i}>• {err.role}: {err.message}</p>
                                ))}
                            </div>
                        </div>
                    )}

                    <Button onClick={reset} variant="outline" className="w-full">
                        Process Another Image
                    </Button>
                </div>
            )}

            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept="image/jpeg,image/png"
                className="hidden"
            />
        </div>
    );
}
