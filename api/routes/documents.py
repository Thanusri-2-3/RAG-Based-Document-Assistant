from fastapi import APIRouter, UploadFile, File, HTTPException
import tempfile
import shutil
import os

from api.dependencies import vector_store

router = APIRouter(
    prefix="/documents",
    tags=["Documents"]
)

# Document Ingestion Endpoint
@router.post("/ingest")
async def ingest_document(
    file: UploadFile = File(...)
):
    """
    Upload a PDF and ingest it into ChromaDB
    """

    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported"
        )

    temp_path = None

    try:
        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=".pdf"
        ) as temp_file:

            shutil.copyfileobj(
                file.file,
                temp_file
            )

            temp_path = temp_file.name

        # Ingest into vector database
        vector_store.ingest_document(
            temp_path,
            file.filename
        )

        return {
            "status": "success",
            "filename": file.filename,
            "message": "Document ingested successfully"
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)

@router.get("")
def get_documents():

    try:
        return vector_store.get_documents()

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
@router.delete("/{filename}")
def delete_document(filename: str):

    try:
        return vector_store.delete_document(
            filename
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )