import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2 } from "lucide-react";

/* Mini visual thumbnail previews for each template style */
const templatePreviews = {
    ats_template: {
        accent: "#3b82f6",
        layout: "single",
        icon: "📄",
    },
    modern_template: {
        accent: "#3b82f6",
        layout: "sidebar-left",
        sidebarColor: "#0f172a",
        icon: "🎯",
    },
    minimal_template: {
        accent: "#94a3b8",
        layout: "single",
        icon: "✨",
    },
    executive_template: {
        accent: "#1e3a5f",
        layout: "single",
        icon: "👔",
    },
    creative_template: {
        accent: "#8b5cf6",
        layout: "sidebar-right",
        sidebarColor: "#7c3aed",
        icon: "🎨",
    },
    tech_template: {
        accent: "#10b981",
        layout: "header-band",
        headerColor: "#0f172a",
        icon: "💻",
    },
    harvard_template: {
        accent: "#0f172a",
        layout: "single",
        icon: "🎓",
    },
    compact_template: {
        accent: "#0ea5e9",
        layout: "header-band",
        headerColor: "#0ea5e9",
        icon: "📐",
    },
};

const MiniPreview = ({ config }) => {
    const { accent, layout, sidebarColor, headerColor } = config;
    const lineColor = "#e2e8f0";
    const darkLine = "#cbd5e1";

    return (
        <div style={{
            width: "100%",
            height: 80,
            borderRadius: 6,
            overflow: "hidden",
            display: "flex",
            flexDirection: layout === "header-band" ? "column" : "row",
            background: "#fff",
            border: "1px solid #e2e8f0",
        }}>
            {layout === "sidebar-left" && (
                <div style={{ width: "30%", background: sidebarColor, padding: 6, display: "flex", flexDirection: "column", gap: 3 }}>
                    <div style={{ width: 14, height: 14, borderRadius: "50%", background: accent, margin: "0 auto" }} />
                    <div style={{ height: 2, background: "rgba(255,255,255,0.15)", borderRadius: 1 }} />
                    <div style={{ height: 2, background: "rgba(255,255,255,0.15)", borderRadius: 1, width: "80%" }} />
                    <div style={{ height: 2, background: "rgba(255,255,255,0.1)", borderRadius: 1, width: "60%" }} />
                    <div style={{ flex: 1 }} />
                    <div style={{ height: 3, background: accent, borderRadius: 1, opacity: 0.4 }} />
                    <div style={{ height: 3, background: accent, borderRadius: 1, opacity: 0.3, width: "70%" }} />
                </div>
            )}
            {layout === "header-band" && (
                <div style={{ height: 22, background: headerColor, padding: "4px 8px", display: "flex", alignItems: "center", gap: 4 }}>
                    <div style={{ height: 3, background: "rgba(255,255,255,0.5)", borderRadius: 1, width: 24 }} />
                    <div style={{ height: 2, background: "rgba(255,255,255,0.3)", borderRadius: 1, width: 16 }} />
                    <div style={{ flex: 1 }} />
                    <div style={{ height: 2, background: "rgba(255,255,255,0.2)", borderRadius: 1, width: 12 }} />
                </div>
            )}
            <div style={{ flex: 1, padding: 6, display: "flex", flexDirection: "column", gap: 3 }}>
                {layout === "single" && (
                    <>
                        <div style={{ height: 4, background: "#334155", borderRadius: 1, width: "50%", margin: layout === "single" ? "0 auto" : undefined }} />
                        <div style={{ height: 2, background: accent, borderRadius: 1, width: "30%", margin: "0 auto" }} />
                        <div style={{ height: 1, background: accent, marginTop: 2, marginBottom: 2, opacity: 0.4 }} />
                    </>
                )}
                {(layout === "sidebar-left" || layout === "header-band") && (
                    <>
                        <div style={{ height: 4, background: "#334155", borderRadius: 1, width: "60%" }} />
                        <div style={{ height: 2, background: accent, borderRadius: 1, width: "35%" }} />
                    </>
                )}
                <div style={{ height: 2, background: lineColor, borderRadius: 1, width: "100%" }} />
                <div style={{ height: 2, background: lineColor, borderRadius: 1, width: "90%" }} />
                <div style={{ height: 2, background: lineColor, borderRadius: 1, width: "75%" }} />
                <div style={{ height: 2, background: lineColor, borderRadius: 1, width: "85%" }} />
                <div style={{ flex: 1 }} />
                <div style={{ height: 2, background: darkLine, borderRadius: 1, width: "45%" }} />
            </div>
            {layout === "sidebar-right" && (
                <div style={{ width: "28%", background: `linear-gradient(180deg, ${sidebarColor}, ${accent})`, padding: 6, display: "flex", flexDirection: "column", gap: 3 }}>
                    <div style={{ width: 14, height: 14, borderRadius: "50%", background: "rgba(255,255,255,0.2)", margin: "0 auto" }} />
                    <div style={{ height: 2, background: "rgba(255,255,255,0.15)", borderRadius: 1 }} />
                    <div style={{ height: 2, background: "rgba(255,255,255,0.15)", borderRadius: 1, width: "70%" }} />
                    <div style={{ flex: 1 }} />
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                        <div style={{ width: 12, height: 5, background: "rgba(255,255,255,0.12)", borderRadius: 2 }} />
                        <div style={{ width: 16, height: 5, background: "rgba(255,255,255,0.12)", borderRadius: 2 }} />
                        <div style={{ width: 10, height: 5, background: "rgba(255,255,255,0.12)", borderRadius: 2 }} />
                    </div>
                </div>
            )}
        </div>
    );
};

const TemplateCard = ({ template, isSelected, onSelect }) => {
    const preview = templatePreviews[template.id] || templatePreviews.ats_template;

    return (
        <Card
            className={`cursor-pointer transition-all duration-200 border-2 group overflow-hidden ${
                isSelected
                    ? "border-primary ring-2 ring-primary/20 bg-primary/5"
                    : "border-border hover:border-primary/40 hover:shadow-md"
            }`}
            onClick={onSelect}
        >
            <CardContent className="p-0 h-full flex flex-col">
                {/* Mini thumbnail preview */}
                <div className="px-4 pt-4 pb-2">
                    <MiniPreview config={preview} />
                </div>

                <div className="p-4 pt-2 flex flex-col gap-2.5 flex-1">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <span className="text-base">{preview.icon}</span>
                            <h4 className="font-bold text-sm leading-snug">{template.name}</h4>
                        </div>
                        {isSelected && (
                            <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                        )}
                    </div>

                    {/* Description */}
                    <p className="text-xs text-muted-foreground leading-relaxed flex-1">
                        {template.description}
                    </p>

                    {/* Tags */}
                    {template.tags && (
                        <div className="flex flex-wrap gap-1.5">
                            {template.tags.map((tag) => (
                                <Badge
                                    key={tag}
                                    variant="secondary"
                                    className="text-[9px] font-bold px-2 py-0 rounded-full"
                                >
                                    {tag}
                                </Badge>
                            ))}
                        </div>
                    )}

                    {/* Best For */}
                    {template.bestFor && (
                        <p className="text-[10px] text-muted-foreground/70 font-medium border-t border-border/50 pt-2">
                            Best for: {template.bestFor}
                        </p>
                    )}

                    {/* Select indicator */}
                    <div className={`w-full text-center text-[10px] font-black uppercase tracking-widest py-1.5 rounded-lg transition-colors ${
                        isSelected
                            ? "bg-primary text-primary-foreground"
                            : "bg-secondary/50 text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                    }`}>
                        {isSelected ? "✓ Selected" : "Select"}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default TemplateCard;
