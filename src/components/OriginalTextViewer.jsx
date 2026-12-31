import { useMemo, useState } from 'react';
import { BookOpen, Edit3, Plus, RefreshCw, X } from 'lucide-react';
import { VAGUE_TERM_DICTIONARY } from '../utils/briefAnalyzer';

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export default function OriginalTextViewer({
  rawText,
  items,
  hoveredItemId,
  onSelectQuoteItem,
  onReanalyze,
  onAddVagueQuestion,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftText, setDraftText] = useState(rawText);
  const [activePopover, setActivePopover] = useState(null);

  const segments = useMemo(() => {
    const citedItems = items.filter(
      (i) => i.source_quote && (i.status === 'Confirmed' || i.status === 'Unclear')
    );
    if (!rawText || citedItems.length === 0) {
      return [{ text: rawText, item: null }];
    }

    const matches = [];
    for (const item of citedItems) {
      const re = new RegExp(escapeRegExp(item.source_quote), 'i');
      const m = re.exec(rawText);
      if (m) {
        matches.push({ start: m.index, end: m.index + m[0].length, item });
      }
    }

    matches.sort((a, b) => a.start - b.start || b.end - a.end);

    const nonOverlapping = [];
    let cursor = 0;
    for (const m of matches) {
      if (m.start >= cursor) {
        nonOverlapping.push(m);
        cursor = m.end;
      }
    }

    const out = [];
    let pos = 0;
    for (const m of nonOverlapping) {
      if (m.start > pos) {
        out.push({ text: rawText.slice(pos, m.start), item: null });
      }
      out.push({ text: rawText.slice(m.start, m.end), item: m.item });
      pos = m.end;
    }
    if (pos < rawText.length) {
      out.push({ text: rawText.slice(pos), item: null });
    }
    return out;
  }, [rawText, items]);

  const handleSaveEdit = () => {
    if (!draftText.trim()) return;
    onReanalyze(draftText);
    setIsEditing(false);
  };

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
        <div>
          <h2 className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
            Original request
          </h2>
          <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
            Click highlights to jump • Click amber words for tips
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setDraftText(rawText);
            setIsEditing(!isEditing);
          }}
          className="inline-flex items-center gap-1.5 border border-zinc-950 bg-white px-3 py-1.5 font-mono text-xs font-medium text-zinc-950 transition-colors hover:bg-[#FFF546] dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          <Edit3 className="h-3.5 w-3.5 stroke-[1.5]" />
          <span>{isEditing ? 'Cancel' : 'Edit source'}</span>
        </button>
      </div>

      <div className="p-5">
        {isEditing ? (
          <div className="space-y-3">
            <textarea
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              rows={8}
              className="w-full rounded-xl border border-zinc-950 bg-[#F6F8FB] p-4 font-serif text-base leading-relaxed text-zinc-950 focus:bg-white focus:outline-none dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                Manual items are preserved on re-analysis
              </span>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="inline-flex items-center gap-1.5 bg-zinc-950 px-4 py-2 font-mono text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-[#FFF546] dark:text-zinc-950 dark:hover:bg-[#f2e838]"
              >
                <RefreshCw className="h-3.5 w-3.5 stroke-[1.5]" />
                <span>Re-analyze</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="whitespace-pre-wrap rounded-xl border border-zinc-200 bg-[#F6F8FB] p-4 font-serif text-base leading-8 text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
            {segments.map((seg, idx) => {
              if (!seg.item) return <span key={idx}>{seg.text}</span>;

              const isConfirmed = seg.item.status === 'Confirmed';
              const isHighlighted = hoveredItemId === seg.item.id;
              const dict = seg.item.vagueTermKey
                ? VAGUE_TERM_DICTIONARY[seg.item.vagueTermKey]
                : null;

              return (
                <button
                  key={`${seg.item.id}-${idx}`}
                  type="button"
                  onClick={() => {
                    onSelectQuoteItem(seg.item.id);
                    if (dict) {
                      setActivePopover({ item: seg.item, dict });
                    } else {
                      setActivePopover(null);
                    }
                  }}
                  className={`mx-0.5 inline cursor-pointer px-1.5 py-0.5 font-medium transition-colors ${
                    isConfirmed
                      ? 'bg-emerald-200/80 text-emerald-950 ring-1 ring-emerald-500/50 hover:bg-emerald-300/80 dark:bg-emerald-900/60 dark:text-emerald-200'
                      : 'bg-amber-200/80 text-amber-950 ring-1 ring-amber-500/50 hover:bg-amber-300/80 dark:bg-amber-900/60 dark:text-amber-200'
                  } ${isHighlighted ? 'ring-2 ring-zinc-950 dark:ring-[#FFF546]' : ''}`}
                >
                  {seg.text}
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-4 font-mono text-xs text-zinc-500 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
            Confirmed quote
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
            Unclear or vague term
          </span>
        </div>

        {activePopover && (
          <div className="mt-4 rounded-xl border-2 border-zinc-950 bg-[#FFF546]/25 p-4 dark:border-[#FFF546] dark:bg-zinc-950">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 stroke-[1.5] text-zinc-950 dark:text-[#FFF546]" />
                <span className="font-mono text-xs font-medium text-zinc-950 dark:text-[#FFF546]">
                  Vague-term dictionary: &ldquo;{activePopover.dict.term}&rdquo;
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActivePopover(null)}
                className="p-0.5 text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-100"
              >
                <X className="h-3.5 w-3.5 stroke-[1.5]" />
              </button>
            </div>

            <div className="mt-2.5 space-y-2 text-xs">
              <p className="font-serif text-sm text-zinc-950 dark:text-zinc-200">
                <span className="font-sans font-medium">Why it&apos;s risky: </span>
                {activePopover.dict.whyRisky}
              </p>
              <p className="rounded-lg border border-zinc-200 bg-white p-2.5 font-serif text-sm text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
                <span className="font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Smart replacement:{' '}
                </span>
                {activePopover.dict.replacement}
              </p>
            </div>

            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  onAddVagueQuestion(activePopover.dict);
                  setActivePopover(null);
                }}
                className="inline-flex items-center gap-1.5 bg-zinc-950 px-3.5 py-2 font-mono text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-[#FFF546] dark:text-zinc-950"
              >
                <Plus className="h-3.5 w-3.5 stroke-[1.5]" />
                <span>Add to client questions</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
