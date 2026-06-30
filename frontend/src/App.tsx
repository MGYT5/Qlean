import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MainLayout } from "@/components/layout/MainLayout";
import { Dashboard } from "@/pages/Dashboard";
import { Desktop } from "@/pages/Desktop";
import { Organizer } from "@/pages/Organizer";
import { PlaceholderPage } from "@/pages/PlaceholderPage";
import type { NavItem } from "@/types";

const pageTitles: Record<NavItem, string> = {
  dashboard: "Dashboard",
  desktop: "Desktop",
  organizer: "AI Organizer",
  spaces: "Smart Spaces",
  timeline: "Timeline",
  tags: "Tags",
  rules: "Rules",
  storage: "Storage",
  cleanup: "Cleanup",
  duplicates: "Duplicates",
  settings: "Settings",
};

export default function App() {
  const [activeNav, setActiveNav] = useState<NavItem>("dashboard");

  const renderPage = () => {
    switch (activeNav) {
      case "dashboard":
        return <Dashboard />;
      case "desktop":
        return <Desktop />;
      case "organizer":
        return <Organizer />;
      default:
        return <PlaceholderPage title={pageTitles[activeNav]} />;
    }
  };

  return (
    <MainLayout activeNav={activeNav} onNavigate={setActiveNav}>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeNav}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="h-full"
        >
          {renderPage()}
        </motion.div>
      </AnimatePresence>
    </MainLayout>
  );
}
