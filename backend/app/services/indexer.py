import asyncio
import hashlib
import os
from datetime import datetime
from pathlib import Path

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.models.file_index import IndexedFile


class IndexerState:
    is_running: bool = False
    files_indexed: int = 0
    total_files: int = 0
    last_indexed_at: datetime | None = None


indexer_state = IndexerState()


def _should_skip(path: Path) -> bool:
    path_str = str(path).lower()
    for excluded in settings.excluded_folders:
        if excluded.lower() in path_str:
            return True
    skip_names = {".git", "node_modules", "__pycache__", ".venv", "venv", "AppData"}
    return any(part in skip_names for part in path.parts)


def _hash_file(path: Path, max_bytes: int = 65536) -> str | None:
    try:
        h = hashlib.sha256()
        with open(path, "rb") as f:
            h.update(f.read(max_bytes))
        return h.hexdigest()
    except OSError:
        return None


async def index_locations(db: AsyncSession) -> None:
    if indexer_state.is_running:
        return

    indexer_state.is_running = True
    indexer_state.files_indexed = 0

    all_files: list[Path] = []
    desktop_path = Path.home() / "Desktop"

    for location in settings.scan_locations:
        loc = Path(location)
        if not loc.exists():
            continue
        for root, dirs, files in os.walk(loc):
            dirs[:] = [d for d in dirs if not _should_skip(Path(root) / d)]
            for name in files:
                fp = Path(root) / name
                if not _should_skip(fp):
                    all_files.append(fp)

    indexer_state.total_files = len(all_files)

    for fp in all_files:
        try:
            stat = fp.stat()
            ext = fp.suffix.lower().lstrip(".") or None
            content_hash = _hash_file(fp) if stat.st_size < 50_000_000 else None

            result = await db.execute(select(IndexedFile).where(IndexedFile.path == str(fp)))
            existing = result.scalar_one_or_none()

            data = {
                "name": fp.name,
                "extension": ext,
                "size_bytes": stat.st_size,
                "created_at": datetime.fromtimestamp(stat.st_ctime),
                "modified_at": datetime.fromtimestamp(stat.st_mtime),
                "content_hash": content_hash,
                "is_on_desktop": desktop_path in fp.parents or fp.parent == desktop_path,
                "indexed_at": datetime.utcnow(),
            }

            if existing:
                for k, v in data.items():
                    setattr(existing, k, v)
            else:
                db.add(IndexedFile(path=str(fp), **data))

            indexer_state.files_indexed += 1
            if indexer_state.files_indexed % 100 == 0:
                await db.commit()
                await asyncio.sleep(0)

        except OSError:
            continue

    await db.commit()
    indexer_state.last_indexed_at = datetime.utcnow()
    indexer_state.is_running = False


async def get_index_status(db: AsyncSession) -> dict:
    count_result = await db.execute(select(func.count()).select_from(IndexedFile))
    files_indexed = count_result.scalar() or 0
    total = indexer_state.total_files or files_indexed
    progress = (indexer_state.files_indexed / total * 100) if total else 100.0

    return {
        "is_running": indexer_state.is_running,
        "files_indexed": files_indexed,
        "total_files": total,
        "progress_percent": min(progress, 100.0),
        "last_indexed_at": indexer_state.last_indexed_at,
    }
