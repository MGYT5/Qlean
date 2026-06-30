from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.file_index import IndexedFile
from app.schemas import OrganizePlan, AIRecommendation
from app.services.scanner import compute_cleanliness_scores


async def generate_organize_plan(db: AsyncSession) -> OrganizePlan:
    scores = await compute_cleanliness_scores(db)

    desktop_result = await db.execute(
        select(IndexedFile).where(IndexedFile.is_on_desktop.is_(True))
    )
    desktop_files = list(desktop_result.scalars().all())

    screenshots = [f for f in desktop_files if "screenshot" in f.name.lower() or f.extension in ("png", "jpg")]
    zips = [f for f in desktop_files if f.extension == "zip"]
    pdfs = [f for f in desktop_files if f.extension == "pdf"]

    recommendations = []
    if screenshots:
        recommendations.append(
            AIRecommendation(
                id="move-screenshots",
                title=f"Move {len(screenshots)} screenshots",
                description="Screenshots clutter the desktop and belong in Pictures/Screenshots.",
                reason="Screenshot files detected on desktop based on filename and extension patterns.",
                action_type="move",
                file_count=len(screenshots),
                estimated_savings_bytes=0,
            )
        )
    if zips:
        savings = sum(f.size_bytes for f in zips)
        recommendations.append(
            AIRecommendation(
                id="archive-zips",
                title=f"Archive {len(zips)} ZIP files",
                description="Old archive files can be moved to an Archive folder.",
                reason="ZIP archives on the desktop are rarely accessed daily.",
                action_type="move",
                file_count=len(zips),
                estimated_savings_bytes=savings,
            )
        )
    if pdfs:
        recommendations.append(
            AIRecommendation(
                id="organize-pdfs",
                title=f"Organize {len(pdfs)} PDFs",
                description="PDF documents should live in Documents with appropriate subfolders.",
                reason="Multiple PDF files on desktop suggest document sprawl.",
                action_type="move",
                file_count=len(pdfs),
                estimated_savings_bytes=0,
            )
        )

    estimated_savings = sum(r.estimated_savings_bytes for r in recommendations)
    score_after = min(100, scores.desktop + len(recommendations) * 8)

    return OrganizePlan(
        files_found=len(desktop_files),
        recommendations=recommendations,
        score_before=scores.desktop,
        score_after=score_after,
        estimated_savings_bytes=estimated_savings,
    )
