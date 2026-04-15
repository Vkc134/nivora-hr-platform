import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Loader2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function TaskDialog({ open, onOpenChange, task, onSuccess }) {
    const isEdit = !!task;
    const [loading, setLoading] = useState(false);
    const [skillInput, setSkillInput] = useState("");
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        category: "Full Stack",
        difficulty_level: "intermediate",
        estimated_time: "4h",
        required_skills: [],
        submission_type: "github",
        start_date: "",
        deadline: "",
        max_submissions: 0,
        reward_type: "certificate",
        score_weightage: 100,
        status: "draft"
    });

    useEffect(() => {
        if (task) {
            setFormData({
                ...task,
                start_date: task.start_date ? new Date(task.start_date).toISOString().slice(0, 16) : "",
                deadline: task.deadline ? new Date(task.deadline).toISOString().slice(0, 16) : "",
            });
        } else {
            setFormData({
                title: "",
                description: "",
                category: "Full Stack",
                difficulty_level: "intermediate",
                estimated_time: "4h",
                required_skills: [],
                submission_type: "github",
                start_date: "",
                deadline: "",
                max_submissions: 0,
                reward_type: "certificate",
                score_weightage: 100,
                status: "draft"
            });
        }
    }, [task, open]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);

            // Clean data: convert empty strings to null for optional fields
            const cleanedData = { ...formData };
            if (!cleanedData.start_date) cleanedData.start_date = null;
            if (!cleanedData.deadline) cleanedData.deadline = null;
            if (cleanedData.max_submissions === "" || cleanedData.max_submissions === 0) cleanedData.max_submissions = null;

            if (isEdit) {
                await api.adminUpdateTask(task.id, cleanedData);
                toast.success("Task updated successfully");
            } else {
                await api.adminCreateTask(cleanedData);
                toast.success("Task created successfully");
            }
            onSuccess();
            onOpenChange(false);
        } catch (err) {
            toast.error(err.message || "Failed to save task");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === "number" ? parseInt(value) : value
        }));
    };

    const addSkill = () => {
        if (skillInput && !formData.required_skills.includes(skillInput)) {
            setFormData(p => ({
                ...p,
                required_skills: [...p.required_skills, skillInput]
            }));
            setSkillInput("");
        }
    };

    const removeSkill = (skill) => {
        setFormData(p => ({
            ...p,
            required_skills: p.required_skills.filter(s => s !== skill)
        }));
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{isEdit ? "Edit Task" : "Create New Task"}</DialogTitle>
                    <DialogDescription>
                        Set up a challenge, internship task, or hackathon project.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 pt-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2 space-y-2">
                            <Label htmlFor="title">Task Title *</Label>
                            <Input
                                id="title"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                required
                                placeholder="e.g. Build a Real-time Dashboard with React"
                            />
                        </div>

                        <div className="col-span-2 space-y-2">
                            <Label htmlFor="description">Task Description *</Label>
                            <Textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                required
                                className="min-h-[120px]"
                                placeholder="Clearly define the problem statement and requirements"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Category</Label>
                            <Select
                                value={formData.category}
                                onValueChange={(v) => setFormData(p => ({ ...p, category: v }))}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Full Stack">Full Stack</SelectItem>
                                    <SelectItem value="Frontend">Frontend</SelectItem>
                                    <SelectItem value="Backend">Backend</SelectItem>
                                    <SelectItem value="Mobile App">Mobile App</SelectItem>
                                    <SelectItem value="AI / ML">AI / ML</SelectItem>
                                    <SelectItem value="Design">UI/UX Design</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Difficulty Level</Label>
                            <Select
                                value={formData.difficulty_level}
                                onValueChange={(v) => setFormData(p => ({ ...p, difficulty_level: v }))}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select level" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="beginner">Beginner</SelectItem>
                                    <SelectItem value="intermediate">Intermediate</SelectItem>
                                    <SelectItem value="advanced">Advanced</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="col-span-2 space-y-2">
                            <Label>Required Skills</Label>
                            <div className="flex gap-2">
                                <Input
                                    value={skillInput}
                                    onChange={(e) => setSkillInput(e.target.value)}
                                    placeholder="Add a skill (press Enter)"
                                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                                />
                                <Button type="button" variant="secondary" onClick={addSkill}>Add</Button>
                            </div>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {formData.required_skills.map(skill => (
                                    <Badge key={skill} variant="secondary" className="gap-1 pr-1">
                                        {skill}
                                        <button type="button" onClick={() => removeSkill(skill)}>
                                            <X className="w-3 h-3 hover:text-destructive" />
                                        </button>
                                    </Badge>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="estimated_time">Estimated Time (e.g. 4h, 2 days)</Label>
                            <Input
                                id="estimated_time"
                                name="estimated_time"
                                value={formData.estimated_time}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Submission Type</Label>
                            <Select
                                value={formData.submission_type}
                                onValueChange={(v) => setFormData(p => ({ ...p, submission_type: v }))}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="github">GitHub URL Only</SelectItem>
                                    <SelectItem value="file">File Upload Only</SelectItem>
                                    <SelectItem value="both">Both GitHub & File</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2 text-primary font-semibold col-span-2 pt-2 border-t">Timeline & Rewards</div>

                        <div className="space-y-2">
                            <Label htmlFor="start_date">Start Date</Label>
                            <Input
                                type="datetime-local"
                                id="start_date"
                                name="start_date"
                                value={formData.start_date}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="deadline">Submission Deadline *</Label>
                            <Input
                                type="datetime-local"
                                id="deadline"
                                name="deadline"
                                value={formData.deadline}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Reward Type</Label>
                            <Select
                                value={formData.reward_type}
                                onValueChange={(v) => setFormData(p => ({ ...p, reward_type: v }))}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select reward" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="certificate">E-Certificate</SelectItem>
                                    <SelectItem value="badge">Profile Badge</SelectItem>
                                    <SelectItem value="internship">Internship Opportunity</SelectItem>
                                    <SelectItem value="cash">Cash Prize / Bounty</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="score_weightage">Score Weightage (0-100)</Label>
                            <Input
                                type="number"
                                id="score_weightage"
                                name="score_weightage"
                                value={formData.score_weightage}
                                onChange={handleChange}
                                min="0"
                                max="100"
                            />
                        </div>

                        <div className="space-y-2 col-span-2">
                            <Label>Publishing Status</Label>
                            <Select
                                value={formData.status}
                                onValueChange={(v) => setFormData(p => ({ ...p, status: v }))}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="draft">Save as Draft (Internal)</SelectItem>
                                    <SelectItem value="published">Publish (Live for Students)</SelectItem>
                                    <SelectItem value="closed">Close Submissions</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            {isEdit ? "Update Challenge" : "Create Challenge"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
