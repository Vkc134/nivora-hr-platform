import os
from docx import Document
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from pathlib import Path

def create_template(filepath, style="ats"):
    doc = Document()

    # ── ATS (original) ────────────────────────────────────────────────────────
    if style == "ats":
        name_p = doc.add_paragraph("{{name}}")
        name_p.style.font.bold = True
        name_p.style.font.size = Pt(16)
        doc.add_paragraph("{{title}}")
        doc.add_paragraph("{{phone}} | {{email}} | {{linkedin}} | {{location}}")
        doc.add_paragraph()
        p = doc.add_paragraph("SUMMARY"); p.runs[0].bold = True
        doc.add_paragraph("{{summary}}")
        doc.add_paragraph()
        p = doc.add_paragraph("SKILLS"); p.runs[0].bold = True
        doc.add_paragraph("{{skills}}")
        doc.add_paragraph()
        p = doc.add_paragraph("EXPERIENCE"); p.runs[0].bold = True
        doc.add_paragraph("{{experience}}")
        doc.add_paragraph()
        p = doc.add_paragraph("EDUCATION"); p.runs[0].bold = True
        doc.add_paragraph("{{education}}")
        doc.add_paragraph()
        p = doc.add_paragraph("CERTIFICATIONS"); p.runs[0].bold = True
        doc.add_paragraph("{{certifications}}")

    # ── Modern (original) ─────────────────────────────────────────────────────
    elif style == "modern":
        doc.add_heading("{{name}}", 0)
        doc.add_paragraph("{{title}}")
        doc.add_paragraph("{{phone}} | {{email}} | {{linkedin}} | {{location}}")
        doc.add_heading("SUMMARY", level=1)
        doc.add_paragraph("{{summary}}")
        doc.add_heading("SKILLS", level=1)
        doc.add_paragraph("{{skills}}")
        doc.add_heading("EXPERIENCE", level=1)
        doc.add_paragraph("{{experience}}")
        doc.add_heading("EDUCATION", level=1)
        doc.add_paragraph("{{education}}")
        doc.add_heading("CERTIFICATIONS", level=1)
        doc.add_paragraph("{{certifications}}")

    # ── Minimal (original) ────────────────────────────────────────────────────
    elif style == "minimal":
        doc.add_heading("{{name}}", level=1)
        doc.add_paragraph("{{title}}")
        doc.add_paragraph("{{phone}} | {{email}} | {{linkedin}} | {{location}}")
        doc.add_paragraph("{{summary}}")
        doc.add_heading("Skills", level=2)
        doc.add_paragraph("{{skills}}")
        doc.add_heading("Experience", level=2)
        doc.add_paragraph("{{experience}}")
        doc.add_heading("Education", level=2)
        doc.add_paragraph("{{education}}")
        doc.add_heading("Certifications", level=2)
        doc.add_paragraph("{{certifications}}")

    # ── Executive ─────────────────────────────────────────────────────────────
    elif style == "executive":
        name_p = doc.add_paragraph("{{name}}")
        name_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        name_run = name_p.runs[0]
        name_run.bold = True
        name_run.font.size = Pt(20)

        title_p = doc.add_paragraph("{{title}}")
        title_p.alignment = WD_ALIGN_PARAGRAPH.CENTER

        contact_p = doc.add_paragraph("{{phone}}  |  {{email}}  |  {{linkedin}}  |  {{location}}")
        contact_p.alignment = WD_ALIGN_PARAGRAPH.CENTER

        doc.add_paragraph("_" * 80)

        p = doc.add_paragraph("PROFESSIONAL SUMMARY")
        r = p.runs[0]; r.bold = True; r.font.size = Pt(12)
        doc.add_paragraph("{{summary}}")

        doc.add_paragraph("_" * 80)
        p = doc.add_paragraph("CORE COMPETENCIES & SKILLS")
        r = p.runs[0]; r.bold = True; r.font.size = Pt(12)
        doc.add_paragraph("{{skills}}")

        doc.add_paragraph("_" * 80)
        p = doc.add_paragraph("PROFESSIONAL EXPERIENCE")
        r = p.runs[0]; r.bold = True; r.font.size = Pt(12)
        doc.add_paragraph("{{experience}}")

        doc.add_paragraph("_" * 80)
        p = doc.add_paragraph("EDUCATION")
        r = p.runs[0]; r.bold = True; r.font.size = Pt(12)
        doc.add_paragraph("{{education}}")

        doc.add_paragraph("_" * 80)
        p = doc.add_paragraph("CERTIFICATIONS & ACHIEVEMENTS")
        r = p.runs[0]; r.bold = True; r.font.size = Pt(12)
        doc.add_paragraph("{{certifications}}")

    # ── Creative ──────────────────────────────────────────────────────────────
    elif style == "creative":
        name_p = doc.add_paragraph("{{name}}")
        name_run = name_p.runs[0]
        name_run.bold = True
        name_run.italic = True
        name_run.font.size = Pt(22)

        doc.add_paragraph("{{title}}")
        doc.add_paragraph("{{phone}}   |   {{email}}   |   {{linkedin}}   |   {{location}}")
        doc.add_paragraph()

        p = doc.add_paragraph(">> ABOUT ME"); p.runs[0].bold = True; p.runs[0].font.size = Pt(12)
        doc.add_paragraph("{{summary}}")
        doc.add_paragraph()

        p = doc.add_paragraph(">> SKILLS & TOOLS"); p.runs[0].bold = True; p.runs[0].font.size = Pt(12)
        doc.add_paragraph("{{skills}}")
        doc.add_paragraph()

        p = doc.add_paragraph(">> WORK EXPERIENCE"); p.runs[0].bold = True; p.runs[0].font.size = Pt(12)
        doc.add_paragraph("{{experience}}")
        doc.add_paragraph()

        p = doc.add_paragraph(">> EDUCATION"); p.runs[0].bold = True; p.runs[0].font.size = Pt(12)
        doc.add_paragraph("{{education}}")
        doc.add_paragraph()

        p = doc.add_paragraph(">> CERTIFICATIONS"); p.runs[0].bold = True; p.runs[0].font.size = Pt(12)
        doc.add_paragraph("{{certifications}}")

    # ── Tech / Engineering ────────────────────────────────────────────────────
    elif style == "tech":
        name_p = doc.add_paragraph("{{name}}")
        name_p.runs[0].bold = True
        name_p.runs[0].font.size = Pt(16)
        doc.add_paragraph("{{title}}")
        doc.add_paragraph("{{phone}} | {{email}} | {{linkedin}} | {{location}}")
        doc.add_paragraph()

        # Skills FIRST — tech recruiters scan skills before anything else
        p = doc.add_paragraph("TECHNICAL SKILLS"); p.runs[0].bold = True; p.runs[0].font.size = Pt(11)
        doc.add_paragraph("{{skills}}")
        doc.add_paragraph()

        p = doc.add_paragraph("PROFESSIONAL EXPERIENCE"); p.runs[0].bold = True; p.runs[0].font.size = Pt(11)
        doc.add_paragraph("{{experience}}")
        doc.add_paragraph()

        p = doc.add_paragraph("EDUCATION"); p.runs[0].bold = True; p.runs[0].font.size = Pt(11)
        doc.add_paragraph("{{education}}")
        doc.add_paragraph()

        p = doc.add_paragraph("SUMMARY"); p.runs[0].bold = True; p.runs[0].font.size = Pt(11)
        doc.add_paragraph("{{summary}}")
        doc.add_paragraph()

        p = doc.add_paragraph("CERTIFICATIONS"); p.runs[0].bold = True; p.runs[0].font.size = Pt(11)
        doc.add_paragraph("{{certifications}}")

    # ── Harvard Classic ───────────────────────────────────────────────────────
    elif style == "harvard":
        name_p = doc.add_paragraph("{{name}}")
        name_r = name_p.runs[0]
        name_r.bold = True
        name_r.font.size = Pt(14)
        doc.add_paragraph("{{phone}}   |   {{email}}   |   {{linkedin}}")
        doc.add_paragraph("{{location}}")
        doc.add_paragraph()

        p = doc.add_paragraph("SUMMARY OF QUALIFICATIONS")
        p.runs[0].bold = True; p.runs[0].font.size = Pt(11)
        doc.add_paragraph("{{summary}}")
        doc.add_paragraph()

        p = doc.add_paragraph("EXPERIENCE")
        p.runs[0].bold = True; p.runs[0].font.size = Pt(11)
        doc.add_paragraph("{{experience}}")
        doc.add_paragraph()

        p = doc.add_paragraph("EDUCATION")
        p.runs[0].bold = True; p.runs[0].font.size = Pt(11)
        doc.add_paragraph("{{education}}")
        doc.add_paragraph()

        p = doc.add_paragraph("SKILLS")
        p.runs[0].bold = True; p.runs[0].font.size = Pt(11)
        doc.add_paragraph("{{skills}}")
        doc.add_paragraph()

        p = doc.add_paragraph("CERTIFICATIONS & TRAINING")
        p.runs[0].bold = True; p.runs[0].font.size = Pt(11)
        doc.add_paragraph("{{certifications}}")

    # ── Compact / One-Page ────────────────────────────────────────────────────
    elif style == "compact":
        # Tight margins to fit max content on one page
        section = doc.sections[0]
        section.top_margin = Inches(0.5)
        section.bottom_margin = Inches(0.5)
        section.left_margin = Inches(0.7)
        section.right_margin = Inches(0.7)

        name_p = doc.add_paragraph("{{name}}  |  {{title}}")
        name_p.runs[0].bold = True
        name_p.runs[0].font.size = Pt(13)

        doc.add_paragraph("{{phone}}  |  {{email}}  |  {{linkedin}}  |  {{location}}")

        p = doc.add_paragraph("SUMMARY")
        p.runs[0].bold = True; p.runs[0].font.size = Pt(10)
        doc.add_paragraph("{{summary}}")

        p = doc.add_paragraph("EXPERIENCE")
        p.runs[0].bold = True; p.runs[0].font.size = Pt(10)
        doc.add_paragraph("{{experience}}")

        p = doc.add_paragraph("SKILLS")
        p.runs[0].bold = True; p.runs[0].font.size = Pt(10)
        doc.add_paragraph("{{skills}}")

        p = doc.add_paragraph("EDUCATION & CERTIFICATIONS")
        p.runs[0].bold = True; p.runs[0].font.size = Pt(10)
        doc.add_paragraph("{{education}}")
        doc.add_paragraph("{{certifications}}")

    doc.save(filepath)


if __name__ == "__main__":
    templates_dir = Path(__file__).parent / "templates"
    templates_dir.mkdir(parents=True, exist_ok=True)

    # Original 3
    create_template(templates_dir / "ats_template.docx", "ats")
    create_template(templates_dir / "modern_template.docx", "modern")
    create_template(templates_dir / "minimal_template.docx", "minimal")

    # New 5 professional templates
    create_template(templates_dir / "executive_template.docx", "executive")
    create_template(templates_dir / "creative_template.docx", "creative")
    create_template(templates_dir / "tech_template.docx", "tech")
    create_template(templates_dir / "harvard_template.docx", "harvard")
    create_template(templates_dir / "compact_template.docx", "compact")

    print("All 8 templates created successfully.")
