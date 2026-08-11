import pdfplumber
import fitz  # PyMuPDF
import os

class PDFParserService:
    @staticmethod
    def extract_text(file_path: str) -> str:
        """
        Extracts text from a PDF file using multiple methods for better coverage.
        """
        full_text = ""
        
        # Method 1: pdfplumber (Better for structured text/tables)
        try:
            with pdfplumber.open(file_path) as pdf:
                for page in pdf.pages:
                    text = page.extract_text()
                    if text:
                        full_text += text + "\n"
        except Exception as e:
            if os.path.exists(file_path) and file_path.lower().endswith('.pdf'):
                print(f"DEBUG: pdfplumber failed on {file_path}: {e}")

        # Method 2: PyMuPDF (Backup/Faster)
        if not full_text:
            try:
                doc = fitz.open(file_path)
                for page in doc:
                    full_text += page.get_text()
                doc.close()
            except Exception as e:
                if os.path.exists(file_path) and file_path.lower().endswith('.pdf'):
                    print(f"DEBUG: PyMuPDF failed on {file_path}: {e}")
                
        return full_text.strip()

# Example usage (for testing)
if __name__ == "__main__":
    # parser = PDFParserService()
    # print(parser.extract_text("path/to/sample.pdf"))
    pass
