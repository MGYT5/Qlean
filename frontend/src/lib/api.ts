const API_BASE = "http://127.0.0.1:8742/api";

async function fetchJson<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

export const api = {
  health: () => fetchJson<{ status: string; version: string }>("/health"),

  dashboard: {
    stats: () => fetchJson<import("@/types").DashboardStats>("/dashboard/stats"),
    scores: () => fetchJson<import("@/types").CleanlinessScores>("/dashboard/scores"),
  },

  index: {
    status: () => fetchJson<import("@/types").IndexStatus>("/index/status"),
    start: () => fetchJson<{ message: string }>("/index/start", { method: "POST" }),
  },

  files: {
    list: (desktopOnly = false) =>
      fetchJson<import("@/types").FileRecord[]>(`/files/?desktop_only=${desktopOnly}`),
  },

  search: {
    query: (q: string) =>
      fetchJson<{ files: import("@/types").FileRecord[]; total: number; query: string }>(
        `/search/?q=${encodeURIComponent(q)}`
      ),
    chat: (message: string) =>
      fetchJson<{ response: string }>("/search/chat", {
        method: "POST",
        body: JSON.stringify({ message }),
      }),
  },

  organizer: {
    plan: () => fetchJson<import("@/types").OrganizePlan>("/organizer/plan"),
  },
};

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function formatNumber(n: number): string {
  return n.toLocaleString();
}
