from datetime import datetime
from pydantic import BaseModel


class DashboardStats(BaseModel):
    desktop_score: int
    overall_score: int
    files_on_desktop: int
    duplicate_files: int
    empty_folders: int
    junk_size_bytes: int
    largest_folder: str | None
    recently_added: int
    recent_downloads: int
    ai_suggestions: int
    storage_used_bytes: int
    storage_total_bytes: int


class CleanlinessScores(BaseModel):
    desktop: int
    storage: int
    organization: int
    duplicates: int
    overall: int


class FileRecord(BaseModel):
    id: int
    path: str
    name: str
    extension: str | None
    size_bytes: int
    modified_at: datetime | None
    is_on_desktop: bool
    ai_category: str | None
    ai_summary: str | None

    model_config = {"from_attributes": True}


class SearchResult(BaseModel):
    files: list[FileRecord]
    total: int
    query: str


class IndexStatus(BaseModel):
    is_running: bool
    files_indexed: int
    total_files: int
    progress_percent: float
    last_indexed_at: datetime | None


class AIRecommendation(BaseModel):
    id: str
    title: str
    description: str
    reason: str
    action_type: str
    file_count: int
    estimated_savings_bytes: int


class OrganizePlan(BaseModel):
    files_found: int
    recommendations: list[AIRecommendation]
    score_before: int
    score_after: int
    estimated_savings_bytes: int


class HealthResponse(BaseModel):
    status: str
    version: str
    ai_provider: str
