import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    FileEdit,
    Image as ImageIcon,
    Layout,
    Search,
    Plus,
    Trash2,
    Save,
    Globe,
    Loader2,
    ExternalLink,
    Eye,
    EyeOff,
    Zap,
    Layers,
    ArrowUpRight,
    Monitor,
    MousePointer2,
    Settings2
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { CMSPageDialog } from "./CMSPageDialog";
import { CMSAssetDialog } from "./CMSAssetDialog";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export function CMSContent() {
    const [activeTab, setActiveTab] = useState("pages");
    const [pages, setPages] = useState([]);
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(true);

    const [isPageDialogOpen, setIsPageDialogOpen] = useState(false);
    const [selectedPage, setSelectedPage] = useState(null);
    const [isAssetDialogOpen, setIsAssetDialogOpen] = useState(false);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [pagesData, assetsData] = await Promise.all([
                api.listCMSPages(),
                api.listCMSAssets()
            ]);
            setPages(pagesData);
            setAssets(assetsData);
        } catch (err) {
            toast.error("Failed to load CMS data: " + err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleDeletePage = async (id) => {
        if (!confirm("Are you sure you want to delete this page?")) return;
        try {
            await api.deleteCMSPage(id);
            setPages(pages.filter(p => p.id !== id));
            toast.success("Page deleted");
        } catch (err) {
            toast.error("Delete failed: " + err.message);
        }
    };

    const handleDeleteAsset = async (id) => {
        if (!confirm("Are you sure you want to delete this asset?")) return;
        try {
            await api.deleteCMSAsset(id);
            setAssets(assets.filter(a => a.id !== id));
            toast.success("Asset deleted");
        } catch (err) {
            toast.error("Delete failed: " + err.message);
        }
    };

    const handleToggleAsset = async (id) => {
        try {
            const result = await api.toggleCMSAsset(id);
            setAssets(assets.map(a => a.id === id ? { ...a, active_flag: result.active_flag } : a));
            toast.success(`Asset ${result.active_flag ? 'activated' : 'deactivated'}`);
        } catch (err) {
            toast.error("Toggle failed: " + err.message);
        }
    };

    const handleOpenEditPage = (page) => {
        setSelectedPage(page);
        setIsPageDialogOpen(true);
    };

    const handleOpenCreatePage = () => {
        setSelectedPage(null);
        setIsPageDialogOpen(true);
    };

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-1000">
            {/* Premium Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 text-[10px] font-black uppercase tracking-[2px] border border-blue-500/20">
                            Surface Control
                        </span>
                        <div className="flex items-center gap-2">
                            <Zap className="w-3.5 h-3.5 text-primary animate-pulse" />
                            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">
                                Global Content Layer Active
                            </span>
                        </div>
                    </div>
                    <h2 className="text-5xl font-black font-display tracking-tight bg-gradient-to-br from-foreground via-foreground/80 to-foreground/40 bg-clip-text text-transparent uppercase">
                        Experience <span className="text-primary">Orchestra</span>
                    </h2>
                    <p className="text-sm font-medium text-muted-foreground max-w-xl leading-relaxed uppercase tracking-widest opacity-80">
                        Synthesize platform aesthetics, manage hierarchical pages, and govern global perception layers.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                    <div className="flex items-center p-6 bg-secondary/30 backdrop-blur-3xl rounded-[2.5rem] border border-border/50 shadow-inner group transition-all hover:bg-secondary/40">
                        <Layers className="w-6 h-6 text-primary mr-4 group-hover:scale-110 transition-transform" />
                        <div className="flex flex-col">
                            <span className="text-[10px] font-black text-foreground uppercase tracking-widest text-right">{pages.length} Pages</span>
                            <span className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-tighter text-right">Operational Nodes</span>
                        </div>
                    </div>
                    <Button
                        className="h-16 px-8 bg-primary hover:bg-primary/90 text-primary-foreground rounded-[2rem] gap-3 shadow-xl shadow-primary/20 group/btn transition-all duration-500 hover:scale-[1.05]"
                        onClick={activeTab === "pages" ? handleOpenCreatePage : () => setIsAssetDialogOpen(true)}
                    >
                        <Plus className="w-5 h-5 group-hover/btn:rotate-90 transition-transform duration-500" />
                        <span className="font-black text-xs uppercase tracking-widest">Generate {activeTab === "pages" ? "Node" : "Asset"}</span>
                    </Button>
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="bg-secondary/30 p-1.5 rounded-[1.5rem] border border-border/40 backdrop-blur-md w-fit mb-10">
                    <TabsTrigger value="pages" className="rounded-2xl data-[state=active]:bg-background data-[state=active]:shadow-xl data-[state=active]:text-primary px-8 py-3.5 flex items-center gap-3 text-xs font-black uppercase tracking-[1.5px] transition-all duration-300">
                        <Layout className="w-4 h-4" /> Nodes
                    </TabsTrigger>
                    <TabsTrigger value="assets" className="rounded-2xl data-[state=active]:bg-background data-[state=active]:shadow-xl data-[state=active]:text-primary px-8 py-3.5 flex items-center gap-3 text-xs font-black uppercase tracking-[1.5px] transition-all duration-300">
                        <ImageIcon className="w-4 h-4" /> Media
                    </TabsTrigger>
                    <TabsTrigger value="seo" className="rounded-2xl data-[state=active]:bg-background data-[state=active]:shadow-xl data-[state=active]:text-primary px-8 py-3.5 flex items-center gap-3 text-xs font-black uppercase tracking-[1.5px] transition-all duration-300">
                        <Globe className="w-4 h-4" /> Signal
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="pages" className="mt-0 focus-visible:ring-0">
                    {loading ? (
                        <div className="py-40 flex flex-col items-center gap-6">
                            <div className="w-16 h-16 rounded-[1.5rem] border-4 border-primary/10 border-t-primary animate-spin" />
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[3px] animate-pulse">Syncing Content Hierarchy...</p>
                        </div>
                    ) : pages.length === 0 ? (
                        <div className="text-center py-40 bg-card/40 backdrop-blur-md border-2 border-dashed border-border/50 rounded-[3rem] group hover:border-primary/20 transition-all">
                            <div className="w-24 h-24 rounded-full bg-secondary/30 flex items-center justify-center mx-auto mb-6">
                                <Monitor className="w-12 h-12 text-muted-foreground opacity-30" />
                            </div>
                            <p className="text-2xl font-black uppercase tracking-tight text-muted-foreground mb-2">Registry Silent</p>
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Initiate global page synthesis to begin.</p>
                        </div>
                    ) : (
                        <div className="grid gap-6">
                            {pages.map((page, index) => (
                                <div key={page.id || `page-${index}`} className="group bg-card/40 backdrop-blur-md rounded-[2.5rem] border border-border/50 p-6 flex flex-col md:flex-row items-center justify-between gap-6 transition-all duration-500 hover:shadow-2xl hover:shadow-primary/5 hover:border-primary/20">
                                    <div className="flex items-center gap-6 flex-1 min-w-0">
                                        <div className="w-16 h-16 rounded-2xl bg-primary/5 flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 border border-primary/10">
                                            <FileEdit className="w-7 h-7 text-primary/60" />
                                        </div>
                                        <div className="space-y-1.5 min-w-0">
                                            <h4 className="font-black text-lg tracking-tight text-foreground uppercase">{page.title}</h4>
                                            <p className="text-[11px] font-black text-primary/60 tracking-widest uppercase flex items-center gap-2">
                                                <MousePointer2 className="w-3.5 h-3.5" />
                                                /{page.slug}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-8 pr-4 w-full md:w-auto justify-between md:justify-end">
                                        <div className="text-right hidden xl:block">
                                            <p className="text-[9px] uppercase text-muted-foreground/40 font-black tracking-widest mb-1.5">Last Reconciliation</p>
                                            <p className="text-[11px] font-black uppercase tracking-[1px] text-foreground">{format(new Date(page.updated_at), 'MMM dd, yyyy')}</p>
                                        </div>
                                        <Badge variant="outline" className="px-5 py-1.5 rounded-xl bg-emerald-500/5 text-emerald-600 border-emerald-500/20 font-black text-[10px] uppercase tracking-widest">
                                            {page.content_html ? 'Deployed' : 'Draft Node'}
                                        </Badge>
                                        <div className="flex gap-3">
                                            <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl hover:bg-primary/10 hover:text-primary transition-all duration-500" onClick={() => handleOpenEditPage(page)}>
                                                <FileEdit className="w-5 h-5" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl hover:bg-destructive/10 hover:text-destructive transition-all duration-500" onClick={() => handleDeletePage(page.id)}>
                                                <Trash2 className="w-5 h-5" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="assets" className="mt-0 focus-visible:ring-0">
                    {loading ? (
                        <div className="py-40 flex flex-col items-center gap-6">
                            <div className="w-16 h-16 rounded-[1.5rem] border-4 border-primary/10 border-t-primary animate-spin" />
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[3px] animate-pulse">Syncing Media Library...</p>
                        </div>
                    ) : assets.length === 0 ? (
                        <div className="text-center py-40 bg-card/40 backdrop-blur-md border-2 border-dashed border-border/50 rounded-[3rem]">
                            <ImageIcon className="w-12 h-12 text-muted-foreground opacity-30 mx-auto mb-4" />
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Media buffer restricted. Upload assets to initialize.</p>
                        </div>
                    ) : (
                        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {assets.map((asset, index) => (
                                <div key={asset.id || `asset-${index}`} className="group bg-card/40 backdrop-blur-md rounded-[2.5rem] border border-border/50 overflow-hidden transition-all duration-500 hover:shadow-3xl hover:border-primary/20">
                                    <div className="h-48 bg-secondary/20 flex items-center justify-center relative overflow-hidden">
                                        {asset.image_url ? (
                                            <img src={asset.image_url} alt={asset.type} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                                        ) : (
                                            <ImageIcon className="w-12 h-12 text-muted-foreground opacity-10" />
                                        )}
                                        <div className="absolute inset-0 bg-background/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-500 flex items-center justify-center gap-4">
                                            <Button variant="secondary" size="icon" className="h-12 w-12 rounded-2xl bg-background shadow-xl hover:scale-110 transition-transform" onClick={() => window.open(asset.image_url, '_blank')}>
                                                <ExternalLink className="w-5 h-5" />
                                            </Button>
                                            <Button
                                                variant="secondary"
                                                size="icon"
                                                className={cn("h-12 w-12 rounded-2xl bg-background shadow-xl hover:scale-110 transition-transform", asset.active_flag ? "text-destructive" : "text-emerald-500")}
                                                onClick={() => handleToggleAsset(asset.id)}
                                            >
                                                {asset.active_flag ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                            </Button>
                                        </div>
                                    </div>
                                    <div className="p-8 space-y-4">
                                        <div className="flex justify-between items-start">
                                            <Badge variant="outline" className="px-3 py-1 rounded-lg bg-primary/5 text-primary border-0 font-black text-[9px] uppercase tracking-widest">
                                                {asset.type.replace('_', ' ')}
                                            </Badge>
                                            <div className={cn("w-2.5 h-2.5 rounded-full", asset.active_flag ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-muted")} />
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-widest truncate">{asset.image_url}</p>
                                            {asset.linked_page && (
                                                <p className="text-[10px] font-black text-primary/60 uppercase tracking-tighter flex items-center gap-1.5">
                                                    <ArrowUpRight className="w-3 h-3" />
                                                    {asset.linked_page}
                                                </p>
                                            )}
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="w-full h-12 rounded-xl text-destructive hover:bg-destructive/10 font-black text-[10px] uppercase tracking-[2px] mt-2 transition-all duration-300"
                                            onClick={() => handleDeleteAsset(asset.id)}
                                        >
                                            <Trash2 className="w-4 h-4 mr-2" /> Delete Asset
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="seo" className="mt-0 focus-visible:ring-0">
                    <Card className="rounded-[3rem] border-border/50 bg-card/40 backdrop-blur-md shadow-3xl overflow-hidden">
                        <CardHeader className="p-10 border-b border-border/10 bg-secondary/10">
                            <div className="flex items-center gap-6">
                                <div className="w-16 h-16 rounded-2xl bg-background flex items-center justify-center border border-border/50 shadow-inner">
                                    <Globe className="w-8 h-8 text-primary" />
                                </div>
                                <div className="space-y-1">
                                    <CardTitle className="text-2xl font-black uppercase tracking-tight text-foreground">Global Signal Engine</CardTitle>
                                    <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Configure meta-layers and search engine indexing hierarchy</CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-10 space-y-10">
                            <div className="grid gap-10 md:grid-cols-2">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black uppercase tracking-[3px] text-muted-foreground ml-1">Ecosystem Primary Title</label>
                                    <Input
                                        defaultValue="Nexzibyte - Neural Recruitment"
                                        className="h-16 px-6 bg-secondary/20 border-border/50 rounded-2xl font-bold tracking-tight text-foreground focus-visible:ring-primary/20"
                                    />
                                </div>
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black uppercase tracking-[3px] text-muted-foreground ml-1">Crawler Visibility</label>
                                    <div className="flex items-center p-4 bg-secondary/10 rounded-2xl border border-border/50">
                                        <Zap className="w-5 h-5 text-amber-500 mr-4" />
                                        <span className="text-xs font-black uppercase tracking-widest">Autonomous Indexing active</span>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <label className="text-[10px] font-black uppercase tracking-[3px] text-muted-foreground ml-1">Metaphysical Description</label>
                                <textarea
                                    className="w-full min-h-[160px] bg-secondary/20 border-border/50 rounded-[2rem] p-8 text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-muted-foreground/30 resize-none"
                                    defaultValue="Find your next career move with Nexzibyte. Our platform uses advanced AI to match candidates with the perfect job opportunities."
                                />
                            </div>
                            <div className="flex items-center justify-between p-6 rounded-[2rem] bg-primary/5 border border-primary/20">
                                <div className="flex items-center gap-4">
                                    <Settings2 className="w-6 h-6 text-primary" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-primary">Global Configuration Synchronization</span>
                                </div>
                                <div className="flex gap-4">
                                    <Button variant="ghost" className="font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-background/40">Reset Protocol</Button>
                                    <Button
                                        className="px-8 bg-primary hover:bg-primary/90 text-primary-foreground font-black text-xs uppercase tracking-widest rounded-xl h-12 shadow-lg shadow-primary/20"
                                        onClick={() => toast.success("Ledger updated successfully")}
                                    >
                                        Apply Changes
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            <CMSPageDialog
                open={isPageDialogOpen}
                onOpenChange={setIsPageDialogOpen}
                page={selectedPage}
                onSuccess={fetchData}
            />

            <CMSAssetDialog
                open={isAssetDialogOpen}
                onOpenChange={setIsAssetDialogOpen}
                onSuccess={fetchData}
            />
        </div>
    );
}
