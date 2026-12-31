import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ArrowRight, Check, MessageSquarePlus, X } from 'lucide-react';
import { analyzeReplyDiff } from '../utils/briefAnalyzer';

export default function ReplySimulatorDrawer({ isOpen, onClose, audit, onApplyProposals }) {
  const [replyText, setReplyText] = useState('');
  const [proposals, setProposals] = useState(null);

  const handleAnalyzeReply = () => {
    if (!replyText.trim() || !audit) return;
    const diff = analyzeReplyDiff(audit, replyText);
    setProposals(diff);
  };

  const toggleAccept = (id) => {
    setProposals((prev) =>
      prev.map((p) => (p.id === id ? { ...p, accepted: !p.accepted } : p))
    );
  };

  const handleApply = () => {
    const accepted = (proposals || []).filter((p) => p.accepted);
    onApplyProposals(accepted);
    setReplyText('');
    setProposals(null);
    onClose();
  };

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
            className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <MessageSquarePlus className="h-4 w-4 stroke-[1.5] text-zinc-950 dark:text-zinc-100" />
                <h2 className="font-sans text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                  Reply Simulator
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1 text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-100"
              >
                <X className="h-4 w-4 stroke-[1.5]" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <p className="font-serif text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Paste the client&apos;s follow-up email or WhatsApp reply below. BriefReady will
                propose <span className="font-mono text-xs text-zinc-950 dark:text-zinc-200">old → new</span>{' '}
                updates and flag contradictions with earlier answers.
              </p>

              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                rows={5}
                placeholder='e.g. "We need 5 pages with a contact form and Stripe checkout. Budget is $3,000 and target launch is July 10. We will provide all images and copy."'
                className="w-full rounded-xl border border-zinc-200 bg-[#F6F8FB] p-3.5 font-serif text-sm leading-relaxed text-zinc-950 placeholder-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
              />

              <button
                type="button"
                disabled={!replyText.trim()}
                onClick={handleAnalyzeReply}
                className="w-full bg-zinc-950 px-4 py-3 font-mono text-xs font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-40 dark:bg-[#FFF546] dark:text-zinc-950"
              >
                Preview proposed updates
              </button>

              {proposals !== null && (
                <div className="space-y-3 pt-2">
                  <h3 className="font-mono text-xs font-medium tabular-nums text-zinc-500 dark:text-zinc-400">
                    Proposed changes ({proposals.length})
                  </h3>

                  {proposals.length === 0 ? (
                    <div className="rounded-xl border border-zinc-200 bg-[#F6F8FB] p-4 font-serif text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                      No new confirmed requirements detected in this reply. Try including explicit
                      numbers, dates, features, or budget figures.
                    </div>
                  ) : (
                    proposals.map((p) => (
                      <div
                        key={p.id}
                        className={`rounded-xl border p-3.5 text-xs ${
                          p.contradiction
                            ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30'
                            : 'border-zinc-200 bg-[#F6F8FB] dark:border-zinc-800 dark:bg-zinc-950'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-sans font-medium text-zinc-950 dark:text-zinc-100">
                              {p.category}
                            </span>
                            {p.contradiction && (
                              <span className="ml-2 inline-flex items-center gap-1 bg-[#FFF546] px-1.5 py-0.5 font-mono text-[11px] font-medium text-zinc-950">
                                <AlertTriangle className="h-3 w-3 stroke-[1.5]" />
                                Contradicts earlier answer
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleAccept(p.id)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 font-mono text-xs font-medium transition-colors ${
                              p.accepted
                                ? 'bg-zinc-950 text-white dark:bg-[#FFF546] dark:text-zinc-950'
                                : 'border border-zinc-200 bg-white text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900'
                            }`}
                          >
                            <Check className="h-3 w-3 stroke-[1.5]" />
                            <span>{p.accepted ? 'Accept' : 'Rejected'}</span>
                          </button>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-xs">
                          <span className="bg-white px-2 py-0.5 text-zinc-500 line-through dark:bg-zinc-900">
                            {p.oldStatus}: {p.oldText}
                          </span>
                          <ArrowRight className="h-3 w-3 text-zinc-400" />
                          <span className="bg-emerald-100 px-2 py-0.5 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
                            {p.newStatus}: {p.newText}
                          </span>
                        </div>

                        <p className="mt-2 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                          Reply quote: &ldquo;{p.source_quote}&rdquo;
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {proposals && proposals.some((p) => p.accepted) && (
              <div className="border-t border-zinc-200 p-4 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={handleApply}
                  className="w-full bg-zinc-950 px-4 py-3 font-mono text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-[#FFF546] dark:text-zinc-950"
                >
                  Apply accepted updates and recalculate score
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
