"""
RAG Chain Module

This module implements the intelligence layer of the document assistant,
orchestrating context retrieval from ChromaDB and response generation using ChatGroq.
"""

import os
import time
import logging
from typing import List, Dict, Any, Tuple, Optional

from dotenv import load_dotenv
from langchain_core.documents import Document
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_groq import ChatGroq

from ingestion.vector_store import VectorStore

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


# =====================================================================
# Custom Exceptions
# =====================================================================

class RAGChainError(Exception):
    """Base exception for RAG chain operations."""
    pass


class MissingAPIKeyError(RAGChainError):
    """Raised when the GROQ_API_KEY environment variable is missing."""
    pass


class EmptyVectorDatabaseError(RAGChainError):
    """Raised when retrieval is attempted on an empty vector database."""
    pass


class RetrievalError(RAGChainError):
    """Raised when there is a failure during context retrieval."""
    pass


class LLMGenerationError(RAGChainError):
    """Raised when there is a failure during LLM response generation."""
    pass


# =====================================================================
# RAG Chain Implementation
# =====================================================================

class RAGChain:
    """
    A class implementing the Retrieval-Augmented Generation (RAG) pipeline
    for a professional AI-powered document assistant.
    """

    def __init__(
        self,
        vector_store,
        model_name="llama-3.3-70b-versatile",
        temperature = 0.0
    ):
        """
        Initialize the RAGChain.

        Args:
            persist_directory (str): Path to ChromaDB store.
            collection_name (str): Name of ChromaDB collection.
            model_name (str): Groq LLM model name.
            temperature (float): Generation temperature.
            embedding_model (str): Embedding model name.

        Raises:
            MissingAPIKeyError: If GROQ_API_KEY is not set or invalid.
        """
        # Load environment variables
        load_dotenv()
        
        # Verify GROQ_API_KEY
        self.api_key = os.getenv("GROQ_API_KEY")
        if not self.api_key or self.api_key.strip() == "" or self.api_key == "your_groq_api_key_here":
            logger.error("GROQ_API_KEY is missing or placeholder in the environment.")
            raise MissingAPIKeyError(
                "GROQ_API_KEY is missing or invalid in environment. Please check your .env file."
            )

        self.model_name = model_name
        self.temperature = temperature

        # Initialize vector store

        self.vector_store = vector_store
        logger.info("Vector store connection successfully established.")
        
        # Initialize ChatGroq LLM
        try:
            logger.info(f"Initializing ChatGroq LLM with model: {model_name}")
            print("DEBUG MODEL:", model_name)
            self.llm = ChatGroq(
                model=model_name,
                temperature=temperature,
                api_key=self.api_key
            )
            logger.info("ChatGroq LLM initialized successfully.")
        except Exception as e:
            logger.error(f"Failed to initialize ChatGroq: {str(e)}")
            raise LLMGenerationError(f"LLM initialization failed: {str(e)}")

        # Placeholder: Conversation Memory
        # In a future release, this attribute will store a conversation memory object
        # (e.g., langchain.memory.ConversationBufferMemory) to persist chat history.
        self.memory = None  # PlaceHolder for conversation memory integration

    def retrieve_context(self, question: str) -> List[Tuple[Document, float]]:
        """
        Retrieve the top 3 most relevant context chunks for a given question.

        Args:
            question (str): The user's query.

        Returns:
            List[Tuple[Document, float]]: A list of (Document, score) tuples.

        Raises:
            EmptyVectorDatabaseError: If the vector store contains no documents.
            ValueError: If the query is empty.
            RetrievalError: For any other retrieval failures.
        """
        if not question or not question.strip():
            logger.error("Received empty question for retrieval.")
            raise ValueError("Question cannot be empty or whitespace.")

        # Check database count first
        try:
            doc_count = self.vector_store.get_collection_count()
            logger.info(f"Current vector database document count: {doc_count}")
            if doc_count == 0:
                logger.error("Retrieval failed: Vector database is empty.")
                raise EmptyVectorDatabaseError(
                    "The vector database contains no documents. Please ingest some documents before querying."
                )
        except EmptyVectorDatabaseError:
            raise
        except Exception as e:
            logger.error(f"Failed checking document collection count: {str(e)}")
            raise RetrievalError(f"Database error during availability check: {str(e)}")

        # Query vector store
        try:
            logger.info(f"Retrieving context for query: '{question}'")
            start_time = time.perf_counter()
            results = self.vector_store.similarity_search_with_score(question, k=3)
            elapsed_time_ms = (time.perf_counter() - start_time) * 1000

            logger.info(
                f"Retrieved {len(results)} chunks in {elapsed_time_ms:.2f}ms"
            )
            return results
        except Exception as e:
            logger.error(f"Failed during similarity search: {str(e)}")
            raise RetrievalError(f"Similarity search failed: {str(e)}")

    def generate_answer(self, question: str, context: List[Tuple[Document, float]]) -> str:
        """
        Generate a grounded answer based on the provided context.

        Args:
            question (str): The user's query.
            context (List[Tuple[Document, float]]): Retrieved context documents with similarity scores.

        Returns:
            str: The LLM generated grounded answer.

        Raises:
            LLMGenerationError: If LLM API invocation fails.
        """
        try:
            logger.info("Constructing prompt and invoking ChatGroq LLM...")
            start_time = time.perf_counter()

            # Format retrieved context for the prompt
            context_str = ""
            for idx, (doc, score) in enumerate(context, 1):
                source = doc.metadata.get("source", "Unknown file")
                # Handle potential 0-indexed page metadata
                page = doc.metadata.get("page", "Unknown")
                if isinstance(page, int):
                    page_str = f"Page {page + 1}"
                else:
                    page_str = f"Page {page}"
                
                chunk_id = doc.metadata.get("chunk_id", idx)
                
                context_str += (
                    f"--- [Document {idx}] (Source: {source}, {page_str}, Chunk Ref: {chunk_id}, Score: {score:.4f}) ---\n"
                    f"{doc.page_content.strip()}\n\n"
                )

            # Robust prompt template enforcing context grounding and avoiding hallucinations
            prompt_template = ChatPromptTemplate.from_messages([
                ("system", (
                    "You are a professional AI-powered document assistant. Your task is to answer the user's question using ONLY the provided retrieved context.\n\n"
                    "Rules:\n"
                    "1. Your answer must be strictly grounded in the provided retrieved context. Do not make up information, assume facts, or use pre-trained outside knowledge.\n"
                    "2. If the context does not contain the answer, state clearly and professionally: \"I'm sorry, but the provided documents do not contain the information needed to answer this question.\"\n"
                    "3. Keep your response concise, informative, and professional.\n"
                    "4. When you state a fact from the context, attribute it to its source by referencing the document label (e.g., [Document 1] or [Document 2]).\n"
                    "5. Do not hallucinate or extrapolate.\n\n"
                    "Retrieved Context:\n"
                    "{context}"
                )),
                ("human", "{question}")
            ])

            # Build and invoke chain
            chain = prompt_template | self.llm | StrOutputParser()
            
            # Send prompt to LLM and generate answer
            answer = chain.invoke({
                "context": context_str,
                "question": question
            })
            
            elapsed_time_ms = (time.perf_counter() - start_time) * 1000
            logger.info(f"LLM answer generated in {elapsed_time_ms:.2f}ms")
            
            return answer.strip()

        except Exception as e:
            logger.error(f"Error during LLM answer generation: {str(e)}")
            raise LLMGenerationError(f"LLM API failure: {str(e)}")

    def query(self, question: str) -> Dict[str, Any]:
        """
        Run the complete RAG pipeline: retrieval -> generation -> formatted output.

        Args:
            question (str): The user's query.

        Returns:
            Dict[str, Any]: A dictionary containing:
                - 'answer': The LLM generated response.
                - 'source_chunks': Detailed list of source attributions (file, page, ref, content, score).
                - 'metadata': Contextual metadata (latencies, collection count, model name).

        Raises:
            RAGChainError: Wrapped exceptions for failures in retrieval or generation.
        """
        logger.info(f"Starting pipeline query: '{question}'")
        pipeline_start = time.perf_counter()

        # Step 1: Context Retrieval
        retrieval_start = time.perf_counter()
        context = self.retrieve_context(question)
        retrieval_latency_ms = (time.perf_counter() - retrieval_start) * 1000

        # Step 2: Answer Generation
        generation_start = time.perf_counter()
        answer = self.generate_answer(question, context)
        generation_latency_ms = (time.perf_counter() - generation_start) * 1000

        total_latency_ms = (time.perf_counter() - pipeline_start) * 1000
        logger.info(f"Total pipeline latency: {total_latency_ms:.2f}ms")

        # Step 3: Format Source Attribution
        source_chunks = []
        for idx, (doc, score) in enumerate(context, 1):
            source_chunks.append({
                "reference": f"[Document {idx}]",
                "source_file": doc.metadata.get("source", "Unknown file"),
                "page_number": doc.metadata.get("page", "Unknown"),
                "chunk_reference": doc.metadata.get("chunk_id", "Unknown"),
                "content": doc.page_content,
                "score": float(score) if score is not None else None
            })

        db_count = 0
        try:
            db_count = self.vector_store.get_collection_count()
        except Exception:
            pass

        return {
            "answer": answer,
            "source_chunks": source_chunks,
            "metadata": {
                "retrieval_latency_ms": round(retrieval_latency_ms, 2),
                "generation_latency_ms": round(generation_latency_ms, 2),
                "total_latency_ms": round(total_latency_ms, 2),
                "model_name": self.model_name,
                "collection_count": db_count
            }
        }

    # =====================================================================
    # Extensibility Placeholders (do not implement yet)
    # =====================================================================

    def query_stream(self, question: str):
        """
        Placeholder for streaming responses.
        In a future update, this method will stream the output token-by-token
        using `self.llm.stream(...)` to integrate with websockets/SSE.
        """
        # TODO: Implement token streaming logic using ChatGroq stream API.
        raise NotImplementedError("Streaming is not yet implemented.")

    def get_memory_context(self) -> List[Any]:
        """
        Placeholder for conversation memory integration.
        In a future update, this method will retrieve previous conversation context
        and inject it into the LLM prompt to support multi-turn dialogue.
        """
        # TODO: Integrate conversation memory retrieval.
        raise NotImplementedError("Conversation memory is not yet implemented.")


# =====================================================================
# Test Main Block
# =====================================================================

def main():
    """
    Test main block to demonstrate RAGChain functionality.
    """
    print("=" * 60)
    print("RAG Chain Test Runner")
    print("=" * 60)
    
    try:
        # Initialize RAG Chain
        rag_chain = RAGChain()
        
        sample_question = "What is the primary topic of the ingested document?"
        print(f"\nAsking Question: '{sample_question}'")
        
        results = rag_chain.query(sample_question)
        
        print("\n--- Answer ---")
        print(results["answer"])
        
        print("\n--- Source Attribution ---")
        for chunk in results["source_chunks"]:
            print(f"- {chunk['reference']} | Source: {chunk['source_file']} | Page: {chunk['page_number']} | Score: {chunk['score']:.4f}")
            print(f"  Preview: {chunk['content'][:120]}...\n")
            
        print("\n--- Metadata ---")
        for k, v in results["metadata"].items():
            print(f"{k}: {v}")
            
    except MissingAPIKeyError as e:
        print(f"\n[Configuration Error] {str(e)}")
        print("Please edit the '.env' file in the project root with your GROQ_API_KEY:")
        print("GROQ_API_KEY=gsk_your_actual_key_here")
    except EmptyVectorDatabaseError as e:
        print(f"\n[Empty Database Error] {str(e)}")
        print("To query the RAG chain, please ingest a PDF file into the database first.")
        print("You can do this by running:")
        print("  python -m ingestion.vector_store")
        print("(Make sure you have placed 'test_document.pdf' in the root directory beforehand.)")
    except Exception as e:
        print(f"\n[Error] An unexpected error occurred: {str(e)}")


if __name__ == "__main__":
    main()
