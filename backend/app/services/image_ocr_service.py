# image_ocr_service.py
import pytesseract
from PIL import Image, ImageOps, ImageFilter
import io
import os
import sys

def find_tesseract_binary():
    """
    Search for Tesseract binary in common Windows locations.
    """
    if sys.platform != "win32":
        return None
        
    # 1. Check environment variable first
    env_path = os.getenv("TESSERACT_PATH")
    if env_path and os.path.exists(env_path):
        return env_path
        
    # 2. Check common installation paths for Tesseract on Windows
    common_paths = [
        r'C:\Program Files\Tesseract-OCR\tesseract.exe',
        r'C:\Program Files (x86)\Tesseract-OCR\tesseract.exe',
        os.path.join(os.environ.get('LOCALAPPDATA', ''), r'Tesseract-OCR\tesseract.exe'),
        os.path.join(os.environ.get('APPDATA', ''), r'Tesseract-OCR\tesseract.exe'),
    ]
    
    for path in common_paths:
        if os.path.exists(path):
            return path
    return None

from PIL import Image, ImageOps, ImageFilter, ImageEnhance

async def extract_text_from_image(image_bytes: bytes) -> str:
    """
    Extracts raw text from an image using pytesseract with professional enhancement.
    """
    if sys.platform == "win32":
        cmd_path = find_tesseract_binary()
        if cmd_path:
            pytesseract.pytesseract.tesseract_cmd = cmd_path

    try:
        image = Image.open(io.BytesIO(image_bytes))
        
        # --- Advanced Preprocessing ---
        # 1. Grayscale
        image = ImageOps.grayscale(image)
        
        # 2. Rescale (3x)
        width, height = image.size
        image = image.resize((width * 3, height * 3), Image.Resampling.LANCZOS)
        
        # 3. Professional Enhancements
        image = ImageOps.autocontrast(image)
        image = ImageEnhance.Contrast(image).enhance(2.0)
        image = ImageEnhance.Sharpness(image).enhance(2.0)
        
        # 4. Filter noise
        image = image.filter(ImageFilter.MedianFilter(size=3))
        
        # 5. Binarization (Thresholding)
        # Using a slightly more lenient threshold (128 is middle)
        image = image.point(lambda x: 0 if x < 150 else 255, mode='1')
        
        # Verify if tesseract is accessible
        try:
            pytesseract.get_tesseract_version()
        except Exception:
            raise Exception(
                "Tesseract-OCR engine not found. "
                "Please download and install it from: https://github.com/UB-Mannheim/tesseract/wiki "
                "After installation, ensure 'tesseract.exe' is in C:\\Program Files\\Tesseract-OCR folder."
            )

        # PSM 6 is usually best for tables once preprocessed
        text = pytesseract.image_to_string(image, config='--oem 3 --psm 6')
        return text
    except Exception as e:
        if "Tesseract-OCR engine not found" in str(e):
            raise e
        raise Exception(f"OCR failed: {str(e)}")
