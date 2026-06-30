import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Monitor,
  Copy,
  FolderOpen,
  Trash2,
  HardDrive,
  FilePlus,
  Download,
  Sparkles,
  RefreshCw,
} from "lucide-react";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { StatCard } from "@/components/ui/StatCard";
import { api, formatBytes, formatNumber } from "@/lib/api";
import type { CleanlinessScores, DashboardStats, IndexStatus } from "@/types";

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [scores, setScores] = useState<CleanlinessScores | null>(null);
  const [indexStatus, setIndexStatus] = useState<IndexStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setError(null);
      const [s, sc, idx] = await Promise.all([
        api.dashboard.stats(),
        api.dashboard.scores(),
        api.index.status(),
      ]);
      setStats(s);
      setScores(sc);
      setIndexStatus(idx);
    } catch {
      setError("Cannot connect to Qlean backend. Start the API server on port 8742.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleStartIndex = async () => {
    await api.index.start();
    loadData();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-6 h-6 text-qlean-400 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-card max-w-lg mx-auto text-center space-y-4">
        <p className="text-white/70">{error}</p>
        <button
          onClick={loadData}
          className="px-4 py-2 rounded-xl bg-qlean-600 hover:bg-qlean-500 text-sm transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  const storagePercent = stats
    ? Math.round((stats.storage_used_bytes / stats.storage_total_bytes) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Dashboard</h2>
          <p className="text-sm text-white/50 mt-1">Your workspace at a glance</p>
        </div>
        <button
          onClick={handleStartIndex}
          disabled={indexStatus?.is_running}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-qlean-600/20 text-qlean-300
                     border border-qlean-500/30 hover:bg-qlean-600/30 disabled:opacity-50 text-sm transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${indexStatus?.is_running ? "animate-spin" : ""}`} />
          {indexStatus?.is_running
            ? `Indexing… ${Math.round(indexStatus.progress_percent)}%`
            : "Scan Files"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card lg:col-span-1 flex flex-col items-center justify-center gap-4 py-8"
        >
          <ScoreRing score={stats?.overall_score ?? 0} label="Overall Cleanliness" size="lg" />
          <div className="flex gap-6 mt-2">
            {scores &&
              Object.entries(scores)
                .filter(([k]) => k !== "overall")
                .map(([key, val]) => (
                  <ScoreRing key={key} score={val} label={key.charAt(0).toUpperCase() + key.slice(1)} />
                ))}
          </div>
        </motion.div>

        <div className="lg:col-span-2 grid grid-cols-2 md:grid-cols-3 gap-4">
          <StatCard label="Files on Desktop" value={formatNumber(stats?.files_on_desktop ?? 0)} icon={Monitor} delay={0.05} />
          <StatCard label="Duplicates" value={formatNumber(stats?.duplicate_files ?? 0)} icon={Copy} delay={0.1} />
          <StatCard label="Empty Folders" value={formatNumber(stats?.empty_folders ?? 0)} icon={FolderOpen} delay={0.15} />
          <StatCard label="Junk Size" value={formatBytes(stats?.junk_size_bytes ?? 0)} icon={Trash2} delay={0.2} />
          <StatCard label="Largest Folder" value={stats?.largest_folder ?? "—"} icon={HardDrive} delay={0.25} />
          <StatCard label="Recently Added" value={formatNumber(stats?.recently_added ?? 0)} icon={FilePlus} delay={0.3} />
          <StatCard label="Recent Downloads" value={formatNumber(stats?.recent_downloads ?? 0)} icon={Download} delay={0.35} />
          <StatCard label="AI Suggestions" value={formatNumber(stats?.ai_suggestions ?? 0)} icon={Sparkles} delay={0.4} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card">
          <h3 className="text-sm font-semibold text-white/70 mb-4">Storage Usage</h3>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-white/50">Used</span>
              <span className="text-white">{formatBytes(stats?.storage_used_bytes ?? 0)}</span>
            </div>
            <div className="h-3 rounded-full bg-white/5 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${storagePercent}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full rounded-full bg-gradient-to-r from-qlean-500 to-qlean-400"
              />
            </div>
            <div className="flex justify-between text-xs text-white/40">
              <span>{storagePercent}% used</span>
              <span>{formatBytes(stats?.storage_total_bytes ?? 0)} total</span>
            </div>
          </div>
        </div>

        <div className="glass-card">
          <h3 className="text-sm font-semibold text-white/70 mb-4">Index Status</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-white/50">Files indexed</span>
              <span className="text-white">{formatNumber(indexStatus?.files_indexed ?? 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">Desktop score</span>
              <span className="text-white">{stats?.desktop_score ?? 0} / 100</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">Last scan</span>
              <span className="text-white">
                {indexStatus?.last_indexed_at
                  ? new Date(indexStatus.last_indexed_at).toLocaleString()
                  : "Never"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
