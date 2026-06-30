from sqlalchemy import or_, select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.file_index import IndexedFile
from app.schemas import FileRecord


async def search_files(db: AsyncSession, query: str, limit: int = 50) -> tuple[list[FileRecord], int]:
    q = query.strip().lower()
    if not q:
        stmt = select(IndexedFile).order_by(IndexedFile.modified_at.desc()).limit(limit)
        count_stmt = select(func.count()).select_from(IndexedFile)
    else:
        pattern = f"%{q}%"
        filters = or_(
            IndexedFile.name.ilike(pattern),
            IndexedFile.path.ilike(pattern),
            IndexedFile.extension.ilike(pattern),
            IndexedFile.ai_category.ilike(pattern),
            IndexedFile.ai_summary.ilike(pattern),
        )
        stmt = select(IndexedFile).where(filters).order_by(IndexedFile.modified_at.desc()).limit(limit)
        count_stmt = select(func.count()).select_from(IndexedFile).where(filters)

    result = await db.execute(stmt)
    files = [FileRecord.model_validate(f) for f in result.scalars().all()]
    count_result = await db.execute(count_stmt)
    total = count_result.scalar() or len(files)

    return files, total
