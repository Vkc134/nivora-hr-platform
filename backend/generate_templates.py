from docx import Document
from pathlib import Path

def create_template(name, filepath, style="modern"):
    doc = Document()
    
    # We just put placeholders, the styling here is basic since it's an auto-generated template
    if style == "modern":
        doc.add_heading("{{name}}", 0)
        doc.add_paragraph("{{title}} | {{email}} | {{phone}}")
        doc.add_heading("Summary", level=1)
        doc.add_paragraph("{{summary}}")
        doc.add_heading("Skills", level=1)
        doc.add_paragraph("{{skills}}")
        doc.add_heading("Experience", level=1)
        doc.add_paragraph("{{experience}}")
        doc.add_heading("Education", level=1)
        doc.add_paragraph("{{education}}")
    elif style == "ats":
        doc.add_paragraph("{{name}} - {{title}}", style="Title")
        doc.add_paragraph("{{email}} | {{phone}}")
        doc.add_heading("SUMMARY", level=1)
        doc.add_paragraph("{{summary}}")
        doc.add_heading("SKILLS", level=1)
        doc.add_paragraph("{{skills}}")
        doc.add_heading("EXPERIENCE", level=1)
        doc.add_paragraph("{{experience}}")
        doc.add_heading("EDUCATION", level=1)
        doc.add_paragraph("{{education}}")
    elif style == "minimal":
        doc.add_heading("{{name}}", level=1)
        doc.add_paragraph("{{title}}")
        doc.add_paragraph("{{email}} | {{phone}}")
        doc.add_paragraph("{{summary}}")
        doc.add_paragraph("Skills: {{skills}}")
        doc.add_heading("Experience", level=2)
        doc.add_paragraph("{{experience}}")
        doc.add_heading("Education", level=2)
        doc.add_paragraph("{{education}}")
        
    doc.save(filepath)

if __name__ == "__main__":
    templates_dir = Path("app/resume_templates/templates")
    templates_dir.mkdir(parents=True, exist_ok=True)
    
    create_template("Modern", templates_dir / "modern_template.docx", "modern")
    create_template("ATS Friendly", templates_dir / "ats_template.docx", "ats")
    create_template("Minimal", templates_dir / "minimal_template.docx", "minimal")
    print("Templates created successfully.")
