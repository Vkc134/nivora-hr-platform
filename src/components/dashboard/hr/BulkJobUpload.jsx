import { useState, useRef } from "react";
import {
    Upload,
    FileJson,
    FileSpreadsheet,
    AlertCircle,
    CheckCircle2,
    XCircle,
    Loader2,
    Trash2,
    ImageIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BulkImageUpload } from "./BulkImageUpload";

export function BulkJobUpload({ onSuccess }) {
    const [open, setOpen] = useState(false);
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [result, setResult] = useState(null);
    const fileInputRef = useRef(null);
    const { toast } = useToast();

    const handleFileSelect = (e) => {
        const selectedFile = e.target.files[0];
        if (!selectedFile) return;

        // Basic type check
        const isJson = selectedFile.name.toLowerCase().endsWith('.json');
        const isCsv = selectedFile.name.toLowerCase().endsWith('.csv');

        if (!isJson && !isCsv) {
            toast({
                title: "Invalid file type",
                description: "Please upload a .json or .csv file",
                variant: "destructive"
            });
            return;
        }

        if (selectedFile.size > 5 * 1024 * 1024) {
            toast({
                title: "File too large",
                description: "Maximum file size is 5MB",
                variant: "destructive"
            });
            return;
        }

        setFile(selectedFile);
        setResult(null);
    };

    const handleUpload = async () => {
        if (!file) return;

        setUploading(true);
        setResult(null);
        try {
            const response = await api.bulkUploadJobs(file);
            setResult(response);

            if (response.successful > 0) {
                toast({
                    title: "Upload Completed",
                    description: `Successfully uploaded ${response.successful} jobs.`,
                });
                if (onSuccess) onSuccess();
            }

            if (response.failed > 0) {
                toast({
                    title: "Partial Failure",
                    description: `${response.failed} jobs failed to upload. Check the report below.`,
                    variant: "destructive"
                });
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

    const reset = () => {
        setFile(null);
        setResult(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    return (
        <Dialog open={open} onOpenChange={(val) => {
            setOpen(val);
            if (!val) reset();
        }}>
            <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                    <Upload className="w-4 h-4" />
                    Bulk Upload
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Upload className="w-5 h-5 text-primary" />
                        Bulk Job Upload
                    </DialogTitle>
                    <DialogDescription>
                        Select your preferred method to upload multiple jobs at once.
                    </DialogDescription>
                </DialogHeader>

                <Tabs defaultValue="file" className="flex-1 flex flex-col overflow-hidden">
                    <TabsList className="grid w-full grid-cols-2 mb-4">
                        <TabsTrigger value="file">JSON / CSV File</TabsTrigger>
                        <TabsTrigger value="image" className="gap-2">
                            <ImageIcon className="w-4 h-4" />
                            Image (OCR)
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="file" className="flex-1 overflow-hidden flex flex-col">
                        <div className="flex-1 space-y-6 overflow-hidden flex flex-col">
                            {/* Upload Area */}
                            <div className="space-y-4">
                                {!file ? (
                                    <div
                                        onClick={() => fileInputRef.current?.click()}
                                        className="border-2 border-dashed border-muted-foreground/20 rounded-xl p-10 flex flex-col items-center justify-center gap-3 hover:bg-muted/50 transition-colors cursor-pointer group"
                                    >
                                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                                            <Upload className="w-6 h-6 text-primary" />
                                        </div>
                                        <div className="text-center">
                                            <p className="font-medium">Click to select file</p>
                                            <p className="text-sm text-muted-foreground">JSON or CSV (max 5MB, 500 jobs)</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border border-border">
                                        <div className="flex items-center gap-3">
                                            {file.name.endsWith('.json') ? (
                                                <FileJson className="w-8 h-8 text-amber-500" />
                                            ) : (
                                                <FileSpreadsheet className="w-8 h-8 text-emerald-500" />
                                            )}
                                            <div>
                                                <p className="font-medium truncate max-w-[300px]">{file.name}</p>
                                                <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                                            </div>
                                        </div>
                                        {!uploading && !result && (
                                            <Button variant="ghost" size="icon" onClick={reset} className="text-destructive">
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        )}
                                    </div>
                                )}
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileSelect}
                                    accept=".json,.csv"
                                    className="hidden"
                                />
                            </div>

                            {/* Result Summary */}
                            {result && (
                                <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
                                    <div className="grid grid-cols-3 gap-4">
                                        <div className="bg-muted p-3 rounded-lg text-center">
                                            <p className="text-xs text-muted-foreground uppercase font-semibold">Total</p>
                                            <p className="text-xl font-bold">{result.total_rows}</p>
                                        </div>
                                        <div className="bg-emerald-500/10 p-3 rounded-lg text-center border border-emerald-500/20">
                                            <p className="text-xs text-emerald-600 uppercase font-semibold">Success</p>
                                            <p className="text-xl font-bold text-emerald-600">{result.successful}</p>
                                        </div>
                                        <div className="bg-destructive/10 p-3 rounded-lg text-center border border-destructive/20">
                                            <p className="text-xs text-destructive uppercase font-semibold">Failed</p>
                                            <p className="text-xl font-bold text-destructive">{result.failed}</p>
                                        </div>
                                    </div>

                                    {result.errors.length > 0 && (
                                        <div className="flex-1 flex flex-col overflow-hidden">
                                            <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
                                                <AlertCircle className="w-4 h-4 text-destructive" />
                                                Error Details
                                            </h4>
                                            <div className="border rounded-lg overflow-hidden border-border flex-1">
                                                <ScrollArea className="h-full max-h-[250px]">
                                                    <Table>
                                                        <TableHeader className="bg-muted/50 sticky top-0">
                                                            <TableRow>
                                                                <TableHead className="w-20">Row</TableHead>
                                                                <TableHead>Error Message</TableHead>
                                                            </TableRow>
                                                        </TableHeader>
                                                        <TableBody>
                                                            {result.errors.map((error, idx) => (
                                                                <TableRow key={idx}>
                                                                    <TableCell className="font-mono text-xs">{error.row_number}</TableCell>
                                                                    <TableCell className="text-sm text-destructive">{error.message}</TableCell>
                                                                </TableRow>
                                                            ))}
                                                        </TableBody>
                                                    </Table>
                                                </ScrollArea>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Action Footer */}
                            {!result && (
                                <div className="flex justify-end gap-3 pt-4 border-t">
                                    <Button variant="outline" onClick={() => setOpen(false)} disabled={uploading}>
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleUpload}
                                        disabled={!file || uploading}
                                        className="gap-2"
                                    >
                                        {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                                        {uploading ? "Uploading..." : "Start Upload"}
                                    </Button>
                                </div>
                            )}
                            {result && (
                                <div className="flex justify-end pt-4 border-t">
                                    <Button onClick={reset} variant="outline" className="w-full">
                                        Upload Another File
                                    </Button>
                                </div>
                            )}
                        </div>
                    </TabsContent>

                    <TabsContent value="image" className="flex-1 overflow-y-auto">
                        <BulkImageUpload onSuccess={onSuccess} />
                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    );
}
