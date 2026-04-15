import os
from typing import Optional
from docx import Document
from pathlib import Path

# Use docx2pdf if available for PDF conversion
try:
    from docx2pdf import convert
    DOCX2PDF_AVAILABLE = True
except ImportError:
    DOCX2PDF_AVAILABLE = False

UPLOADS_DIR = Path(__file__).resolve().parent.parent.parent / "uploads" / "resume_optimizer"
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)

def generate_docx(resume_content: str, filename: str) -> str:
    """Generate a DOCX file from resume content."""
    doc = Document()
    doc.add_heading("Resume", 0)
    
    # Simple formatting: split by newlines
    for line in resume_content.split("\n"):
        if line.strip():
            doc.add_paragraph(line)

    file_path = UPLOADS_DIR / filename
    doc.save(file_path)
    return str(file_path)

def generate_pdf(docx_path: str, pdf_filename: str) -> str:
    """Convert DOCX to PDF using docx2pdf."""
    if not DOCX2PDF_AVAILABLE:
        print("docx2pdf not installed. PDF conversion skipped.")
        return docx_path
        
    pdf_path = UPLOADS_DIR / pdf_filename
    try:
        convert(docx_path, str(pdf_path))
        return str(pdf_path)
    except Exception as e:
        print(f"PDF conversion failed: {e}")
        return docx_path

def get_session_download_path(session_id: str, format: str) -> Optional[str]:
    """Check if download file exists for a session."""
    filename = f"{session_id}.{format}"
    file_path = UPLOADS_DIR / filename
    if file_path.exists():
        return str(file_path)
    return None
