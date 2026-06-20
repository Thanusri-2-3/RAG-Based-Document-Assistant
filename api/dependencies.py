from retrieval.rag_chain import RAGChain
from ingestion.vector_store import VectorStore

vector_store = VectorStore()

rag = RAGChain(
    vector_store=vector_store
)