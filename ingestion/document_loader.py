"""
Document Loader Module

This module provides functionality for loading and processing PDF documents
using LangChain's document loaders and text splitters.
"""

import logging
from pathlib import Path
from typing import List

from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


class DocumentLoader:
    """
    A class for loading and processing PDF documents.
    
    This class handles PDF document loading, text extraction, and chunking
    for use in RAG (Retrieval-Augmented Generation) systems.
    """
    
    def __init__(self, chunk_size: int = 500, chunk_overlap: int = 50):
        """
        Initialize the DocumentLoader.
        
        Args:
            chunk_size (int): Maximum size of text chunks. Default is 500.
            chunk_overlap (int): Number of characters to overlap between chunks. Default is 50.
        """
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap,
            length_function=len,
            separators=["\n\n", "\n", ". ", " ", ""]
        )
        logger.info(f"DocumentLoader initialized with chunk_size={chunk_size}, chunk_overlap={chunk_overlap}")
    
    def load_pdf(self, file_path: str) -> List[Document]:
        """
        Load a PDF document and extract text from all pages.
        
        Args:
            file_path (str): Path to the PDF file.
            
        Returns:
            List[Document]: List of Document objects containing text from each page.
            
        Raises:
            FileNotFoundError: If the specified file does not exist.
            ValueError: If the file is not a PDF.
            Exception: For other loading errors.
        """
        path = Path(file_path)
        
        # Validate file existence
        if not path.exists():
            logger.error(f"File not found: {file_path}")
            raise FileNotFoundError(f"File not found: {file_path}")
        
        # Validate file extension
        if path.suffix.lower() != '.pdf':
            logger.error(f"Invalid file type: {file_path}. Expected PDF file.")
            raise ValueError(f"Invalid file type: {file_path}. Expected PDF file.")
        
        try:
            logger.info(f"Loading PDF file: {file_path}")
            loader = PyPDFLoader(str(path))
            documents = loader.load()
            logger.info(f"Successfully loaded {len(documents)} pages from PDF")
            return documents
        except Exception as e:
            logger.error(f"Error loading PDF file {file_path}: {str(e)}")
            raise Exception(f"Error loading PDF file: {str(e)}")
    
    def split_documents(self, documents: List[Document]) -> List[Document]:
        """
        Split documents into smaller chunks using RecursiveCharacterTextSplitter.
        
        Args:
            documents (List[Document]): List of Document objects to split.
            
        Returns:
            List[Document]: List of chunked Document objects.
            
        Raises:
            ValueError: If no documents are provided.
            Exception: For other splitting errors.
        """
        if not documents:
            logger.error("No documents provided for splitting")
            raise ValueError("No documents provided for splitting")
        
        try:
            logger.info(f"Splitting {len(documents)} documents into chunks")
            chunks = self.text_splitter.split_documents(documents)
            logger.info(f"Successfully split documents into {len(chunks)} chunks")
            return chunks
        except Exception as e:
            logger.error(f"Error splitting documents: {str(e)}")
            raise Exception(f"Error splitting documents: {str(e)}")
    
    def load_and_split(self, file_path: str) -> List[Document]:
        """
        Load a PDF document and split it into chunks in one operation.
        
        This is a convenience method that combines load_pdf and split_documents.
        
        Args:
            file_path (str): Path to the PDF file.
            
        Returns:
            List[Document]: List of chunked Document objects.
            
        Raises:
            FileNotFoundError: If the specified file does not exist.
            ValueError: If the file is not a PDF or no documents are provided.
            Exception: For other loading or splitting errors.
        """
        try:
            documents = self.load_pdf(file_path)
            chunks = self.split_documents(documents)
            
            # Clean the chunks by removing excessive whitespace
            cleaned_chunks = self._clean_chunks(chunks)
            logger.info(f"Loaded and split {file_path} into {len(cleaned_chunks)} cleaned chunks")
            
            return cleaned_chunks
        except Exception as e:
            logger.error(f"Error in load_and_split for {file_path}: {str(e)}")
            raise
    
    def _clean_chunks(self, chunks: List[Document]) -> List[Document]:
        """
        Clean document chunks by removing excessive whitespace.
        
        Args:
            chunks (List[Document]): List of Document objects to clean.
            
        Returns:
            List[Document]: List of cleaned Document objects.
        """
        cleaned_chunks = []
        for chunk in chunks:
            # Remove excessive whitespace while preserving paragraph structure
            cleaned_text = ' '.join(chunk.page_content.split())
            if cleaned_text.strip():  # Only keep non-empty chunks
                chunk.page_content = cleaned_text
                cleaned_chunks.append(chunk)
        
        logger.info(f"Cleaned {len(chunks)} chunks, kept {len(cleaned_chunks)} non-empty chunks")
        return cleaned_chunks


def main():
    """
    Test main block to demonstrate DocumentLoader functionality.
    """
    print("Document Loader Test")
    print("=" * 50)
    
    # Create a DocumentLoader instance
    loader = DocumentLoader(chunk_size=500, chunk_overlap=50)
    
    # Example usage (requires a test PDF file)
    test_pdf_path = "test_document.pdf"
    
    try:
        # Check if test file exists
        if Path(test_pdf_path).exists():
            print(f"\nLoading test PDF: {test_pdf_path}")
            chunks = loader.load_and_split(test_pdf_path)
            
            print(f"\nSuccessfully loaded and split into {len(chunks)} chunks")
            print(f"\nFirst chunk preview:")
            print("-" * 50)
            print(chunks[0].page_content[:200] + "..." if len(chunks[0].page_content) > 200 else chunks[0].page_content)
        else:
            print(f"\nTest PDF file not found: {test_pdf_path}")
            print("To test the loader, place a PDF file named 'test_document.pdf' in the project root.")
            print("\nExample usage:")
            print("  loader = DocumentLoader()")
            print("  chunks = loader.load_and_split('your_document.pdf')")
            print(f"  print(f'Loaded {{len(chunks)}} chunks')")
    
    except Exception as e:
        print(f"\nError during test: {str(e)}")


if __name__ == "__main__":
    main()
