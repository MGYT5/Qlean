from fastapi import APIRouter

from app.api import dashboard, files, health, index, organizer, search

router = APIRouter()
router.include_router(health.router, tags=["health"])
router.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
router.include_router(index.router, prefix="/index", tags=["index"])
router.include_router(files.router, prefix="/files", tags=["files"])
router.include_router(search.router, prefix="/search", tags=["search"])
router.include_router(organizer.router, prefix="/organizer", tags=["organizer"])
