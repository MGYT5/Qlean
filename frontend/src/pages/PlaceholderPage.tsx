import { motion } from "framer-motion";
import { Construction } from "lucide-react";

interface PlaceholderPageProps {
  title: string;
}

export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center h-64 gap-4"
    >
      <div className="w-16 h-16 rounded-2xl glass flex items-center justify-center">
        <Construction className="w-8 h-8 text-white/30" />
      </div>
      <h2 className="text-xl font-semibold text-white">{title}</h2>
      <p className="text-sm text-white/40">Coming soon in a future release.</p>
    </motion.div>
  );
}
