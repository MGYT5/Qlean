from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas import CleanlinessScores, DashboardStats
from app.services.scanner import compute_cleanliness_scores, compute_dashboard_stats

router = APIRouter()


@router.get("/stats", response_model=DashboardStats)
async def get_stats(db: AsyncSession = Depends(get_db)):
    return await compute_dashboard_stats(db)


@router.get("/scores", response_model=CleanlinessScores)
async def get_scores(db: AsyncSession = Depends(get_db)):
    return await compute_cleanliness_scores(db)
