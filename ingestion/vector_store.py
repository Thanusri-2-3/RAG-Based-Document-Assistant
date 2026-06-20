"""
Vector Store Module

This module provides functionality for creating and managing a ChromaDB vector database
with HuggingFace embeddings for document storage and similarity search.
"""

import logging
from pathlib import Path
from typing import List, Optional, Dict, Any

from langchain_huggingface import HuggingFaceEmbeddings
from langchain_chroma import Chroma
from langchain_core.documents import Document
from langchain_core.vectorstores import VectorStore

from ingestion.document_loader import DocumentLoader

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


class VectorStore:
    """
    A class for managing ChromaDB vector database with HuggingFace embeddings.
    
    This class handles document ingestion, embedding generation, and similarity search
    for RAG (Retrieval-Augmented Generation) systems.
    """
    
    def __init__(
        self,
        persist_directory: str = "./chroma_db",
        embedding_model: str = "sentence-transformers/all-MiniLM-L6-v2",
        collection_name: str = "documents"
    ):
        """
        Initialize the VectorStore with ChromaDB and HuggingFace embeddings.
        
        Args:
            persist_directory (str): Directory to persist the ChromaDB database. Default is "./chroma_db".
            embedding_model (str): HuggingFace embedding model name. Default is "all-MiniLM-L6-v2".
            collection_name (str): Name of the ChromaDB collection. Default is "documents".
        """
        self.persist_directory = persist_directory
        self.embedding_model = embedding_model
        self.collection_name = collection_name
        
        # Create persist directory if it doesn't exist
        Path(persist_directory).mkdir(parents=True, exist_ok=True)
        
        # Initialize embeddings
        logger.info(f"Loading embedding model: {embedding_model}")
        self.embeddings = HuggingFaceEmbeddings(
            model_name=embedding_model,
            model_kwargs={'device': 'cpu'},
            encode_kwargs={'normalize_embeddings': True}
        )
        logger.info("Embedding model loaded successfully")
        
        # Initialize ChromaDB
        logger.info(f"Initializing ChromaDB with persist directory: {persist_directory}")
        self.db = Chroma(
            persist_directory=persist_directory,
            embedding_function=self.embeddings,
            collection_name=collection_name
        )
        logger.info("ChromaDB initialized successfully")
        
        # Initialize document loader
        self.document_loader = DocumentLoader()
    
    def ingest_document(
            self,
            pdf_path: str,
            original_filename: str = None
    ) -> int:
        """
        Ingest a PDF document into the vector database.
        
        This method loads the PDF, splits it into chunks, generates embeddings,
        and stores them in ChromaDB with metadata including source page information.
        
        Args:
            pdf_path (str): Path to the PDF file to ingest.
            
        Returns:
            int: Number of document chunks added to the database.
            
        Raises:
            FileNotFoundError: If the PDF file does not exist.
            ValueError: If the file is not a PDF.
            Exception: For other ingestion errors.
        """
        try:
            logger.info(f"Starting ingestion for: {pdf_path}")
            
            # Load and split the document
            chunks = self.document_loader.load_and_split(pdf_path)
            
            if not chunks:
                logger.warning(f"No chunks generated from document: {pdf_path}")
                return 0
            
            # Add metadata to chunks
            source_name = (
                original_filename
                if original_filename
                else Path(pdf_path).name
            )
            for i, chunk in enumerate(chunks):
                # Preserve existing metadata and add source information
                metadata = chunk.metadata or {}
                metadata.update({
                    "source": source_name,
                    "source_file": source_name,
                    "source_path": str(Path(pdf_path).absolute()),
                    "chunk_id": i,
                    "total_chunks": len(chunks)
                })
                chunk.metadata = metadata
            
            # Add documents to ChromaDB
            logger.info(f"Adding {len(chunks)} chunks to vector database")
            self.db.add_documents(chunks)
            
            # Persist the database
            self.db.persist()
            logger.info(f"Successfully ingested {len(chunks)} chunks from {pdf_path}")
            
            return len(chunks)
            
        except FileNotFoundError as e:
            logger.error(f"File not found: {pdf_path}")
            raise
        except ValueError as e:
            logger.error(f"Invalid file: {pdf_path} - {str(e)}")
            raise
        except Exception as e:
            logger.error(f"Error ingesting document {pdf_path}: {str(e)}")
            raise Exception(f"Error ingesting document: {str(e)}")
    
    def similarity_search(
        self,
        query: str,
        k: int = 4,
        filter_metadata: Optional[Dict[str, Any]] = None
    ) -> List[Document]:
        """
        Perform similarity search on the vector database.
        
        Args:
            query (str): Query text to search for.
            k (int): Number of results to return. Default is 4.
            filter_metadata (Optional[Dict[str, Any]]): Optional metadata filter for search.
            
        Returns:
            List[Document]: List of most similar documents.
            
        Raises:
            ValueError: If query is empty.
            Exception: For other search errors.
        """
        if not query or not query.strip():
            logger.error("Empty query provided for similarity search")
            raise ValueError("Query cannot be empty")
        
        try:
            logger.info(f"Performing similarity search for query: '{query}' (k={k})")
            
            search_kwargs = {'k': k}
            if filter_metadata:
                search_kwargs['filter'] = filter_metadata
            
            results = self.db.similarity_search(
                query=query,
                **search_kwargs
            )
            
            logger.info(f"Found {len(results)} results for query")
            return results
            
        except Exception as e:
            logger.error(f"Error during similarity search: {str(e)}")
            raise Exception(f"Error during similarity search: {str(e)}")
    
    def similarity_search_with_score(
        self,
        query: str,
        k: int = 4,
        filter_metadata: Optional[Dict[str, Any]] = None
    ) -> List[tuple[Document, float]]:
        """
        Perform similarity search with relevance scores.
        
        Args:
            query (str): Query text to search for.
            k (int): Number of results to return. Default is 4.
            filter_metadata (Optional[Dict[str, Any]]): Optional metadata filter for search.
            
        Returns:
            List[tuple[Document, float]]: List of (document, score) tuples sorted by relevance.
            
        Raises:
            ValueError: If query is empty.
            Exception: For other search errors.
        """
        if not query or not query.strip():
            logger.error("Empty query provided for similarity search with score")
            raise ValueError("Query cannot be empty")
        
        try:
            logger.info(f"Performing similarity search with score for query: '{query}' (k={k})")
            
            search_kwargs = {'k': k}
            if filter_metadata:
                search_kwargs['filter'] = filter_metadata
            
            results = self.db.similarity_search_with_score(
                query=query,
                **search_kwargs
            )
            
            logger.info(f"Found {len(results)} results with scores for query")
            return results
            
        except Exception as e:
            logger.error(f"Error during similarity search with score: {str(e)}")
            raise Exception(f"Error during similarity search with score: {str(e)}")
    
    def get_collection_count(self) -> int:
        """
        Get the total number of documents in the collection.
        
        Returns:
            int: Number of documents in the collection.
        """
        try:
            count = self.db._collection.count()
            logger.info(f"Collection contains {count} documents")
            return count
        except Exception as e:
            logger.error(f"Error getting collection count: {str(e)}")
            return 0
    
    def delete_collection(self) -> bool:
        """
        Delete the entire collection from the vector database.
        
        Returns:
            bool: True if deletion was successful, False otherwise.
        """
        try:
            logger.warning(f"Deleting collection: {self.collection_name}")
            self.db.delete_collection()
            logger.info("Collection deleted successfully")
            return True
        except Exception as e:
            logger.error(f"Error deleting collection: {str(e)}")
            return False
    def get_documents(self):
        try:
            collection = self.db.get()
            metadatas = collection.get("metadatas", [])
            document_map = {}
            for metadata in metadatas:
                filename = metadata.get(
                    "source_file",
                    metadata.get("source", "Unknown")
                )
                
                if filename not in document_map:
                    document_map[filename] = 0
                
                document_map[filename] += 1
            
            return [
                {
                    "filename": filename,
                    "chunks": count
                }
                for filename, count in document_map.items()
            ]
        except Exception as e:
            raise Exception(str(e))
    
    def delete_document(self, filename: str):
        collection = self.db.get()
        ids_to_delete = []
        for idx, metadata in enumerate(
            collection["metadatas"]
        ):
            source = metadata.get(
                "source_file",
                metadata.get("source")
            )
            
            if source == filename:
                ids_to_delete.append(
                    collection["ids"][idx]
                )
        
        if ids_to_delete:
            self.db.delete(ids=ids_to_delete)
        return {
            "deleted_chunks": len(ids_to_delete)
        }
        
def main():
    """
    Test main block to demonstrate VectorStore functionality.
    """
    print("Vector Store Test")
    print("=" * 50)
    
    # Create a VectorStore instance
    vector_store = VectorStore(
        persist_directory="./chroma_db",
        embedding_model="sentence-transformers/all-MiniLM-L6-v2"
    )
    
    # Check current collection count
    initial_count = vector_store.get_collection_count()
    print(f"\nInitial collection count: {initial_count}")
    
    # Example usage (requires a test PDF file)
    test_pdf_path = "test_document.pdf"
    
    try:
        # Check if test file exists
        if Path(test_pdf_path).exists():
            print(f"\nIngesting test PDF: {test_pdf_path}")
            chunks_added = vector_store.ingest_document(test_pdf_path, "test_document.pdf")
            print(f"Successfully added {chunks_added} chunks to vector database")
            
            # Test similarity search
            query = "What is this document about?"
            print(f"\nPerforming similarity search for: '{query}'")
            results = vector_store.similarity_search(query, k=2)
            
            print(f"\nFound {len(results)} results:")
            for i, doc in enumerate(results, 1):
                print(f"\n--- Result {i} ---")
                print(f"Source: {doc.metadata.get('source', 'Unknown')}")
                print(f"Page: {doc.metadata.get('page', 'Unknown')}")
                print(f"Content: {doc.page_content[:150]}...")
        else:
            print(f"\nTest PDF file not found: {test_pdf_path}")
            print("To test the vector store, place a PDF file named 'test_document.pdf' in the project root.")
            print("\nExample usage:")
            print("  vector_store = VectorStore()")
            print("  chunks_added = vector_store.ingest_document('your_document.pdf')")
            print("  results = vector_store.similarity_search('your query', k=4)")
            print(f"  print(f'Found {{len(results)}} results')")
    
    except Exception as e:
        print(f"\nError during test: {str(e)}")
    
    # Final collection count
    final_count = vector_store.get_collection_count()
    print(f"\nFinal collection count: {final_count}")


if __name__ == "__main__":
    main()
