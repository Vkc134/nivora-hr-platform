import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Loader2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

const PublicCMSPage = () => {
    const { slug } = useParams();
    const [page, setPage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchPage = async () => {
            try {
                setLoading(true);
                // The endpoint is /api/admin/cms/pages/{slug}
                // But we probably want a public one eventually.
                // For now use the one we have since we're in dev.
                const data = await api.get(`/api/admin/cms/pages/${slug}`);
                setPage(data);

                // Update doc title/meta
                if (data.seo_title) document.title = data.seo_title;
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (slug) fetchPage();
    }, [slug]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <Loader2 className="w-10 h-10 animate-spin text-primary opacity-50" />
            </div>
        );
    }

    if (error || !page) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 text-center">
                <h1 className="text-4xl font-bold mb-4">Page Not Found</h1>
                <p className="text-muted-foreground mb-8">The page you're looking for doesn't exist or hasn't been published yet.</p>
                <Button asChild>
                    <Link to="/"><ArrowLeft className="w-4 h-4 mr-2" /> Back to Home</Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            {/* Simple Top Nav */}
            <nav className="border-b bg-card/50 backdrop-blur-md sticky top-0 z-50">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <Link to="/" className="text-xl font-bold text-primary">Nexzibyte</Link>
                    <Button variant="ghost" asChild>
                        <Link to="/login">Login</Link>
                    </Button>
                </div>
            </nav>

            <main className="container mx-auto px-4 py-16 max-w-4xl">
                <header className="mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight">{page.title}</h1>
                    {page.seo_description && (
                        <p className="text-xl text-muted-foreground leading-relaxed">{page.seo_description}</p>
                    )}
                </header>

                <article
                    className="prose prose-lg dark:prose-invert max-w-none 
                               prose-headings:font-bold prose-a:text-primary prose-img:rounded-xl"
                    dangerouslySetInnerHTML={{ __html: page.content_html }}
                />

                <footer className="mt-20 pt-8 border-t text-sm text-muted-foreground">
                    Last updated on {new Date(page.updated_at).toLocaleDateString()}
                </footer>
            </main>
        </div>
    );
};

export default PublicCMSPage;
