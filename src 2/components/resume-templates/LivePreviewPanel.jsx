import React from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2 } from "lucide-react";

/**
 * LivePreviewPanel renders an HTML approximation of the Word document templates.
 * 
 * @param {Object} props
 * @param {Object} props.contextData - The parsed resume data from the backend
 * @param {string} props.templateId - ID of the selected template
 * @param {boolean} props.isLoading - Whether data is currently loading
 */
const LivePreviewPanel = ({ contextData, templateId, isLoading }) => {
    if (isLoading) {
        return (
            <div className="w-full h-[600px] flex flex-col items-center justify-center bg-muted/20 border-2 border-dashed border-border rounded-xl">
                <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
                <p className="text-muted-foreground font-medium">Generating Live Preview...</p>
            </div>
        );
    }

    if (!contextData) {
        return (
            <div className="w-full h-[600px] flex flex-col items-center justify-center bg-muted/20 border-2 border-dashed border-border rounded-xl p-6 text-center">
                <p className="text-muted-foreground font-medium">No preview data available.</p>
            </div>
        );
    }

    // Default template is ATS
    const activeTemplate = templateId || "ats_template";

    // Helper to render newlines as breaks
    const renderText = (text) => {
        if (!text) return null;
        return text.split("\n").map((line, i) => (
            <React.Fragment key={i}>
                {line}
                <br />
            </React.Fragment>
        ));
    };

    // ── Template Renders ───────────────────────────────────────────────────

    const renderAtsTemplate = () => (
        <div className="font-sans text-xs text-gray-900 leading-snug space-y-3">
            <div className="text-center font-bold text-lg">{contextData.name}</div>
            <div className="text-center">{contextData.title}</div>
            <div className="text-center">{contextData.phone} | {contextData.email} | {contextData.linkedin} | {contextData.location}</div>
            
            <div className="mt-4">
                <div className="font-bold uppercase mb-1">Summary</div>
                <div>{renderText(contextData.summary)}</div>
            </div>
            <div className="mt-4">
                <div className="font-bold uppercase mb-1">Skills</div>
                <div>{renderText(contextData.skills)}</div>
            </div>
            <div className="mt-4">
                <div className="font-bold uppercase mb-1">Experience</div>
                <div>{renderText(contextData.experience)}</div>
            </div>
            <div className="mt-4">
                <div className="font-bold uppercase mb-1">Education</div>
                <div>{renderText(contextData.education)}</div>
            </div>
            <div className="mt-4">
                <div className="font-bold uppercase mb-1">Certifications</div>
                <div>{renderText(contextData.certifications)}</div>
            </div>
        </div>
    );

    const renderModernTemplate = () => (
        <div className="font-sans text-xs text-gray-900 leading-relaxed space-y-4">
            <div className="border-b-2 border-gray-800 pb-3 mb-4">
                <h1 className="text-2xl font-black uppercase tracking-tight text-gray-900 m-0">{contextData.name}</h1>
                <div className="text-sm font-medium text-gray-600 mt-1">{contextData.title}</div>
                <div className="text-[10px] text-gray-500 mt-2">{contextData.phone} | {contextData.email} | {contextData.linkedin} | {contextData.location}</div>
            </div>
            
            <div className="grid grid-cols-1 gap-4">
                <div>
                    <h2 className="text-sm font-bold uppercase tracking-widest text-gray-800 border-b border-gray-300 pb-1 mb-2">Summary</h2>
                    <div className="text-gray-700">{renderText(contextData.summary)}</div>
                </div>
                <div>
                    <h2 className="text-sm font-bold uppercase tracking-widest text-gray-800 border-b border-gray-300 pb-1 mb-2">Skills</h2>
                    <div className="text-gray-700">{renderText(contextData.skills)}</div>
                </div>
                <div>
                    <h2 className="text-sm font-bold uppercase tracking-widest text-gray-800 border-b border-gray-300 pb-1 mb-2">Experience</h2>
                    <div className="text-gray-700">{renderText(contextData.experience)}</div>
                </div>
                <div>
                    <h2 className="text-sm font-bold uppercase tracking-widest text-gray-800 border-b border-gray-300 pb-1 mb-2">Education</h2>
                    <div className="text-gray-700">{renderText(contextData.education)}</div>
                </div>
                {contextData.certifications && (
                    <div>
                        <h2 className="text-sm font-bold uppercase tracking-widest text-gray-800 border-b border-gray-300 pb-1 mb-2">Certifications</h2>
                        <div className="text-gray-700">{renderText(contextData.certifications)}</div>
                    </div>
                )}
            </div>
        </div>
    );

    const renderExecutiveTemplate = () => (
        <div className="font-serif text-xs text-gray-900 leading-relaxed space-y-4">
            <div className="text-center space-y-1">
                <div className="text-2xl font-bold">{contextData.name}</div>
                <div className="text-sm">{contextData.title}</div>
                <div className="text-[10px]">{contextData.phone}  |  {contextData.email}  |  {contextData.linkedin}  |  {contextData.location}</div>
            </div>
            
            <div className="w-full h-px bg-black my-4"></div>
            
            <div className="space-y-4">
                <div>
                    <div className="font-bold text-sm mb-1 uppercase text-center">Professional Summary</div>
                    <div className="text-justify">{renderText(contextData.summary)}</div>
                </div>
                <div className="w-full h-px bg-black my-2 opacity-30"></div>
                <div>
                    <div className="font-bold text-sm mb-1 uppercase text-center">Core Competencies & Skills</div>
                    <div>{renderText(contextData.skills)}</div>
                </div>
                <div className="w-full h-px bg-black my-2 opacity-30"></div>
                <div>
                    <div className="font-bold text-sm mb-1 uppercase text-center">Professional Experience</div>
                    <div>{renderText(contextData.experience)}</div>
                </div>
                <div className="w-full h-px bg-black my-2 opacity-30"></div>
                <div>
                    <div className="font-bold text-sm mb-1 uppercase text-center">Education</div>
                    <div>{renderText(contextData.education)}</div>
                </div>
                {contextData.certifications && (
                    <>
                        <div className="w-full h-px bg-black my-2 opacity-30"></div>
                        <div>
                            <div className="font-bold text-sm mb-1 uppercase text-center">Certifications & Achievements</div>
                            <div>{renderText(contextData.certifications)}</div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );

    const renderTechTemplate = () => (
        <div className="font-mono text-[11px] text-gray-800 leading-relaxed space-y-4">
            <div className="border-l-4 border-blue-600 pl-4 py-1 mb-6">
                <div className="text-xl font-bold text-gray-900">{contextData.name}</div>
                <div className="text-blue-700 font-semibold">{contextData.title}</div>
                <div className="text-gray-500 mt-1">{contextData.phone} | {contextData.email} | {contextData.linkedin} | {contextData.location}</div>
            </div>
            
            <div className="space-y-5">
                {/* Tech template puts skills FIRST */}
                <div>
                    <div className="bg-gray-100 text-gray-800 font-bold px-2 py-1 mb-2 uppercase text-[10px] tracking-wider">Technical Skills</div>
                    <div className="pl-2">{renderText(contextData.skills)}</div>
                </div>
                <div>
                    <div className="bg-gray-100 text-gray-800 font-bold px-2 py-1 mb-2 uppercase text-[10px] tracking-wider">Professional Experience</div>
                    <div className="pl-2">{renderText(contextData.experience)}</div>
                </div>
                <div>
                    <div className="bg-gray-100 text-gray-800 font-bold px-2 py-1 mb-2 uppercase text-[10px] tracking-wider">Education</div>
                    <div className="pl-2">{renderText(contextData.education)}</div>
                </div>
                <div>
                    <div className="bg-gray-100 text-gray-800 font-bold px-2 py-1 mb-2 uppercase text-[10px] tracking-wider">Summary</div>
                    <div className="pl-2">{renderText(contextData.summary)}</div>
                </div>
                {contextData.certifications && (
                    <div>
                        <div className="bg-gray-100 text-gray-800 font-bold px-2 py-1 mb-2 uppercase text-[10px] tracking-wider">Certifications</div>
                        <div className="pl-2">{renderText(contextData.certifications)}</div>
                    </div>
                )}
            </div>
        </div>
    );

    const renderCreativeTemplate = () => (
        <div className="font-sans text-xs text-gray-800 leading-relaxed space-y-5">
            <div className="text-left mb-6">
                <div className="text-3xl font-bold italic text-indigo-900 tracking-tight">{contextData.name}</div>
                <div className="text-sm font-medium text-pink-600 italic mt-1 pb-2 border-b-2 border-pink-200">✦ {contextData.title} ✦</div>
                <div className="text-[10px] text-gray-500 mt-2">
                    📞 {contextData.phone} &nbsp; ✉ {contextData.email} &nbsp; 🔗 {contextData.linkedin} &nbsp; 📍 {contextData.location}
                </div>
            </div>
            
            <div className="pl-4 border-l bg-gradient-to-b from-indigo-50/50 to-transparent border-indigo-100 space-y-5 py-2">
                <div>
                    <div className="font-bold text-indigo-900 text-sm mb-1">◈ About Me</div>
                    <div>{renderText(contextData.summary)}</div>
                </div>
                <div>
                    <div className="font-bold text-indigo-900 text-sm mb-1">◈ Skills & Tools</div>
                    <div>{renderText(contextData.skills)}</div>
                </div>
                <div>
                    <div className="font-bold text-indigo-900 text-sm mb-1">◈ Work Experience</div>
                    <div>{renderText(contextData.experience)}</div>
                </div>
                <div>
                    <div className="font-bold text-indigo-900 text-sm mb-1">◈ Education</div>
                    <div>{renderText(contextData.education)}</div>
                </div>
                {contextData.certifications && (
                    <div>
                        <div className="font-bold text-indigo-900 text-sm mb-1">◈ Certifications</div>
                        <div>{renderText(contextData.certifications)}</div>
                    </div>
                )}
            </div>
        </div>
    );

    const renderHarvardTemplate = () => (
        <div className="font-serif text-[11px] text-gray-900 leading-tight space-y-3">
            <div className="text-center mb-4">
                <div className="text-lg font-bold">{contextData.name}</div>
                <div>{contextData.phone} | {contextData.email} | {contextData.linkedin}</div>
                <div>{contextData.location}</div>
            </div>
            
            <div className="space-y-3">
                <div>
                    <div className="font-bold uppercase text-center border-b border-black mb-1">Summary of Qualifications</div>
                    <div className="pl-6 text-justify">{renderText(contextData.summary)}</div>
                </div>
                <div>
                    <div className="font-bold uppercase text-center border-b border-black mb-1">Experience</div>
                    <div className="pl-6">{renderText(contextData.experience)}</div>
                </div>
                <div>
                    <div className="font-bold uppercase text-center border-b border-black mb-1">Education</div>
                    <div className="pl-6">{renderText(contextData.education)}</div>
                </div>
                <div>
                    <div className="font-bold uppercase text-center border-b border-black mb-1">Skills</div>
                    <div className="pl-6">{renderText(contextData.skills)}</div>
                </div>
                {contextData.certifications && (
                    <div>
                        <div className="font-bold uppercase text-center border-b border-black mb-1">Certifications & Training</div>
                        <div className="pl-6">{renderText(contextData.certifications)}</div>
                    </div>
                )}
            </div>
        </div>
    );

    const renderCompactTemplate = () => (
        <div className="font-sans text-[10px] text-gray-900 leading-tight">
            <div className="flex justify-between items-baseline border-b border-gray-300 pb-1 mb-2">
                <div className="text-sm font-bold">{contextData.name} <span className="font-normal text-gray-500">| {contextData.title}</span></div>
                <div className="text-[9px] text-gray-600 text-right">{contextData.phone} | {contextData.email} | {contextData.linkedin} | {contextData.location}</div>
            </div>
            
            <div className="grid grid-cols-12 gap-4">
                <div className="col-span-12 space-y-2">
                    <div>
                        <div className="font-bold uppercase tracking-wider text-[9px] mb-0.5 text-gray-600">▸ Summary</div>
                        <div>{renderText(contextData.summary)}</div>
                    </div>
                    <div>
                        <div className="font-bold uppercase tracking-wider text-[9px] mb-0.5 text-gray-600">▸ Experience</div>
                        <div>{renderText(contextData.experience)}</div>
                    </div>
                    <div>
                        <div className="font-bold uppercase tracking-wider text-[9px] mb-0.5 text-gray-600">▸ Skills</div>
                        <div>{renderText(contextData.skills)}</div>
                    </div>
                    <div className="flex gap-4">
                        <div className="flex-1">
                            <div className="font-bold uppercase tracking-wider text-[9px] mb-0.5 text-gray-600">▸ Education</div>
                            <div>{renderText(contextData.education)}</div>
                        </div>
                        {contextData.certifications && (
                            <div className="flex-1">
                                <div className="font-bold uppercase tracking-wider text-[9px] mb-0.5 text-gray-600">▸ Certifications</div>
                                <div>{renderText(contextData.certifications)}</div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );

    const renderMinimalTemplate = () => (
        <div className="font-sans text-[11px] text-gray-800 leading-relaxed space-y-4">
            <div className="mb-6">
                <div className="text-xl font-medium tracking-tight text-gray-900">{contextData.name}</div>
                <div className="text-gray-500 mt-1">{contextData.title}</div>
                <div className="text-[10px] text-gray-400 mt-1">{contextData.phone} | {contextData.email} | {contextData.linkedin} | {contextData.location}</div>
            </div>
            
            <div className="space-y-4">
                <div>
                    <div className="text-gray-900 mb-1">{renderText(contextData.summary)}</div>
                </div>
                <div>
                    <div className="font-medium text-gray-900 uppercase text-[10px] tracking-wider mb-2">Skills</div>
                    <div className="text-gray-600">{renderText(contextData.skills)}</div>
                </div>
                <div>
                    <div className="font-medium text-gray-900 uppercase text-[10px] tracking-wider mb-2">Experience</div>
                    <div className="text-gray-600">{renderText(contextData.experience)}</div>
                </div>
                <div>
                    <div className="font-medium text-gray-900 uppercase text-[10px] tracking-wider mb-2">Education</div>
                    <div className="text-gray-600">{renderText(contextData.education)}</div>
                </div>
                {contextData.certifications && (
                    <div>
                        <div className="font-medium text-gray-900 uppercase text-[10px] tracking-wider mb-2">Certifications</div>
                        <div className="text-gray-600">{renderText(contextData.certifications)}</div>
                    </div>
                )}
            </div>
        </div>
    );

    // Direct mapping of templateId to render function
    const renderMap = {
        "ats_template": renderAtsTemplate,
        "modern_template": renderModernTemplate,
        "minimal_template": renderMinimalTemplate,
        "executive_template": renderExecutiveTemplate,
        "creative_template": renderCreativeTemplate,
        "tech_template": renderTechTemplate,
        "harvard_template": renderHarvardTemplate,
        "compact_template": renderCompactTemplate,
    };

    const renderContent = renderMap[activeTemplate] || renderAtsTemplate;

    return (
        <div className="w-full flex justify-center">
            {/* Aspect ratio container (8.5x11 letter size roughly) */}
            <div className="bg-white rounded shadow-2xl border border-gray-200 overflow-hidden w-full max-w-[800px] aspect-[8.5/11]">
                <ScrollArea className="w-full h-full p-8 md:p-12">
                    {renderContent()}
                </ScrollArea>
            </div>
        </div>
    );
};

export default LivePreviewPanel;
