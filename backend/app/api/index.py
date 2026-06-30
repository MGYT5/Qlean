import asyncio

from fastapi import APIRouter, BackgroundTasks, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import async_session, get_db
from app.schemas import IndexStatus
from app.services.indexer import get_index_status, index_locations, indexer_state

router = APIRouter()


async def _run_index():
    async with async_session() as db:
        await index_locations(db)


@router.get("/status", response_model=IndexStatus)
async def status(db: AsyncSession = Depends(get_db)):
    data = await get_index_status(db)
    return IndexStatus(**data)


@router.post("/start")
async def start_index(background_tasks: BackgroundTasks):
    if indexer_state.is_running:
        return {"message": "Indexing already in progress"}
    background_tasks.add_task(_run_index)
    return {"message": "Indexing started"}
