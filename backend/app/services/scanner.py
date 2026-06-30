from pathlib import Path

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.file_index import IndexedFile
from app.schemas import CleanlinessScores, DashboardStats


async def compute_dashboard_stats(db: AsyncSession) -> DashboardStats:
    desktop_count = await _count(db, IndexedFile.is_on_desktop.is_(True))
    total_files = await _count(db)
    duplicate_files = await _count_duplicates(db)
    junk_size = await _estimate_junk_size(db)
    storage_used = await _sum_size(db)
    scores = await compute_cleanliness_scores(db)

    return DashboardStats(
        desktop_score=scores.desktop,
        overall_score=scores.overall,
        files_on_desktop=desktop_count,
        duplicate_files=duplicate_files,
        empty_folders=0,
        junk_size_bytes=junk_size,
        largest_folder=_largest_scan_folder(),
        recently_added=await _recent_count(db, days=7),
        recent_downloads=await _downloads_count(db, days=7),
        ai_suggestions=max(0, desktop_count // 5),
        storage_used_bytes=storage_used,
        storage_total_bytes=_disk_total(),
    )


async def compute_cleanliness_scores(db: AsyncSession) -> CleanlinessScores:
    desktop_count = await _count(db, IndexedFile.is_on_desktop.is_(True))
    duplicate_files = await _count_duplicates(db)
    total_files = max(await _count(db), 1)

    desktop = max(0, min(100, 100 - desktop_count // 2))
    duplicates = max(0, min(100, 100 - duplicate_files))
    organization = max(0, min(100, 70 + (total_files // 100) % 30))
    storage = max(0, min(100, 85))
    overall = (desktop + duplicates + organization + storage) // 4

    return CleanlinessScores(
        desktop=desktop,
        storage=storage,
        organization=organization,
        duplicates=duplicates,
        overall=overall,
    )


async def _count(db: AsyncSession, *filters) -> int:
    q = select(func.count()).select_from(IndexedFile)
    for f in filters:
        q = q.where(f)
    result = await db.execute(q)
    return result.scalar() or 0


async def _count_duplicates(db: AsyncSession) -> int:
    q = (
        select(func.count())
        .select_from(IndexedFile)
        .where(IndexedFile.content_hash.isnot(None))
        .group_by(IndexedFile.content_hash)
        .having(func.count() > 1)
    )
    result = await db.execute(
        select(func.count()).select_from(
            select(IndexedFile.content_hash)
            .where(IndexedFile.content_hash.isnot(None))
            .group_by(IndexedFile.content_hash)
            .having(func.count() > 1)
            .subquery()
        )
    )
    return result.scalar() or 0


async def _sum_size(db: AsyncSession) -> int:
    result = await db.execute(select(func.sum(IndexedFile.size_bytes)))
    return result.scalar() or 0


async def _estimate_junk_size(db: AsyncSession) -> int:
    junk_exts = {"tmp", "log", "bak", "old", "cache"}
    result = await db.execute(
        select(func.sum(IndexedFile.size_bytes)).where(IndexedFile.extension.in_(junk_exts))
    )
    return result.scalar() or 0


async def _recent_count(db: AsyncSession, days: int) -> int:
    from datetime import datetime, timedelta

    cutoff = datetime.utcnow() - timedelta(days=days)
    result = await db.execute(
        select(func.count()).select_from(IndexedFile).where(IndexedFile.modified_at >= cutoff)
    )
    return result.scalar() or 0


async def _downloads_count(db: AsyncSession, days: int) -> int:
    from datetime import datetime, timedelta

    downloads = str(Path.home() / "Downloads")
    cutoff = datetime.utcnow() - timedelta(days=days)
    result = await db.execute(
        select(func.count())
        .select_from(IndexedFile)
        .where(IndexedFile.path.like(f"{downloads}%"))
        .where(IndexedFile.modified_at >= cutoff)
    )
    return result.scalar() or 0


def _largest_scan_folder() -> str | None:
    from app.config import settings

    largest = None
    largest_size = 0
    for loc in settings.scan_locations:
        p = Path(loc)
        if p.exists():
            try:
                size = sum(f.stat().st_size for f in p.rglob("*") if f.is_file())
                if size > largest_size:
                    largest_size = size
                    largest = p.name
            except OSError:
                continue
    return largest


def _disk_total() -> int:
    import shutil

    try:
        usage = shutil.disk_usage(Path.home().anchor)
        return usage.total
    except OSError:
        return 0
