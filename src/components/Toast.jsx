import { CheckCircle2, Info } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export default function Toast({ toast }) {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 border border-zinc-950 bg-[#FFF546] px-4 py-3 font-mono text-xs font-medium text-zinc-950 shadow-sm dark:border-[#FFF546]"
        >
          {toast.type === 'info' ? (
            <Info className="h-4 w-4 shrink-0 stroke-[1.5]" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 stroke-[1.5]" />
          )}
          <span>{toast.message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
