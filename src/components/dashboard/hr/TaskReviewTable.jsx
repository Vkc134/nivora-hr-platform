import { useState, useEffect } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Github, FileText, ExternalLink, CheckCircle2, XCircle } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";

export function TaskReviewTable() {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSubmissions();
    }, []);

    const fetchSubmissions = async () => {
        try {
            setLoading(true);
            // This would ideally be a list of all submissions for the HR's tasks
            // For now, let's assume we fetch all submissions for a default task or implement a better admin endpoint
            const data = await api.get("/api/projects/submissions/all");
            setSubmissions(data);
        } catch (err) {
            toast.error("Failed to load submissions");
        } finally {
            setLoading(false);
        }
    };

    const handleReview = async (id, status, feedback = "", score = 0) => {
        try {
            await api.reviewSubmission(id, { submission_status: status, feedback, score });
            toast.success(`Submission ${status} successfully`);
            fetchSubmissions();
        } catch (err) {
            toast.error("Failed to update submission");
        }
    };

    if (loading) return <div>Loading submissions...</div>;

    return (
        <div className="rounded-md border bg-card">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Candidate</TableHead>
                        <TableHead>Task</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Links</TableHead>
                        <TableHead>Submitted At</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {submissions.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                                No submissions found to review.
                            </TableCell>
                        </TableRow>
                    ) : (
                        submissions.map((sub) => (
                            <TableRow key={sub.id}>
                                <TableCell>
                                    <div className="font-medium">{sub.user?.full_name || "User"}</div>
                                    <div className="text-xs text-muted-foreground">{sub.user?.email}</div>
                                </TableCell>
                                <TableCell>{sub.task?.title || "Project Task"}</TableCell>
                                <TableCell>
                                    <Badge variant={
                                        sub.submission_status === "approved" ? "default" :
                                            sub.submission_status === "rejected" ? "destructive" : "secondary"
                                    }>
                                        {sub.submission_status}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <div className="flex gap-2">
                                        {sub.github_url && (
                                            <a href={sub.github_url} target="_blank" rel="noreferrer" title="GitHub">
                                                <Github className="w-4 h-4 text-muted-foreground hover:text-primary" />
                                            </a>
                                        )}
                                        {sub.file_upload_url && (
                                            <a href={sub.file_upload_url} target="_blank" rel="noreferrer" title="View File">
                                                <FileText className="w-4 h-4 text-muted-foreground hover:text-primary" />
                                            </a>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell className="text-xs text-muted-foreground">
                                    {new Date(sub.submitted_at).toLocaleDateString()}
                                </TableCell>
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="h-8 w-8 p-0 text-green-600 border-green-200 hover:bg-green-50"
                                            onClick={() => handleReview(sub.id, "approved")}
                                        >
                                            <CheckCircle2 className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="h-8 w-8 p-0 text-red-600 border-red-200 hover:bg-red-50"
                                            onClick={() => handleReview(sub.id, "rejected")}
                                        >
                                            <XCircle className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
