from fastapi import APIRouter, HTTPException

from api.schemas import QueryRequest
from api.dependencies import rag

router = APIRouter(
    prefix="/query",
    tags=["Query"]
)


@router.post("")
def query_documents(request: QueryRequest):
    try:
        result = rag.query(request.question)

        return result

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )