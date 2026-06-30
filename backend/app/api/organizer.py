from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas import OrganizePlan
from app.services.organizer import generate_organize_plan

router = APIRouter()


@router.get("/plan", response_model=OrganizePlan)
async def get_organize_plan(db: AsyncSession = Depends(get_db)):
    return await generate_organize_plan(db)
