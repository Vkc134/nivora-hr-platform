import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Github, Globe, Plus, Trash2, ExternalLink, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";

export function PortfolioBuilder() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [newProject, setNewProject] = useState({
        title: "",
        description: "",
        tech_stack: "",
        github_url: "",
        live_demo_url: ""
    });

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            setLoading(true);
            const data = await api.listMyProjects();
            setProjects(data);
        } catch (err) {
            toast.error("Failed to load projects");
        } finally {
            setLoading(false);
        }
    };

    const handleAddProject = async () => {
        if (!newProject.title || !newProject.description) {
            toast.error("Title and description are required");
            return;
        }
        try {
            const projectData = {
                ...newProject,
                tech_stack: newProject.tech_stack.split(",").map(s => s.trim()).filter(s => s),
            };
            await api.createProject(projectData);
            setIsAdding(false);
            setNewProject({ title: "", description: "", tech_stack: "", github_url: "", live_demo_url: "" });
            toast.success("Project added to portfolio");
            fetchProjects();
        } catch (err) {
            toast.error("Failed to add project");
        }
    };

    const handleDelete = async (id) => {
        try {
            await api.deleteProject(id);
            toast.success("Project removed");
            fetchProjects();
        } catch (err) {
            toast.error("Failed to delete project");
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                <div>
                    <h2 className="text-2xl font-black font-display tracking-tight text-foreground flex items-center gap-2">
                        <ImageIcon className="w-6 h-6 text-primary" />
                        Professional Portfolio
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1 font-medium">Showcase your technical excellence and project impact to potential recruiters.</p>
                </div>
                <Button onClick={() => setIsAdding(true)} className="gap-2 h-11 px-6 rounded-xl font-bold shadow-lg shadow-primary/10 hover:shadow-primary/20 transition-all">
                    <Plus className="w-4 h-4" /> Add Project
                </Button>
            </div>

            {isAdding && (
                <Card className="border-primary/50 bg-primary/5">
                    <CardHeader>
                        <CardTitle>Add New Project</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Project Title</label>
                                <Input
                                    placeholder="e.g. AI Career Coach"
                                    value={newProject.title}
                                    onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Tech Stack (comma separated)</label>
                                <Input
                                    placeholder="e.g. React, Python, FastAPI"
                                    value={newProject.tech_stack}
                                    onChange={(e) => setNewProject({ ...newProject, tech_stack: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Description</label>
                            <Textarea
                                placeholder="Describe what you built and the challenges you solved..."
                                value={newProject.description}
                                onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                            />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">GitHub URL</label>
                                <Input
                                    placeholder="https://github.com/..."
                                    value={newProject.github_url}
                                    onChange={(e) => setNewProject({ ...newProject, github_url: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Live Demo URL</label>
                                <Input
                                    placeholder="https://..."
                                    value={newProject.live_demo_url}
                                    onChange={(e) => setNewProject({ ...newProject, live_demo_url: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 pt-2">
                            <Button variant="ghost" onClick={() => setIsAdding(false)}>Cancel</Button>
                            <Button onClick={handleAddProject}>Save Project</Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            <div className="grid gap-6 md:grid-cols-2">
                {projects.length > 0 ? (
                    projects.map((project, idx) => (
                        <Card
                            key={project.id}
                            className="group border-border/50 hover:border-primary/40 transition-all duration-300 hover:shadow-xl hover:shadow-primary/5 rounded-2xl overflow-hidden animate-fade-in-up"
                            style={{ animationDelay: `${idx * 100}ms` }}
                        >
                            <CardHeader className="flex flex-row items-start justify-between space-y-0 p-6 pb-4">
                                <div className="space-y-3">
                                    <CardTitle className="text-xl font-black group-hover:text-primary transition-colors">{project.title}</CardTitle>
                                    <div className="flex flex-wrap gap-1.5">
                                        {project.tech_stack.map(tech => (
                                            <Badge key={tech} variant="secondary" className="text-[10px] px-2 py-0.5 font-bold uppercase tracking-wider bg-secondary/50 border-0">
                                                {tech}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-all rounded-full h-8 w-8"
                                    onClick={() => handleDelete(project.id)}
                                >
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </CardHeader>
                            <CardContent className="px-6 pb-6">
                                <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 mb-6 font-medium">
                                    {project.description}
                                </p>
                                <div className="flex items-center gap-6 pt-4 border-t border-border/50">
                                    {project.github_url && (
                                        <a
                                            href={project.github_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-primary hover:text-primary/80 transition-colors"
                                        >
                                            <Github className="w-4 h-4" /> Source
                                        </a>
                                    )}
                                    {project.live_demo_url && (
                                        <a
                                            href={project.live_demo_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-primary hover:text-primary/80 transition-colors"
                                        >
                                            <ExternalLink className="w-4 h-4" /> Preview
                                        </a>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))
                ) : !loading && (
                    <div className="col-span-full py-20 bg-secondary/20 border-2 border-dashed border-border/50 rounded-[2.5rem] flex flex-col items-center justify-center text-center px-6 group transition-all hover:bg-secondary/30">
                        <div className="w-20 h-20 rounded-full bg-background flex items-center justify-center mb-6 shadow-inner group-hover:scale-110 transition-transform">
                            <Plus className="w-10 h-10 text-muted-foreground opacity-30" />
                        </div>
                        <h4 className="text-xl font-black uppercase tracking-tight text-foreground mb-2">Portfolio Empty</h4>
                        <p className="text-sm text-muted-foreground max-w-sm mb-8 font-medium">Add your first project to showcase your real skills to recruiters.</p>
                        <Button onClick={() => setIsAdding(true)} className="gap-2 h-12 px-8 rounded-xl font-black text-xs uppercase tracking-widest bg-primary shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95">
                            <Plus className="w-4 h-4" /> Add Project
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
