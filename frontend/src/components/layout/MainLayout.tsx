import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import type { NavItem } from "@/types";

interface MainLayoutProps {
  activeNav: NavItem;
  onNavigate: (item: NavItem) => void;
  children: React.ReactNode;
}

export function MainLayout({ activeNav, onNavigate, children }: MainLayoutProps) {
  return (
    <div className="h-screen flex bg-slate-950 overflow-hidden">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-qlean-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
      </div>

      <Sidebar activeNav={activeNav} onNavigate={onNavigate} />

      <div className="flex-1 flex flex-col min-w-0 relative">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
