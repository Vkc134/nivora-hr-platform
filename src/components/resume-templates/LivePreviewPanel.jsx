import React from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2 } from "lucide-react";

/**
 * LivePreviewPanel — Professional resume preview templates
 * inspired by Zety, Canva, and Novoresume designs.
 * Uses inline styles for print-safe rendering.
 */

/* ─── Text Cleanup ───────────────────────────────────────────────────────── */
const cleanText = (text) => {
    if (!text) return "";
    return text
        .replace(/^#{1,6}\s*/gm, "")
        .replace(/\*{1,3}([^*]+)\*{1,3}/g, "$1")
        .replace(/_{1,2}([^_]+)_{1,2}/g, "$1")
        .replace(/^>\s*/gm, "")
        .replace(/`([^`]+)`/g, "$1")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/^[◈▸►▹✦◆■□●○]+\s*/gm, "• ")
        .replace(/^\s*[-*+]\s+/gm, "• ");
};

const renderLines = (text) => {
    const cleaned = cleanText(text);
    if (!cleaned) return null;
    return cleaned.split("\n").filter(l => l.trim()).map((line, i) => (
        <div key={i} style={{ marginBottom: 2 }}>{line}</div>
    ));
};

const parseSkills = (text) => {
    const cleaned = cleanText(text);
    if (!cleaned) return [];
    return cleaned.split("\n")
        .map(s => s.replace(/^•\s*/, "").trim())
        .filter(s => s.length > 0 && s.length < 80);
};

/* ─── Shared styles ──────────────────────────────────────────────────────── */
const S = {
    page: { fontFamily: "'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif", WebkitFontSmoothing: "antialiased" },
    serif: { fontFamily: "Georgia, 'Times New Roman', 'Garamond', serif" },
    mono: { fontFamily: "'SF Mono', 'Fira Code', Consolas, monospace" },
};

/* ═══════════════════════════════════════════════════════════════════════════
   1. ATS CLASSIC — Clean single column, gradient accent line
   ═══════════════════════════════════════════════════════════════════════════ */
const renderAtsTemplate = (d) => (
    <div style={{ ...S.page, fontSize: 11, color: "#2d3748", lineHeight: 1.65, padding: "36px 40px" }}>
        <div style={{ textAlign: "center", marginBottom: 16 }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: "#1a202c", letterSpacing: 0.5 }}>{d.name}</div>
            <div style={{ fontSize: 12, color: "#4a6cf7", fontWeight: 600, marginTop: 4 }}>{d.title}</div>
            <div style={{ fontSize: 9.5, color: "#718096", marginTop: 8, letterSpacing: 0.3 }}>
                {[d.phone, d.email, d.linkedin, d.location].filter(Boolean).join("  |  ")}
            </div>
        </div>
        <div style={{ height: 2, background: "linear-gradient(90deg, #4a6cf7, #06b6d4)", borderRadius: 1, marginBottom: 20 }} />

        {d.summary && (
            <div style={{ marginBottom: 18 }}>
                <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: "#4a6cf7", marginBottom: 6 }}>Professional Summary</div>
                <div style={{ color: "#4a5568" }}>{renderLines(d.summary)}</div>
            </div>
        )}
        {d.experience && (
            <div style={{ marginBottom: 18 }}>
                <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: "#4a6cf7", marginBottom: 6 }}>Experience</div>
                <div style={{ color: "#4a5568" }}>{renderLines(d.experience)}</div>
            </div>
        )}
        {d.skills && (
            <div style={{ marginBottom: 18 }}>
                <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: "#4a6cf7", marginBottom: 6 }}>Skills</div>
                <div style={{ color: "#4a5568" }}>{renderLines(d.skills)}</div>
            </div>
        )}
        {d.education && (
            <div style={{ marginBottom: 18 }}>
                <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: "#4a6cf7", marginBottom: 6 }}>Education</div>
                <div style={{ color: "#4a5568" }}>{renderLines(d.education)}</div>
            </div>
        )}
        {d.certifications && (
            <div>
                <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: "#4a6cf7", marginBottom: 6 }}>Certifications</div>
                <div style={{ color: "#4a5568" }}>{renderLines(d.certifications)}</div>
            </div>
        )}
    </div>
);

/* ═══════════════════════════════════════════════════════════════════════════
   2. MODERN — Dark left sidebar, two-column
   ═══════════════════════════════════════════════════════════════════════════ */
const renderModernTemplate = (d) => {
    const accent = "#4a6cf7";
    const skills = parseSkills(d.skills);
    return (
        <div style={{ ...S.page, fontSize: 11, display: "flex", minHeight: "100%", color: "#2d3748" }}>
            {/* Left sidebar */}
            <div style={{ width: "33%", background: "#1a202c", color: "#e2e8f0", padding: "30px 18px", display: "flex", flexDirection: "column", gap: 20 }}>
                <div style={{ width: 56, height: 56, borderRadius: "50%", background: accent, margin: "0 auto 4px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 700, color: "#fff" }}>
                    {d.name?.charAt(0)?.toUpperCase()}
                </div>

                <div>
                    <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: 2, color: accent, marginBottom: 8 }}>Contact</div>
                    {d.email && <div style={{ fontSize: 9.5, marginBottom: 5, color: "#a0aec0" }}>{d.email}</div>}
                    {d.phone && <div style={{ fontSize: 9.5, marginBottom: 5, color: "#a0aec0" }}>{d.phone}</div>}
                    {d.location && <div style={{ fontSize: 9.5, marginBottom: 5, color: "#a0aec0" }}>{d.location}</div>}
                    {d.linkedin && <div style={{ fontSize: 9.5, color: "#a0aec0", wordBreak: "break-all" }}>{d.linkedin}</div>}
                </div>

                {skills.length > 0 && (
                    <div>
                        <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: 2, color: accent, marginBottom: 8 }}>Skills</div>
                        {skills.slice(0, 10).map((sk, i) => (
                            <div key={i} style={{ fontSize: 9.5, color: "#cbd5e0", marginBottom: 4, paddingLeft: 8, borderLeft: `2px solid ${accent}44` }}>{sk}</div>
                        ))}
                    </div>
                )}

                {d.certifications && (
                    <div>
                        <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: 2, color: accent, marginBottom: 8 }}>Certifications</div>
                        <div style={{ fontSize: 9.5, color: "#a0aec0", lineHeight: 1.6 }}>{renderLines(d.certifications)}</div>
                    </div>
                )}
            </div>

            {/* Right main */}
            <div style={{ flex: 1, padding: "30px 26px" }}>
                <div style={{ marginBottom: 20 }}>
                    <div style={{ fontSize: 24, fontWeight: 700, color: "#1a202c" }}>{d.name}</div>
                    <div style={{ fontSize: 12, color: accent, fontWeight: 600, marginTop: 3 }}>{d.title}</div>
                </div>
                {d.summary && (
                    <div style={{ marginBottom: 18 }}>
                        <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: "#1a202c", marginBottom: 5, borderBottom: `2px solid ${accent}`, paddingBottom: 3, display: "inline-block" }}>Profile</div>
                        <div style={{ color: "#4a5568", marginTop: 6 }}>{renderLines(d.summary)}</div>
                    </div>
                )}
                {d.experience && (
                    <div style={{ marginBottom: 18 }}>
                        <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: "#1a202c", marginBottom: 5, borderBottom: `2px solid ${accent}`, paddingBottom: 3, display: "inline-block" }}>Experience</div>
                        <div style={{ color: "#4a5568", marginTop: 6 }}>{renderLines(d.experience)}</div>
                    </div>
                )}
                {d.education && (
                    <div>
                        <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: "#1a202c", marginBottom: 5, borderBottom: `2px solid ${accent}`, paddingBottom: 3, display: "inline-block" }}>Education</div>
                        <div style={{ color: "#4a5568", marginTop: 6 }}>{renderLines(d.education)}</div>
                    </div>
                )}
            </div>
        </div>
    );
};

/* ═══════════════════════════════════════════════════════════════════════════
   3. MINIMAL — Ultra-clean, lots of whitespace
   ═══════════════════════════════════════════════════════════════════════════ */
const renderMinimalTemplate = (d) => (
    <div style={{ ...S.page, fontSize: 11, color: "#374151", lineHeight: 1.7, padding: "40px 44px" }}>
        <div style={{ marginBottom: 28 }}>
            <div style={{ fontSize: 28, fontWeight: 300, color: "#111827", letterSpacing: 2 }}>{d.name}</div>
            <div style={{ fontSize: 11, color: "#9ca3af", fontWeight: 500, marginTop: 3, letterSpacing: 0.5 }}>{d.title}</div>
            <div style={{ fontSize: 9.5, color: "#9ca3af", marginTop: 10, display: "flex", gap: 14, flexWrap: "wrap" }}>
                {[d.phone, d.email, d.linkedin, d.location].filter(Boolean).map((item, i) => <span key={i}>{item}</span>)}
            </div>
            <div style={{ height: 1, background: "#e5e7eb", marginTop: 16 }} />
        </div>

        {[
            { key: "summary", label: "About" },
            { key: "experience", label: "Experience" },
            { key: "skills", label: "Skills" },
            { key: "education", label: "Education" },
            { key: "certifications", label: "Certifications" },
        ].map(sec => d[sec.key] ? (
            <div key={sec.key} style={{ marginBottom: 20, display: "flex", gap: 24 }}>
                <div style={{ width: 90, shrink: 0, fontSize: 9, fontWeight: 600, textTransform: "uppercase", letterSpacing: 2, color: "#9ca3af", paddingTop: 2 }}>{sec.label}</div>
                <div style={{ flex: 1, color: "#4b5563" }}>{renderLines(d[sec.key])}</div>
            </div>
        ) : null)}
    </div>
);

/* ═══════════════════════════════════════════════════════════════════════════
   4. EXECUTIVE — Serif, centered header, navy accents
   ═══════════════════════════════════════════════════════════════════════════ */
const renderExecutiveTemplate = (d) => {
    const navy = "#1e3a5f";
    return (
        <div style={{ ...S.serif, fontSize: 11, color: "#2d3748", lineHeight: 1.65, padding: "36px 40px" }}>
            <div style={{ textAlign: "center", marginBottom: 16 }}>
                <div style={{ fontSize: 26, fontWeight: 700, color: navy, letterSpacing: 2 }}>{d.name}</div>
                <div style={{ fontSize: 11, color: "#718096", fontStyle: "italic", marginTop: 4 }}>{d.title}</div>
                <div style={{ fontSize: 9.5, color: "#a0aec0", marginTop: 8, letterSpacing: 0.5 }}>
                    {[d.phone, d.email, d.linkedin, d.location].filter(Boolean).join("   |   ")}
                </div>
            </div>
            <div style={{ height: 1.5, background: navy, marginBottom: 20 }} />

            {[
                { key: "summary", label: "Executive Summary" },
                { key: "experience", label: "Professional Experience" },
                { key: "skills", label: "Core Competencies" },
                { key: "education", label: "Education" },
                { key: "certifications", label: "Honors & Certifications" },
            ].map(sec => d[sec.key] ? (
                <div key={sec.key} style={{ marginBottom: 18 }}>
                    <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: navy, textAlign: "center", borderBottom: `1px solid ${navy}33`, paddingBottom: 4, marginBottom: 8 }}>{sec.label}</div>
                    <div style={{ color: "#4a5568", textAlign: "justify" }}>{renderLines(d[sec.key])}</div>
                </div>
            ) : null)}
        </div>
    );
};

/* ═══════════════════════════════════════════════════════════════════════════
   5. CREATIVE — Purple gradient right sidebar
   ═══════════════════════════════════════════════════════════════════════════ */
const renderCreativeTemplate = (d) => {
    const accent = "#7c3aed";
    const skills = parseSkills(d.skills);
    return (
        <div style={{ ...S.page, fontSize: 11, display: "flex", minHeight: "100%", color: "#2d3748" }}>
            {/* Main content */}
            <div style={{ flex: 1, padding: "30px 26px" }}>
                <div style={{ marginBottom: 22 }}>
                    <div style={{ fontSize: 26, fontWeight: 700, color: "#1a202c", letterSpacing: -0.3 }}>{d.name}</div>
                    <div style={{ fontSize: 12, color: accent, fontWeight: 600, marginTop: 3, fontStyle: "italic" }}>{d.title}</div>
                </div>
                {d.summary && (
                    <div style={{ marginBottom: 18 }}>
                        <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: accent, marginBottom: 5 }}>About Me</div>
                        <div style={{ width: 24, height: 2, background: accent, borderRadius: 1, marginBottom: 8 }} />
                        <div style={{ color: "#4a5568" }}>{renderLines(d.summary)}</div>
                    </div>
                )}
                {d.experience && (
                    <div style={{ marginBottom: 18 }}>
                        <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: accent, marginBottom: 5 }}>Experience</div>
                        <div style={{ width: 24, height: 2, background: accent, borderRadius: 1, marginBottom: 8 }} />
                        <div style={{ color: "#4a5568" }}>{renderLines(d.experience)}</div>
                    </div>
                )}
                {d.education && (
                    <div>
                        <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: accent, marginBottom: 5 }}>Education</div>
                        <div style={{ width: 24, height: 2, background: accent, borderRadius: 1, marginBottom: 8 }} />
                        <div style={{ color: "#4a5568" }}>{renderLines(d.education)}</div>
                    </div>
                )}
            </div>

            {/* Right sidebar */}
            <div style={{ width: "30%", background: "#7c3aed", color: "#ede9fe", padding: "30px 16px", display: "flex", flexDirection: "column", gap: 18 }}>
                <div style={{ width: 48, height: 48, borderRadius: "50%", background: "rgba(255,255,255,0.15)", margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 700, color: "#fff" }}>
                    {d.name?.charAt(0)?.toUpperCase()}
                </div>

                <div>
                    <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: 2, color: "#c4b5fd", marginBottom: 8 }}>Contact</div>
                    {d.email && <div style={{ fontSize: 9, marginBottom: 5, color: "#ddd6fe" }}>{d.email}</div>}
                    {d.phone && <div style={{ fontSize: 9, marginBottom: 5, color: "#ddd6fe" }}>{d.phone}</div>}
                    {d.location && <div style={{ fontSize: 9, marginBottom: 5, color: "#ddd6fe" }}>{d.location}</div>}
                    {d.linkedin && <div style={{ fontSize: 9, color: "#ddd6fe", wordBreak: "break-all" }}>{d.linkedin}</div>}
                </div>

                {skills.length > 0 && (
                    <div>
                        <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: 2, color: "#c4b5fd", marginBottom: 8 }}>Skills</div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                            {skills.slice(0, 10).map((sk, i) => (
                                <span key={i} style={{ fontSize: 8.5, padding: "2px 7px", background: "rgba(255,255,255,0.12)", borderRadius: 3, fontWeight: 600 }}>{sk}</span>
                            ))}
                        </div>
                    </div>
                )}

                {d.certifications && (
                    <div>
                        <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: 2, color: "#c4b5fd", marginBottom: 8 }}>Certifications</div>
                        <div style={{ fontSize: 9, color: "#ddd6fe", lineHeight: 1.6 }}>{renderLines(d.certifications)}</div>
                    </div>
                )}
            </div>
        </div>
    );
};

/* ═══════════════════════════════════════════════════════════════════════════
   6. TECH — Dark header band, green accent, skills badges
   ═══════════════════════════════════════════════════════════════════════════ */
const renderTechTemplate = (d) => {
    const accent = "#10b981";
    const skills = parseSkills(d.skills);
    return (
        <div style={{ ...S.page, fontSize: 11, color: "#2d3748", lineHeight: 1.6 }}>
            {/* Dark header */}
            <div style={{ background: "#111827", padding: "24px 30px", color: "#f3f4f6" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                    <div>
                        <div style={{ fontSize: 22, fontWeight: 700 }}>{d.name}</div>
                        <div style={{ fontSize: 12, color: accent, fontWeight: 600, marginTop: 2 }}>{d.title}</div>
                    </div>
                    <div style={{ fontSize: 9.5, color: "#9ca3af", textAlign: "right" }}>
                        {d.email && <div>{d.email}</div>}
                        {d.phone && <div>{d.phone}</div>}
                        {d.location && <div>{d.location}</div>}
                    </div>
                </div>
                {skills.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 14 }}>
                        {skills.slice(0, 12).map((sk, i) => (
                            <span key={i} style={{ fontSize: 8.5, padding: "2px 8px", background: `${accent}22`, border: `1px solid ${accent}55`, borderRadius: 3, color: accent, fontWeight: 600 }}>{sk}</span>
                        ))}
                    </div>
                )}
            </div>

            {/* Body */}
            <div style={{ padding: "22px 30px" }}>
                {d.summary && (
                    <div style={{ marginBottom: 18 }}>
                        <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: accent, marginBottom: 5 }}>Summary</div>
                        <div style={{ color: "#4a5568" }}>{renderLines(d.summary)}</div>
                    </div>
                )}
                {d.experience && (
                    <div style={{ marginBottom: 18 }}>
                        <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: accent, marginBottom: 5 }}>Experience</div>
                        <div style={{ color: "#4a5568" }}>{renderLines(d.experience)}</div>
                    </div>
                )}
                {d.education && (
                    <div style={{ marginBottom: 18 }}>
                        <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: accent, marginBottom: 5 }}>Education</div>
                        <div style={{ color: "#4a5568" }}>{renderLines(d.education)}</div>
                    </div>
                )}
                {d.certifications && (
                    <div>
                        <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: accent, marginBottom: 5 }}>Certifications</div>
                        <div style={{ color: "#4a5568" }}>{renderLines(d.certifications)}</div>
                    </div>
                )}
            </div>
        </div>
    );
};

/* ═══════════════════════════════════════════════════════════════════════════
   7. HARVARD — Traditional academic, serif
   ═══════════════════════════════════════════════════════════════════════════ */
const renderHarvardTemplate = (d) => (
    <div style={{ ...S.serif, fontSize: 11, color: "#1a202c", lineHeight: 1.6, padding: "36px 40px" }}>
        <div style={{ textAlign: "center", marginBottom: 10 }}>
            <div style={{ fontSize: 20, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>{d.name}</div>
            <div style={{ fontSize: 9.5, color: "#718096", marginTop: 6 }}>
                {[d.phone, d.email, d.linkedin, d.location].filter(Boolean).join("  |  ")}
            </div>
        </div>
        <div style={{ height: 2, background: "#1a202c", marginBottom: 16 }} />

        {[
            { key: "summary", label: "Summary of Qualifications" },
            { key: "experience", label: "Professional Experience" },
            { key: "education", label: "Education" },
            { key: "skills", label: "Skills & Competencies" },
            { key: "certifications", label: "Certifications & Training" },
        ].map(sec => d[sec.key] ? (
            <div key={sec.key} style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", textAlign: "center", borderBottom: "1px solid #1a202c", paddingBottom: 3, marginBottom: 8, letterSpacing: 1 }}>{sec.label}</div>
                <div style={{ color: "#2d3748", paddingLeft: 12 }}>{renderLines(d[sec.key])}</div>
            </div>
        ) : null)}
    </div>
);

/* ═══════════════════════════════════════════════════════════════════════════
   8. COMPACT — Teal header band, two-column body
   ═══════════════════════════════════════════════════════════════════════════ */
const renderCompactTemplate = (d) => {
    const accent = "#0ea5e9";
    const skills = parseSkills(d.skills);
    return (
        <div style={{ ...S.page, fontSize: 10.5, color: "#2d3748", lineHeight: 1.55 }}>
            {/* Header */}
            <div style={{ background: accent, padding: "18px 26px", color: "#fff" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                    <div>
                        <div style={{ fontSize: 20, fontWeight: 700 }}>{d.name}</div>
                        <div style={{ fontSize: 10, fontWeight: 500, opacity: 0.9, marginTop: 2 }}>{d.title}</div>
                    </div>
                    <div style={{ fontSize: 9, opacity: 0.9, textAlign: "right" }}>
                        {d.email && <div>{d.email}</div>}
                        {d.phone && <div>{d.phone}</div>}
                        {d.location && <div>{d.location}</div>}
                    </div>
                </div>
            </div>

            {/* Two-column body */}
            <div style={{ display: "flex", padding: "18px 26px", gap: 22 }}>
                <div style={{ flex: 1 }}>
                    {d.summary && (
                        <div style={{ marginBottom: 14 }}>
                            <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: accent, marginBottom: 4 }}>Profile</div>
                            <div style={{ color: "#4a5568" }}>{renderLines(d.summary)}</div>
                        </div>
                    )}
                    {d.experience && (
                        <div style={{ marginBottom: 14 }}>
                            <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: accent, marginBottom: 4 }}>Experience</div>
                            <div style={{ color: "#4a5568" }}>{renderLines(d.experience)}</div>
                        </div>
                    )}
                </div>
                <div style={{ width: "32%", borderLeft: `2px solid ${accent}22`, paddingLeft: 16 }}>
                    {skills.length > 0 && (
                        <div style={{ marginBottom: 14 }}>
                            <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: accent, marginBottom: 4 }}>Skills</div>
                            {skills.slice(0, 10).map((sk, i) => (
                                <div key={i} style={{ fontSize: 9.5, color: "#4a5568", marginBottom: 3, paddingLeft: 6, borderLeft: `2px solid ${accent}33` }}>{sk}</div>
                            ))}
                        </div>
                    )}
                    {d.education && (
                        <div style={{ marginBottom: 14 }}>
                            <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: accent, marginBottom: 4 }}>Education</div>
                            <div style={{ color: "#4a5568", fontSize: 10 }}>{renderLines(d.education)}</div>
                        </div>
                    )}
                    {d.certifications && (
                        <div>
                            <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: accent, marginBottom: 4 }}>Certifications</div>
                            <div style={{ color: "#4a5568", fontSize: 10 }}>{renderLines(d.certifications)}</div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

/* ═══════════════════════════════════════════════════════════════════════════
   RENDER MAP + MAIN COMPONENT
   ═══════════════════════════════════════════════════════════════════════════ */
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

    const activeTemplate = templateId || "ats_template";
    const renderContent = renderMap[activeTemplate] || renderAtsTemplate;
    const isFullBleed = ["modern_template", "creative_template", "tech_template", "compact_template"].includes(activeTemplate);

    return (
        <div className="w-full flex justify-center">
            <div className="bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden w-full max-w-[800px]"
                 style={{ aspectRatio: "8.5 / 11" }}>
                <ScrollArea className="w-full h-full">
                    <div style={{ padding: isFullBleed ? 0 : undefined }}>
                        {renderContent(contextData)}
                    </div>
                </ScrollArea>
            </div>
        </div>
    );
};

export default LivePreviewPanel;
