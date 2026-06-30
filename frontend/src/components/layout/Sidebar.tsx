import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Monitor,
  Sparkles,
  Layers,
  Clock,
  Tag,
  GitBranch,
  HardDrive,
  Trash2,
  Copy,
  Settings,
} from "lucide-react";
import type { NavItem } from "@/types";

interface NavEntry {
  id: NavItem;
  label: string;
  icon: React.ElementType;
}

const navItems: NavEntry[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "desktop", label: "Desktop", icon: Monitor },
  { id: "organizer", label: "AI Organizer", icon: Sparkles },
  { id: "spaces", label: "Smart Spaces", icon: Layers },
  { id: "timeline", label: "Timeline", icon: Clock },
  { id: "tags", label: "Tags", icon: Tag },
  { id: "rules", label: "Rules", icon: GitBranch },
  { id: "storage", label: "Storage", icon: HardDrive },
  { id: "cleanup", label: "Cleanup", icon: Trash2 },
  { id: "duplicates", label: "Duplicates", icon: Copy },
  { id: "settings", label: "Settings", icon: Settings },
];

interface SidebarProps {
  activeNav: NavItem;
  onNavigate: (item: NavItem) => void;
}

export function Sidebar({ activeNav, onNavigate }: SidebarProps) {
  return (
    <aside className="w-60 shrink-0 flex flex-col glass border-r border-white/10">
      <div className="px-5 py-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-qlean-400 to-qlean-700 flex items-center justify-center shadow-lg shadow-qlean-600/30">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">Qlean</h1>
            <p className="text-[10px] text-white/40 uppercase tracking-widest">AI Organizer</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeNav === item.id;
          return (
            <motion.button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={isActive ? "nav-item-active w-full" : "nav-item w-full"}
              whileTap={{ scale: 0.98 }}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
              {isActive && (
                <motion.div
                  layoutId="nav-indicator"
                  className="ml-auto w-1.5 h-1.5 rounded-full bg-qlean-400"
                />
              )}
            </motion.button>
          );
        })}
      </nav>

      <div className="px-4 py-4 border-t border-white/10">
        <p className="text-[10px] text-white/30 text-center">
          Never move or delete without approval
        </p>
      </div>
    </aside>
  );
}
