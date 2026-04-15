import os
from pathlib import Path
from docxtpl import DocxTemplate
import uuid

TEMPLATES_DIR = Path(__file__).resolve().parent / "templates"
OUTPUT_DIR = Path(__file__).resolve().parent.parent.parent / "uploads" / "resume_templates"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

class TemplateEngine:
    @staticmethod
    def clean_markdown(text: str) -> str:
        """Strip markdown formatting from text while preserving content."""
        import re
        if not text:
            return ""
        lines = text.split("\n")
        cleaned = []
        for line in lines:
            # Remove heading markers: ## Title → Title
            line = re.sub(r'^#{1,6}\s*', '', line)
            # Remove bold/italic: **text** or *text* → text
            line = re.sub(r'\*{1,3}([^*]+)\*{1,3}', r'\1', line)
            # Remove underscores bold/italic: __text__ or _text_ → text
            line = re.sub(r'_{1,2}([^_]+)_{1,2}', r'\1', line)
            # Remove blockquote markers: > text → text
            line = re.sub(r'^>\s*', '', line)
            # Clean bullet markers: - item or * item → • item
            line = re.sub(r'^\s*[-*+]\s+', '• ', line)
            # Remove inline code backticks
            line = re.sub(r'`([^`]+)`', r'\1', line)
            # Remove link formatting: [text](url) → text
            line = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', line)
            # Remove stray special chars at start
            line = re.sub(r'^[◈▸►▹✦◆■□●○]+\s*', '• ', line)
            cleaned.append(line)
        return "\n".join(cleaned)

    @staticmethod
    def parse_resume_sections(text: str) -> dict:
        sections = {
            "summary": "",
            "skills": "",
            "experience": "",
            "education": "",
            "certifications": ""
        }
        
        current_key = "summary"
        import re
        lines = text.split("\n")
        
        for line in lines:
            # Strip markdown characters for header detection only
            clean_line = re.sub(r'[*#>\-_`]', '', line).strip().lower()
            
            # Use 40 as the length limit to catch things like "Professional Experience"
            if "skill" in clean_line and len(clean_line) < 40:
                current_key = "skills"
                continue
            elif ("experience" in clean_line or "employment" in clean_line or "work history" in clean_line) and len(clean_line) < 40:
                current_key = "experience"
                continue
            elif "education" in clean_line and len(clean_line) < 40:
                current_key = "education"
                continue
            elif ("certification" in clean_line or "training" in clean_line) and len(clean_line) < 40:
                current_key = "certifications"
                continue
            
            # Simple heuristic: don't start a section with empty space
            if not sections[current_key] and not line.strip():
                continue
                
            sections[current_key] += line + "\n"
            
        # Clean markdown from all sections
        for key in sections:
            sections[key] = TemplateEngine.clean_markdown(sections[key]).strip()
            
        return sections

    @staticmethod
    def fill_template(template_name: str, data: dict) -> str:
        # Avoid traversing directories
        template_name = template_name.replace("/", "").replace("\\", "").replace("..", "")
        if not template_name.endswith(".docx"):
            template_name += ".docx"
            
        template_path = TEMPLATES_DIR / template_name
        
        if not template_path.exists():
            raise FileNotFoundError(f"Template {template_name} not found in {TEMPLATES_DIR}")
        
        doc = DocxTemplate(str(template_path))
        doc.render(data)
        
        output_filename = f"Generated_Resume_{uuid.uuid4().hex[:8]}.docx"
        output_path = OUTPUT_DIR / output_filename
        
        doc.save(str(output_path))
        
        return f"/uploads/resume_templates/{output_filename}"

template_engine = TemplateEngine()
