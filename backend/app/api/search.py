from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas import SearchResult
from app.services.ai_provider import get_ai_provider
from app.services.search import search_files

router = APIRouter()


class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    response: str


@router.get("/", response_model=SearchResult)
async def search(
    q: str = Query(default=""),
    limit: int = Query(default=50, le=200),
    db: AsyncSession = Depends(get_db),
):
    files, total = await search_files(db, q, limit)
    return SearchResult(files=files, total=total, query=q)


@router.post("/chat", response_model=ChatResponse)
async def ai_chat(body: ChatRequest, db: AsyncSession = Depends(get_db)):
    files, _ = await search_files(db, "", limit=20)
    context = "\n".join(f"- {f.name} ({f.path})" for f in files[:20])
    provider = get_ai_provider()
    response = await provider.chat(body.message, context)
    return ChatResponse(response=response)
