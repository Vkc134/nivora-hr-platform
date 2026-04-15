import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2 } from "lucide-react";

const TemplateCard = ({ template, isSelected, onSelect }) => {
    return (
        <Card
            className={`cursor-pointer transition-all duration-200 border-2 group ${
                isSelected
                    ? "border-primary ring-2 ring-primary/20 bg-primary/5"
                    : "border-border hover:border-primary/40 hover:shadow-md"
            }`}
            onClick={onSelect}
        >
            <CardContent className="p-5 h-full flex flex-col gap-3">
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-base leading-snug">{template.name}</h4>
                    {isSelected && (
                        <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    )}
                </div>

                {/* Description */}
                <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                    {template.description}
                </p>

                {/* Tags */}
                {template.tags && (
                    <div className="flex flex-wrap gap-1.5">
                        {template.tags.map((tag) => (
                            <Badge
                                key={tag}
                                variant="secondary"
                                className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                            >
                                {tag}
                            </Badge>
                        ))}
                    </div>
                )}

                {/* Best For */}
                {template.bestFor && (
                    <p className="text-[11px] text-muted-foreground/70 font-medium border-t border-border/50 pt-2">
                        Best for: {template.bestFor}
                    </p>
                )}

                {/* Select indicator */}
                <div className={`w-full text-center text-xs font-black uppercase tracking-widest py-1.5 rounded-lg transition-colors ${
                    isSelected
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary/50 text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                }`}>
                    {isSelected ? "✓ Selected" : "Select Template"}
                </div>
            </CardContent>
        </Card>
    );
};

export default TemplateCard;
