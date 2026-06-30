import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Sparkles, Bell, User, RefreshCw, X, Send } from "lucide-react";
import { api } from "@/lib/api";

interface TopBarProps {
  onSearch?: (query: string) => void;
}

export function TopBar({ onSearch }: TopBarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showAI, setShowAI] = useState(false);
  const [aiMessage, setAiMessage] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.(searchQuery);
  };

  const handleAIChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiMessage.trim()) return;
    setAiLoading(true);
    try {
      const res = await api.search.chat(aiMessage);
      setAiResponse(res.response);
    } catch {
      setAiResponse("Could not reach the AI backend. Make sure the Qlean API is running.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <>
      <header className="h-16 shrink-0 flex items-center gap-4 px-6 glass border-b border-white/10">
        <form onSubmit={handleSearch} className="flex-1 max-w-xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Search files… try "PDF from last Tuesday"'
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10
                         text-sm text-white placeholder:text-white/30
                         focus:outline-none focus:border-qlean-500/50 focus:ring-1 focus:ring-qlean-500/30
                         transition-all"
            />
          </div>
        </form>

        <div className="flex items-center gap-2">
          <TopBarButton icon={Sparkles} label="AI Assistant" onClick={() => setShowAI(true)} accent />
          <TopBarButton icon={Bell} label="Notifications" />
          <TopBarButton icon={User} label="Profile" />
          <TopBarButton icon={RefreshCw} label="Sync" />
        </div>
      </header>

      <AnimatePresence>
        {showAI && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
            onClick={() => setShowAI(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card w-full max-w-lg mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-qlean-400" />
                  <h2 className="text-lg font-semibold">AI Assistant</h2>
                </div>
                <button onClick={() => setShowAI(false)} className="p-1 rounded-lg hover:bg-white/10">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {aiResponse && (
                <div className="mb-4 p-3 rounded-xl bg-white/5 text-sm text-white/80 leading-relaxed">
                  {aiResponse}
                </div>
              )}

              <form onSubmit={handleAIChat} className="flex gap-2">
                <input
                  type="text"
                  value={aiMessage}
                  onChange={(e) => setAiMessage(e.target.value)}
                  placeholder="Organize my desktop, find old files…"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm
                             focus:outline-none focus:border-qlean-500/50"
                />
                <button
                  type="submit"
                  disabled={aiLoading}
                  className="px-4 py-2.5 rounded-xl bg-qlean-600 hover:bg-qlean-500 disabled:opacity-50 transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function TopBarButton({
  icon: Icon,
  label,
  onClick,
  accent,
}: {
  icon: React.ElementType;
  label: string;
  onClick?: () => void;
  accent?: boolean;
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      title={label}
      className={`p-2.5 rounded-xl transition-colors ${
        accent
          ? "bg-qlean-600/20 text-qlean-300 hover:bg-qlean-600/30"
          : "text-white/50 hover:text-white hover:bg-white/10"
      }`}
    >
      <Icon className="w-4 h-4" />
    </motion.button>
  );
}
