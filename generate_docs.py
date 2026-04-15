
import os
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH

def create_pitch_deck(output_path, image_path):
    doc = Document()
    
    # --- Cover Page ---
    if os.path.exists(image_path):
        try:
            doc.add_picture(image_path, width=Inches(6))
        except:
            pass # Skip if image loading fails
    
    title = doc.add_heading('Nexzibyte', 0)
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    
    subtitle = doc.add_paragraph('Investment Pitch & Platform Overview')
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
    
    doc.add_page_break()
    
    # --- 1. Executive Summary ---
    doc.add_heading('1. Executive Summary', level=1)
    p = doc.add_paragraph(
        "Nexzibyte is an intelligent, high-performance career navigation platform designed "
        "to bridge the gap between education and employment. Powered by next-gen neural matching, "
        "the ecosystem connects students, job seekers, and recruiters on a unified intelligence layer."
    )
    
    # --- 2. The Problem ---
    doc.add_heading('2. The Problem: The "Career Gap"', level=1)
    doc.add_paragraph("Information Asymmetry: Students don't know which skills are in demand.", style='List Bullet')
    doc.add_paragraph("Manual Overhead: HR teams spend 70% of their time screening irrelevant resumes.", style='List Bullet')
    doc.add_paragraph("Static Job Boards: Lack dynamic matching and real-time skill alignment.", style='List Bullet')
    
    # --- 3. The Solution ---
    doc.add_heading('3. The Solution', level=1)
    doc.add_paragraph("For Candidates: AI-driven career mapping and match scores.", style='List Bullet')
    doc.add_paragraph("For HR: Enterprise-grade candidate management and parsing.", style='List Bullet')
    doc.add_paragraph("For Admin: Real-time ecosystem analytics.", style='List Bullet')
    
    # --- 4. Key Product Pillars ---
    doc.add_heading('4. Key Product Pillars', level=1)
    doc.add_heading('Neural Matching Engine', level=2)
    doc.add_paragraph("Proprietary system calculating Match Scores (0-100) analyzing candidate skills against job requirements.")
    
    doc.add_heading('Global Scraper Subsystem', level=2)
    doc.add_paragraph("Automated background workers (Playwright) ingesting data from Tech Giants and ATS platforms (Workday, Greenhouse).")
    
    # --- 5. Technical Superiority ---
    doc.add_heading('5. Technical Superiority', level=1)
    doc.add_paragraph("Backend: FastAPI (Python) with Beanie NoSQL ODM.", style='List Bullet')
    doc.add_paragraph("Frontend: React + Vite with High-Fidelity Glassmorphism UI.", style='List Bullet')
    doc.add_paragraph("Security: JWT-based RBAC and encrypted data layers.", style='List Bullet')
    
    # --- 6. Business Model ---
    doc.add_heading('6. Business Model', level=1)
    table = doc.add_table(rows=1, cols=3)
    hdr_cells = table.rows[0].cells
    hdr_cells[0].text = 'Tier'
    hdr_cells[1].text = 'Target'
    hdr_cells[2].text = 'Key Features'
    
    data = [
        ('Basic', 'Students', 'Job discovery, Match score'),
        ('Premium', 'Job Seekers', 'AI Advisor, Resume Audit'),
        ('Enterprise', 'Companies', 'Bulk access, Advanced filters')
    ]
    
    for tier, target, feat in data:
        row_cells = table.add_row().cells
        row_cells[0].text = tier
        row_cells[1].text = target
        row_cells[2].text = feat
    
    # --- 7. Roadmap ---
    doc.add_heading('7. Roadmap', level=1)
    doc.add_paragraph("Phase 1: Core AI matching & Multi-source scraping.", style='List Bullet')
    doc.add_paragraph("Phase 2: LLM Integration (OpenAI/Claude) for career coaching.", style='List Bullet')
    doc.add_paragraph("Phase 3: Predictive hiring analytics and Vector search.", style='List Bullet')
    
    # --- 8. Financial Opportunity ---
    doc.add_heading('8. Financial Opportunity', level=1)
    doc.add_paragraph("Seeking funding for: Engineering scale, Proprietary LLM development, and B2B market expansion.")
    
    doc.save(output_path)

def create_product_details(output_path):
    doc = Document()
    doc.add_heading('Nexzibyte - Product Specification', 0)
    
    doc.add_heading('Technical Architecture', level=1)
    doc.add_paragraph("The platform utilizes a Modular Monolith architecture with a decoupled React frontend and a FastAPI backend.")
    
    doc.add_heading('Feature Matrix', level=1)
    table = doc.add_table(rows=1, cols=3)
    hdr_cells = table.rows[0].cells
    hdr_cells[0].text = 'Feature'
    hdr_cells[1].text = 'Description'
    hdr_cells[2].text = 'Status'
    
    features = [
        ('Match Score', 'Real-time 0-100 skill matching', 'LIVE'),
        ('Resume Parser', 'Rule-based data extraction', 'LIVE'),
        ('Job Scrapers', 'Playwright workers for global sourcing', 'LIVE'),
        ('Admin Audit', 'Complete visibility into system actions', 'LIVE')
    ]
    
    for f, d, s in features:
        row_cells = table.add_row().cells
        row_cells[0].text = f
        row_cells[1].text = d
        row_cells[2].text = s
    
    doc.save(output_path)

if __name__ == "__main__":
    # Base directory for artifacts
    base_dir = r"C:\Users\donth\.gemini\antigravity\brain\c8016004-2240-4469-a8cc-58bac8e274d3"
    # Try to find the image
    img_name = "career_compass_ai_pitch_cover_1773335492865.png"
    img_path = os.path.join(base_dir, img_name)
    
    # Output paths in the brain directory
    pitch_path = os.path.join(base_dir, "Career_Compass_AI_Pitch_Deck.docx")
    details_path = os.path.join(base_dir, "Career_Compass_AI_Product_Details.docx")
    
    create_pitch_deck(pitch_path, img_path)
    create_product_details(details_path)
    print(f"Documents generated at: {base_dir}")
