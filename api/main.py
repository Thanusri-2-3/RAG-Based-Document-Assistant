from fastapi import FastAPI

from api.routes.documents import router as documents_router
from api.routes.query import router as query_router
from api.dependencies import vector_store
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="RAG Document Assistant",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # dev only
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {
        "message": "RAG API Running"
    }


@app.get("/status")
def status():
    try:
        document_count = vector_store.db._collection.count()

        return {
            "status": "healthy",
            "documents": document_count,
            "embedding_model": "sentence-transformers/all-MiniLM-L6-v2"
        }

    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }


app.include_router(documents_router)
app.include_router(query_router)