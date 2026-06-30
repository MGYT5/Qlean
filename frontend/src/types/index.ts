export interface DashboardStats {
  desktop_score: number;
  overall_score: number;
  files_on_desktop: number;
  duplicate_files: number;
  empty_folders: number;
  junk_size_bytes: number;
  largest_folder: string | null;
  recently_added: number;
  recent_downloads: number;
  ai_suggestions: number;
  storage_used_bytes: number;
  storage_total_bytes: number;
}

export interface CleanlinessScores {
  desktop: number;
  storage: number;
  organization: number;
  duplicates: number;
  overall: number;
}

export interface FileRecord {
  id: number;
  path: string;
  name: string;
  extension: string | null;
  size_bytes: number;
  modified_at: string | null;
  is_on_desktop: boolean;
  ai_category: string | null;
  ai_summary: string | null;
}

export interface IndexStatus {
  is_running: boolean;
  files_indexed: number;
  total_files: number;
  progress_percent: number;
  last_indexed_at: string | null;
}

export interface AIRecommendation {
  id: string;
  title: string;
  description: string;
  reason: string;
  action_type: string;
  file_count: number;
  estimated_savings_bytes: number;
}

export interface OrganizePlan {
  files_found: number;
  recommendations: AIRecommendation[];
  score_before: number;
  score_after: number;
  estimated_savings_bytes: number;
}

export type NavItem =
  | "dashboard"
  | "desktop"
  | "organizer"
  | "spaces"
  | "timeline"
  | "tags"
  | "rules"
  | "storage"
  | "cleanup"
  | "duplicates"
  | "settings";
