import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight, CheckCircle, RefreshCw, Info } from "lucide-react";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { api, formatBytes } from "@/lib/api";
import type { OrganizePlan } from "@/types";

export function Organizer() {
  const [plan, setPlan] = useState<OrganizePlan | null>(null);
  const [loading, setLoading] = useState(true);

  const loadPlan = () => {
    setLoading(true);
    api.organizer
      .plan()
      .then(setPlan)
      .catch(() => setPlan(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPlan();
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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-qlean-400" />
            AI Clean My Desktop
          </h2>
          <p className="text-sm text-white/50 mt-1">
            Preview recommendations before any files are moved
          </p>
        </div>
        <button
          onClick={loadPlan}
          className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-sm transition-colors"
        >
          Re-analyze
        </button>
      </div>

      {plan && (
        <>
          <div className="glass-card">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <h3 className="font-semibold">Analysis Complete</h3>
              <span className="text-sm text-white/50 ml-auto">{plan.files_found} files found</span>
            </div>

            <div className="flex items-center justify-center gap-12 py-6">
              <div className="text-center">
                <ScoreRing score={plan.score_before} label="Before" size="lg" />
              </div>
              <ArrowRight className="w-8 h-8 text-white/30" />
              <div className="text-center">
                <ScoreRing score={plan.score_after} label="After" size="lg" />
              </div>
            </div>

            {plan.estimated_savings_bytes > 0 && (
              <p className="text-center text-sm text-green-400">
                Estimated storage saved: {formatBytes(plan.estimated_savings_bytes)}
              </p>
            )}
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white/70">Recommendations</h3>
            {plan.recommendations.length === 0 ? (
              <div className="glass-card text-center py-8 text-white/50">
                Your desktop looks great! No recommendations at this time.
              </div>
            ) : (
              plan.recommendations.map((rec, i) => (
                <motion.div
                  key={rec.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="glass-card"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h4 className="font-medium text-white">{rec.title}</h4>
                      <p className="text-sm text-white/60 mt-1">{rec.description}</p>
                      <div className="flex items-start gap-2 mt-3 p-3 rounded-lg bg-white/5">
                        <Info className="w-4 h-4 text-qlean-400 shrink-0 mt-0.5" />
                        <p className="text-xs text-white/50">{rec.reason}</p>
                      </div>
                    </div>
                    <button
                      className="shrink-0 px-4 py-2 rounded-xl bg-qlean-600/20 text-qlean-300
                                 border border-qlean-500/30 hover:bg-qlean-600/30 text-sm transition-colors"
                      title="Preview only — execution requires approval (coming soon)"
                    >
                      Preview
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {plan.recommendations.length > 0 && (
            <div className="flex justify-end gap-3">
              <button className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-sm transition-colors">
                Dismiss All
              </button>
              <button
                className="px-5 py-2.5 rounded-xl bg-qlean-600 hover:bg-qlean-500 text-sm font-medium transition-colors"
                title="Execute requires user approval (coming soon)"
              >
                Approve & Execute
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
