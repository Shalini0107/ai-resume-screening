"""
ai/resume_processor/extractor.py — Resume Text Extraction
-----------------------------------------------------------
Extracts raw text from PDF and DOCX resume files.
This is Step 2 of our AI pipeline.
"""

import os
import PyPDF2
import docx
from typing import Optional


def extract_text_from_pdf(file_path: str) -> str:
    """
    Extract all text from a PDF file.
    Uses PyPDF2 to read each page and combine the text.
    """
    text = ""
    try:
        with open(file_path, "rb") as pdf_file:
            reader = PyPDF2.PdfReader(pdf_file)
            for page_num, page in enumerate(reader.pages):
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
    except Exception as e:
        raise ValueError(f"Failed to extract text from PDF: {str(e)}")

    if not text.strip():
        raise ValueError("Could not extract any text from PDF. The file may be scanned/image-based.")

    return text


def extract_text_from_docx(file_path: str) -> str:
    """
    Extract all text from a DOCX (Word) file.
    Uses python-docx to read paragraphs.
    """
    text = ""
    try:
        document = docx.Document(file_path)
        for paragraph in document.paragraphs:
            if paragraph.text.strip():
                text += paragraph.text + "\n"

        # Also extract text from tables inside the document
        for table in document.tables:
            for row in table.rows:
                for cell in row.cells:
                    if cell.text.strip():
                        text += cell.text + " "
                text += "\n"
    except Exception as e:
        raise ValueError(f"Failed to extract text from DOCX: {str(e)}")

    return text


def extract_resume_text(file_path: str) -> str:
    """
    Main function: Detect file type and extract text accordingly.
    Supports .pdf and .docx files.
    """
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"File not found: {file_path}")

    file_extension = os.path.splitext(file_path)[1].lower()

    if file_extension == ".pdf":
        return extract_text_from_pdf(file_path)
    elif file_extension == ".docx":
        return extract_text_from_docx(file_path)
    else:
        raise ValueError(f"Unsupported file type: {file_extension}. Only PDF and DOCX are allowed.")
