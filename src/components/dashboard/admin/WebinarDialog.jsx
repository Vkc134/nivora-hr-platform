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
import { Switch } from "@/components/ui/switch";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export function WebinarDialog({ open, onOpenChange, webinar, onSuccess }) {
    const isEdit = !!webinar;
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: "",
        short_description: "",
        full_description: "",
        category: "AI",
        speaker_name: "",
        speaker_designation: "",
        speaker_company: "",
        event_type: "live",
        start_datetime: "",
        end_datetime: "",
        timezone: "IST",
        registration_deadline: "",
        max_capacity: 100,
        price: 0,
        meeting_link: "",
        certificate_enabled: false,
        status: "draft",
        banner_image_url: "",
        thumbnail_url: "",
        video_url: ""
    });

    useEffect(() => {
        if (webinar) {
            setFormData({
                ...webinar,
                start_datetime: webinar.start_datetime ? new Date(webinar.start_datetime).toISOString().slice(0, 16) : "",
                end_datetime: webinar.end_datetime ? new Date(webinar.end_datetime).toISOString().slice(0, 16) : "",
                registration_deadline: webinar.registration_deadline ? new Date(webinar.registration_deadline).toISOString().slice(0, 16) : "",
            });
        } else {
            setFormData({
                title: "",
                short_description: "",
                full_description: "",
                category: "AI",
                speaker_name: "",
                speaker_designation: "",
                speaker_company: "",
                event_type: "live",
                start_datetime: "",
                end_datetime: "",
                timezone: "IST",
                registration_deadline: "",
                max_capacity: 100,
                price: 0,
                meeting_link: "",
                certificate_enabled: false,
                status: "draft",
                banner_image_url: "",
                thumbnail_url: "",
                video_url: ""
            });
        }
    }, [webinar, open]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);

            // Clean data: convert empty strings to null for optional fields
            const cleanedData = { ...formData };
            if (!cleanedData.registration_deadline) cleanedData.registration_deadline = null;
            if (!cleanedData.banner_image_url) cleanedData.banner_image_url = null;
            if (!cleanedData.thumbnail_url) cleanedData.thumbnail_url = null;
            if (!cleanedData.video_url) cleanedData.video_url = null;
            if (!cleanedData.meeting_link) cleanedData.meeting_link = null;
            if (cleanedData.max_capacity === "" || cleanedData.max_capacity === 0) cleanedData.max_capacity = null;

            if (isEdit) {
                await api.adminUpdateWebinar(webinar.id, cleanedData);
                toast.success("Webinar updated successfully");
            } else {
                await api.adminCreateWebinar(cleanedData);
                toast.success("Webinar created successfully");
            }
            onSuccess();
            onOpenChange(false);
        } catch (err) {
            toast.error(err.message || "Failed to save webinar");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : type === "number" ? parseFloat(value) : value
        }));
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{isEdit ? "Edit TechTalk" : "Create New TechTalk"}</DialogTitle>
                    <DialogDescription>
                        Fill in the details for the TechTalk session.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 pt-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2 space-y-2">
                            <Label htmlFor="title">Tecktal Title *</Label>
                            <Input
                                id="title"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                required
                                placeholder="e.g. Masterclass: Future of Generative AI"
                            />
                        </div>

                        <div className="col-span-2 space-y-2">
                            <Label htmlFor="short_description">Short Description *</Label>
                            <Input
                                id="short_description"
                                name="short_description"
                                value={formData.short_description}
                                onChange={handleChange}
                                required
                                placeholder="A brief summary for the listing page"
                            />
                        </div>

                        <div className="col-span-2 space-y-2">
                            <Label htmlFor="full_description">Full Description *</Label>
                            <Textarea
                                id="full_description"
                                name="full_description"
                                value={formData.full_description}
                                onChange={handleChange}
                                required
                                className="min-h-[100px]"
                                placeholder="Detailed agenda and info about the Tecktal"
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
                                    <SelectItem value="AI">Artificial Intelligence</SelectItem>
                                    <SelectItem value="Web Dev">Web Development</SelectItem>
                                    <SelectItem value="Data Science">Data Science</SelectItem>
                                    <SelectItem value="Interview Prep">Interview Preparation</SelectItem>
                                    <SelectItem value="Soft Skills">Soft Skills</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Event Type</Label>
                            <Select
                                value={formData.event_type}
                                onValueChange={(v) => setFormData(p => ({ ...p, event_type: v }))}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="live">Live Stream</SelectItem>
                                    <SelectItem value="recorded">Pre-recorded Session</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2 text-primary font-semibold col-span-2 pt-2 border-t">Speaker Information</div>

                        <div className="space-y-2">
                            <Label htmlFor="speaker_name">Speaker Name *</Label>
                            <Input
                                id="speaker_name"
                                name="speaker_name"
                                value={formData.speaker_name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="speaker_designation">Designation</Label>
                            <Input
                                id="speaker_designation"
                                name="speaker_designation"
                                value={formData.speaker_designation}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="col-span-2 space-y-2">
                            <Label htmlFor="speaker_company">Company / Organization</Label>
                            <Input
                                id="speaker_company"
                                name="speaker_company"
                                value={formData.speaker_company}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="space-y-2 text-primary font-semibold col-span-2 pt-2 border-t">Schedule & Access</div>

                        <div className="space-y-2">
                            <Label htmlFor="start_datetime">Start Date & Time *</Label>
                            <Input
                                type="datetime-local"
                                id="start_datetime"
                                name="start_datetime"
                                value={formData.start_datetime}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="end_datetime">End Date & Time *</Label>
                            <Input
                                type="datetime-local"
                                id="end_datetime"
                                name="end_datetime"
                                value={formData.end_datetime}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="registration_deadline">Registration Deadline</Label>
                            <Input
                                type="datetime-local"
                                id="registration_deadline"
                                name="registration_deadline"
                                value={formData.registration_deadline}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="max_capacity">Max Capacity</Label>
                            <Input
                                type="number"
                                id="max_capacity"
                                name="max_capacity"
                                value={formData.max_capacity}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="price">Price (USD) - 0 for Free</Label>
                            <Input
                                type="number"
                                id="price"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="meeting_link">Meeting Link (Zoom/Meet)</Label>
                            <Input
                                id="meeting_link"
                                name="meeting_link"
                                value={formData.meeting_link}
                                onChange={handleChange}
                                placeholder="https://zoom.us/j/..."
                            />
                        </div>

                        <div className="space-y-2 col-span-2">
                            <Label htmlFor="banner_image_url">Poster/Banner Image URL</Label>
                            <Input
                                id="banner_image_url"
                                name="banner_image_url"
                                value={formData.banner_image_url}
                                onChange={handleChange}
                                placeholder="https://image-url.com/poster.jpg"
                            />
                        </div>

                        <div className="space-y-2 col-span-2">
                            <Label htmlFor="video_url">Video URL (Watch Link / YouTube)</Label>
                            <Input
                                id="video_url"
                                name="video_url"
                                value={formData.video_url}
                                onChange={handleChange}
                                placeholder="https://youtube.com/watch?v=..."
                            />
                        </div>

                        <div className="space-y-2 col-span-2">
                            <Label htmlFor="thumbnail_url">Video Thumbnail URL (Optional)</Label>
                            <Input
                                id="thumbnail_url"
                                name="thumbnail_url"
                                value={formData.thumbnail_url}
                                onChange={handleChange}
                                placeholder="https://image-url.com/thumb.jpg"
                            />
                        </div>

                        <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/30 col-span-2">
                            <div className="space-y-0.5">
                                <Label>Issue Certificate</Label>
                                <p className="text-xs text-muted-foreground">Automatically issue certificate to attendees</p>
                            </div>
                            <Switch
                                checked={formData.certificate_enabled}
                                onCheckedChange={(c) => setFormData(p => ({ ...p, certificate_enabled: c }))}
                            />
                        </div>

                        <div className="space-y-2 col-span-2">
                            <Label>Status</Label>
                            <Select
                                value={formData.status}
                                onValueChange={(v) => setFormData(p => ({ ...p, status: v }))}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="draft">Draft - Only visible to admins</SelectItem>
                                    <SelectItem value="published">Published - Visible to all users</SelectItem>
                                    <SelectItem value="completed">Completed - Session ended</SelectItem>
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
                            {isEdit ? "Update Tecktal" : "Create Tecktal"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
