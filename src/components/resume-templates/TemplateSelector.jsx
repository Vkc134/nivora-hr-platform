import React from "react";
import TemplateCard from "./TemplateCard";

const templates = [
    {
        id: "ats_template",
        name: "ATS Classic",
        description: "Plain text, single column. Passes all applicant tracking systems.",
        tags: ["ATS-Friendly", "Entry Level"],
        bestFor: "Job portals & online applications"
    },
    {
        id: "modern_template",
        name: "Modern",
        description: "Strong headings with clean section separation. Polished and professional.",
        tags: ["Professional", "All Levels"],
        bestFor: "Corporate & business roles"
    },
    {
        id: "minimal_template",
        name: "Minimal",
        description: "Ultra-clean layout. Lets your experience speak without distraction.",
        tags: ["Clean", "Simple"],
        bestFor: "Startups & design roles"
    },
    {
        id: "executive_template",
        name: "Executive",
        description: "Centered bold name, formal horizontal separators. Projects seniority.",
        tags: ["Senior", "Leadership"],
        bestFor: "Manager, Director & C-level roles"
    },
    {
        id: "creative_template",
        name: "Creative",
        description: "Italic name, styled section markers. Stands out without being over the top.",
        tags: ["Creative", "Distinctive"],
        bestFor: "Marketing, design & media roles"
    },
    {
        id: "tech_template",
        name: "Tech / Engineering",
        description: "Skills listed first — exactly how tech recruiters screen candidates.",
        tags: ["Skills-First", "Developer"],
        bestFor: "Software, data & engineering roles"
    },
    {
        id: "harvard_template",
        name: "Harvard Classic",
        description: "Traditional academic format. Experience-first, formal and time-tested.",
        tags: ["Academic", "Consulting"],
        bestFor: "Finance, consulting & academia"
    },
    {
        id: "compact_template",
        name: "Compact One-Page",
        description: "Tight margins, condensed layout. Fits maximum experience on one page.",
        tags: ["One-Page", "Experienced"],
        bestFor: "Senior professionals with dense experience"
    },
];

const TemplateSelector = ({ selected, onSelect }) => {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold">Choose Resume Template</h3>
                <span className="text-xs text-muted-foreground font-medium bg-secondary/50 px-3 py-1 rounded-full">
                    {templates.length} templates available
                </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {templates.map((tpl) => (
                    <TemplateCard
                        key={tpl.id}
                        template={tpl}
                        isSelected={selected === tpl.id}
                        onSelect={() => onSelect(tpl.id)}
                    />
                ))}
            </div>
        </div>
    );
};

export default TemplateSelector;
