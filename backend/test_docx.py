try:
    from docx import Document
    print("Successfully imported docx.Document")
except ImportError as e:
    print(f"ImportError: {e}")
except Exception as e:
    print(f"Exception: {e}")
