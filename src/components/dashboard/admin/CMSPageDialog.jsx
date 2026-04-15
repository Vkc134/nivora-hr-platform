import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export function CMSPageDialog({ open, onOpenChange, page, onSuccess }) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: "",
        slug: "",
        content_html: "",
        seo_title: "",
        seo_description: ""
    });

    useEffect(() => {
        if (page) {
            setFormData({
                title: page.title || "",
                slug: page.slug || "",
                content_html: page.content_html || "",
                seo_title: page.seo_title || "",
                seo_description: page.seo_description || ""
            });
        } else {
            setFormData({
                title: "",
                slug: "",
                content_html: "",
                seo_title: "",
                seo_description: ""
            });
        }
    }, [page, open]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (page) {
                await api.updateCMSPage(page.id, formData);
                toast.success("Page updated successfully");
            } else {
                await api.createCMSPage(formData);
                toast.success("Page created successfully");
            }
            onSuccess();
            onOpenChange(false);
        } catch (err) {
            toast.error(err.message || "Failed to save page");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{page ? "Edit CMS Page" : "Create New CMS Page"}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">Page Title</Label>
                            <Input
                                id="title"
                                placeholder="e.g. Terms of Service"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="slug">Slug (URL path)</Label>
                            <Input
                                id="slug"
                                placeholder="e.g. terms-of-service"
                                value={formData.slug}
                                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                disabled={!!page}
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="content">Content (HTML allowed)</Label>
                        <Textarea
                            id="content"
                            placeholder="<h1>Page Content</h1>..."
                            className="min-h-[200px] font-mono text-xs"
                            value={formData.content_html}
                            onChange={(e) => setFormData({ ...formData, content_html: e.target.value })}
                        />
                    </div>

                    <div className="space-y-4 pt-4 border-t">
                        <h4 className="text-sm font-semibold">SEO Settings</h4>
                        <div className="space-y-2">
                            <Label htmlFor="seo_title">SEO Title</Label>
                            <Input
                                id="seo_title"
                                placeholder="Title for search engines"
                                value={formData.seo_title}
                                onChange={(e) => setFormData({ ...formData, seo_title: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="seo_description">SEO Description</Label>
                            <Textarea
                                id="seo_description"
                                placeholder="Short summary for search results"
                                value={formData.seo_description}
                                onChange={(e) => setFormData({ ...formData, seo_description: e.target.value })}
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            {page ? "Update Page" : "Create Page"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
