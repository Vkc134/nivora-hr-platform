import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    CheckCircle2,
    Clock,
    Trophy,
    AlertCircle,
    Github,
    FileUp,
    Send,
    ChevronRight,
    Trophy as TrophyIcon
} from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function ProjectTasks() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedTask, setSelectedTask] = useState(null);
    const [submissionData, setSubmissionData] = useState({
        github_url: "",
        notes: ""
    });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            setLoading(true);
            const data = await api.listTasks();
            setTasks(data);
        } catch (err) {
            toast.error("Failed to load tasks");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!submissionData.github_url) {
            toast.error("GitHub URL is required");
            return;
        }

        try {
            setSubmitting(true);
            await api.submitTask(selectedTask.id, submissionData);
            toast.success("Task submitted successfully!");
            setSelectedTask(null);
            setSubmissionData({ github_url: "", notes: "" });
            fetchTasks();
        } catch (err) {
            toast.error(err.message || "Submission failed");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center p-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-bold font-display">Real-world Tasks</h2>
                    <p className="text-sm text-muted-foreground">Complete industry projects and earn certificates.</p>
                </div>
            </div>

            <div className="grid gap-4">
                {tasks.map((task) => (
                    <Card key={task.id} className="group hover:border-primary/50 transition-all cursor-pointer overflow-hidden" onClick={() => setSelectedTask(task)}>
                        <div className="flex flex-col md:flex-row">
                            <div className={cn(
                                "w-2 md:w-1.5 shrink-0",
                                task.difficulty_level === "beginner" ? "bg-green-500" :
                                    task.difficulty_level === "intermediate" ? "bg-orange-500" : "bg-red-500"
                            )} />
                            <div className="flex-1 p-4 md:p-6 flex flex-col md:flex-row gap-6">
                                <div className="flex-1 space-y-2">
                                    <div className="flex items-center gap-2">
                                        <Badge variant="outline" className="text-[10px] uppercase font-bold tracking-wider">{task.category}</Badge>
                                        <Badge variant="secondary" className="text-[10px] uppercase font-bold">{task.difficulty_level}</Badge>
                                    </div>
                                    <h3 className="text-lg font-bold group-hover:text-primary transition-colors">{task.title}</h3>
                                    <p className="text-sm text-muted-foreground line-clamp-1">{task.description}</p>
                                </div>
                                <div className="flex flex-wrap md:flex-col gap-4 justify-between md:items-end md:min-w-[150px]">
                                    <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                                        <Clock className="w-3.5 h-3.5 text-orange-500" />
                                        <span>Deadline: {task.deadline ? new Date(task.deadline).toLocaleDateString() : "No Limit"}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                                        <Trophy className="w-3.5 h-3.5 text-yellow-500" />
                                        <span>Reward: {task.reward_type}</span>
                                    </div>
                                    <Button size="sm" className="hidden md:flex gap-1.5 items-center">
                                        View Details <ChevronRight className="w-3.5 h-3.5" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            {selectedTask && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <CardHeader className="border-b bg-secondary/20">
                            <div className="flex justify-between items-start">
                                <div className="space-y-1">
                                    <div className="flex gap-2">
                                        <Badge>{selectedTask.category}</Badge>
                                        <Badge variant="outline">{selectedTask.difficulty_level}</Badge>
                                    </div>
                                    <CardTitle className="text-2xl font-bold">{selectedTask.title}</CardTitle>
                                </div>
                                <Button variant="ghost" size="icon" onClick={() => setSelectedTask(null)}>×</Button>
                            </div>
                        </CardHeader>
                        <CardContent className="py-6 space-y-6">
                            <div className="space-y-4">
                                <h4 className="font-bold flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4 text-primary" />
                                    Project Description
                                </h4>
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                    {selectedTask.description}
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-secondary/30 rounded-xl space-y-1 text-center">
                                    <p className="text-[10px] font-bold text-muted-foreground uppercase">Deadline</p>
                                    <p className="text-sm font-bold">{selectedTask.deadline ? new Date(selectedTask.deadline).toLocaleDateString() : "TBD"}</p>
                                </div>
                                <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl space-y-1 text-center">
                                    <p className="text-[10px] font-bold text-primary uppercase">Reward</p>
                                    <div className="flex items-center justify-center gap-1.5">
                                        <TrophyIcon className="w-3.5 h-3.5 text-yellow-500" />
                                        <p className="text-sm font-bold capitalize">{selectedTask.reward_type}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 pt-4 border-t">
                                <h4 className="font-bold flex items-center gap-2 uppercase text-xs tracking-widest text-muted-foreground">
                                    Submission Details
                                </h4>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold flex items-center gap-2">
                                            <Github className="w-4 h-4" /> GitHub Repository URL
                                        </label>
                                        <Input
                                            placeholder="https://github.com/your-username/repo-name"
                                            value={submissionData.github_url}
                                            onChange={(e) => setSubmissionData({ ...submissionData, github_url: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold">Notes / Comments</label>
                                        <Textarea
                                            placeholder="Tell us about your implementation, features, or any issues you encountered..."
                                            rows={4}
                                            value={submissionData.notes}
                                            onChange={(e) => setSubmissionData({ ...submissionData, notes: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter className="border-t bg-secondary/10 p-4 shrink-0 flex gap-3">
                            <Button variant="ghost" className="flex-1" onClick={() => setSelectedTask(null)}>Cancel</Button>
                            <Button className="flex-[2] gap-2 shadow-lg shadow-primary/20" onClick={handleSubmit} disabled={submitting}>
                                {submitting ? "Submitting..." : (
                                    <>
                                        Submit Project <Send className="w-4 h-4" />
                                    </>
                                )}
                            </Button>
                        </CardFooter>
                    </Card>
                </div>
            )}
        </div>
    );
}
