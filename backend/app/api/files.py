from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.file_index import IndexedFile
from app.schemas import FileRecord

router = APIRouter()


@router.get("/", response_model=list[FileRecord])
async def list_files(
    desktop_only: bool = False,
    limit: int = Query(default=50, le=500),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(IndexedFile).order_by(IndexedFile.modified_at.desc()).limit(limit)
    if desktop_only:
        stmt = stmt.where(IndexedFile.is_on_desktop.is_(True))
    result = await db.execute(stmt)
    return [FileRecord.model_validate(f) for f in result.scalars().all()]
