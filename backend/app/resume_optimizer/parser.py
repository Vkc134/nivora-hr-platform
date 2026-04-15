import os
import re
from typing import Optional
from fastapi import UploadFile, HTTPException

try:
    import pdfplumber
    PDFPLUMBER_AVAILABLE = True
except ImportError:
    PDFPLUMBER_AVAILABLE = False

try:
    from docx import Document
    DOCX_AVAILABLE = True
except ImportError:
    DOCX_AVAILABLE = False

def extract_text_from_pdf(file_path: str) -> str:
    if not PDFPLUMBER_AVAILABLE:
        # Fallback or error
        return ""
    try:
        text_parts = []
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text_parts.append(page_text)
        return "\n".join(text_parts)
    except Exception as e:
        print(f"PDF extraction failed: {e}")
        return ""

def extract_text_from_docx(file_path: str) -> str:
    if not DOCX_AVAILABLE:
        return ""
    try:
        doc = Document(file_path)
        return "\n".join([para.text for para in doc.paragraphs])
    except Exception as e:
        print(f"DOCX extraction failed: {e}")
        return ""

def extract_text_from_file(file_path: str) -> str:
    ext = os.path.splitext(file_path)[1].lower()
    if ext == ".pdf":
        return extract_text_from_pdf(file_path)
    elif ext == ".docx":
        return extract_text_from_docx(file_path)
    elif ext in [".txt", ".md"]:
        try:
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                return f.read()
        except:
            return ""
    return ""

async def parse_upload_file(file: UploadFile) -> str:
    # Save temporarily to parse
    temp_path = f"temp_{file.filename}"
    try:
        content = await file.read()
        with open(temp_path, "wb") as f:
            f.write(content)
        
        text = extract_text_from_file(temp_path)
        return text
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)
