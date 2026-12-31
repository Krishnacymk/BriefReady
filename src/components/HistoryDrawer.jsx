import { AnimatePresence, motion } from 'framer-motion';
import { History, Trash2, X } from 'lucide-react';

export default function HistoryDrawer({
  isOpen,
  onClose,
  history,
  activeId,
  onLoadBrief,
  onDeleteBrief,
  onClearHistory,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 stroke-[1.5] text-zinc-950 dark:text-zinc-100" />
                <h2 className="font-sans text-sm font-semibold tabular-nums text-zinc-950 dark:text-zinc-100">
                  Saved briefs ({history.length})
                </h2>
              </div>
              <div className="flex items-center gap-2">
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearHistory}
                    className="px-2 py-1 font-mono text-xs font-medium text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                  >
                    Clear history
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1 text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-100"
                >
                  <X className="h-4 w-4 stroke-[1.5]" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
              {history.length === 0 ? (
                <div className="rounded-xl border border-zinc-200 bg-[#F6F8FB] p-6 text-center font-serif text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                  No saved briefs yet. Analyze a client request to save it locally in your browser.
                </div>
              ) : (
                history.map((item) => {
                  const score = item.readiness?.score ?? 0;
                  const isActive = item.id === activeId;
                  const scoreColor =
                    score >= 80
                      ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : score >= 50
                        ? 'bg-[#FFF546] text-zinc-950'
                        : 'bg-red-100 text-red-900 dark:bg-red-950/60 dark:text-red-300';

                  return (
                    <div
                      key={item.id}
                      className={`rounded-xl border p-3.5 transition-colors ${
                        isActive
                          ? 'border-2 border-zinc-950 bg-[#F6F8FB] dark:border-[#FFF546] dark:bg-zinc-950'
                          : 'border-zinc-200 bg-white hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onLoadBrief(item);
                            onClose();
                          }}
                          className="flex-1 text-left"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 font-mono text-xs font-medium tabular-nums ${scoreColor}`}
                            >
                              {score}%
                            </span>
                            <span className="truncate font-sans text-xs font-medium text-zinc-950 dark:text-zinc-100">
                              {item.brief?.projectTitle || 'Untitled Brief'}
                            </span>
                          </div>
                          <p className="mt-1.5 line-clamp-2 font-serif text-xs text-zinc-600 dark:text-zinc-400">
                            {item.rawText}
                          </p>
                          <p className="mt-1.5 font-mono text-[11px] text-zinc-500">
                            {new Date(item.updatedAt || item.createdAt).toLocaleString()}
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteBrief(item.id)}
                          title="Delete brief"
                          className="p-1 text-zinc-400 transition-colors hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5 stroke-[1.5]" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
