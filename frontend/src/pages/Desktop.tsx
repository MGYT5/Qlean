import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Monitor, File, RefreshCw } from "lucide-react";
import { api, formatBytes } from "@/lib/api";
import type { FileRecord } from "@/types";

export function Desktop() {
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.files
      .list(true)
      .then(setFiles)
      .catch(() => setFiles([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-6 h-6 text-qlean-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Monitor className="w-6 h-6 text-qlean-400" />
          Desktop
        </h2>
        <p className="text-sm text-white/50 mt-1">
          {files.length} file{files.length !== 1 ? "s" : ""} on your desktop
        </p>
      </div>

      {files.length === 0 ? (
        <div className="glass-card text-center py-12">
          <Monitor className="w-12 h-12 text-white/20 mx-auto mb-4" />
          <p className="text-white/50">No indexed desktop files yet.</p>
          <p className="text-sm text-white/30 mt-2">Run a scan from the Dashboard to index your desktop.</p>
        </div>
      ) : (
        <div className="grid gap-2">
          {files.map((file, i) => (
            <motion.div
              key={file.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              className="glass-hover rounded-xl px-4 py-3 flex items-center gap-3"
            >
              <File className="w-4 h-4 text-qlean-400 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{file.name}</p>
                <p className="text-xs text-white/40 truncate">{file.path}</p>
              </div>
              <span className="text-xs text-white/40 shrink-0">{formatBytes(file.size_bytes)}</span>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
