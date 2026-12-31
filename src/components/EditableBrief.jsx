import { useState } from 'react';
import { Check, Copy, Download, Plus, Printer, ShieldCheck, Trash2 } from 'lucide-react';
import {
  downloadWordDocument,
  formatBriefMarkdown,
  formatBriefText,
  formatClientConfirmationSummary,
  printBriefPdf,
} from '../utils/formatters';

const BRIEF_FIELDS = [
  { key: 'projectTitle', label: 'Project title' },
  { key: 'scopeSummary', label: 'Pages and scope' },
  { key: 'coreFeatures', label: 'Core features' },
  { key: 'contentOwnership', label: 'Content ownership' },
  { key: 'targetDeadline', label: 'Target deadline' },
  { key: 'budgetRange', label: 'Budget range' },
  { key: 'definitionOfDone', label: 'Definition of done' },
];

export default function EditableBrief({
  audit,
  onUpdateBriefField,
  onUpdateRevisionLimit,
  onToggleChecklist,
  onAddChecklistItem,
  onUpdateChecklistItem,
  onDeleteChecklistItem,
  onCopy,
}) {
  const [newTask, setNewTask] = useState('');
  const revIncluded = audit.revisionLimit?.included ?? 2;
  const revUsed = audit.revisionLimit?.used ?? 0;

  const pendingItems = audit.items.filter(
    (i) => i.status === 'Missing' || i.status === 'Unclear'
  );
  const outOfScopeItems = [
    ...audit.exclusions.map((e) => `${e.label} ("${e.source_quote}")`),
    ...audit.items.filter((i) => i.status === 'Out of Scope').map((i) => i.deliverable),
  ];

  const completedCount = audit.checklist.filter((c) => c.completed).length;
  const progress =
    audit.checklist.length > 0
      ? Math.round((completedCount / audit.checklist.length) * 100)
      : 0;

  const handleExportTxt = () => {
    const content = formatBriefText(audit);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `briefready-${audit.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    onCopy(null, 'Exported brief as .txt');
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    onAddChecklistItem(newTask.trim());
    setNewTask('');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-200 bg-[#F6F8FB] p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
          Click any field below to edit inline
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onCopy(formatClientConfirmationSummary(audit), 'Copied Client Confirmation Summary')
            }
            className="inline-flex items-center gap-1.5 border border-zinc-950 bg-[#FFF546] px-3 py-1.5 font-mono text-xs font-medium text-zinc-950 transition-colors hover:bg-[#f2e838]"
          >
            <ShieldCheck className="h-3.5 w-3.5 stroke-[1.5]" />
            <span>Copy sign-off summary</span>
          </button>
          <button
            type="button"
            onClick={() => onCopy(formatBriefMarkdown(audit), 'Copied Full Brief (Markdown)')}
            className="inline-flex items-center gap-1.5 border border-zinc-950 bg-white px-3 py-1.5 font-mono text-xs font-medium text-zinc-950 transition-colors hover:bg-zinc-950 hover:text-white dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            <Copy className="h-3.5 w-3.5 stroke-[1.5]" />
            <span>Copy Markdown</span>
          </button>
          <button
            type="button"
            onClick={() => {
              downloadWordDocument(audit);
              onCopy(null, 'Downloaded Word document (.doc)');
            }}
            className="inline-flex items-center gap-1.5 border border-zinc-950 bg-white px-3 py-1.5 font-mono text-xs font-medium text-zinc-950 transition-colors hover:bg-zinc-950 hover:text-white dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            <Download className="h-3.5 w-3.5 stroke-[1.5]" />
            <span>Word (.doc)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              printBriefPdf(audit);
              onCopy(null, 'Downloaded PDF');
            }}
            className="inline-flex items-center gap-1.5 border border-zinc-950 bg-white px-3 py-1.5 font-mono text-xs font-medium text-zinc-950 transition-colors hover:bg-zinc-950 hover:text-white dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            <Printer className="h-3.5 w-3.5 stroke-[1.5]" />
            <span>Download PDF</span>
          </button>
          <button
            type="button"
            onClick={handleExportTxt}
            className="inline-flex items-center gap-1.5 bg-zinc-950 px-3.5 py-1.5 font-mono text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Download className="h-3.5 w-3.5 stroke-[1.5]" />
            <span>Export .txt</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="font-mono text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Draft project brief
        </h3>

        <div className="mt-4 space-y-3">
          {BRIEF_FIELDS.map(({ key, label }) => {
            const val = audit.brief[key] || '';
            const isUnconfirmed = val.trim().toLowerCase() === 'to be confirmed' || !val.trim();

            return (
              <div
                key={key}
                className="rounded-xl border border-zinc-200 bg-[#F6F8FB] p-3.5 transition-colors focus-within:border-zinc-950 focus-within:bg-white dark:border-zinc-800 dark:bg-zinc-950 dark:focus-within:border-zinc-500"
              >
                <div className="flex items-center justify-between gap-2">
                  <label className="font-mono text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    {label}
                  </label>
                  {isUnconfirmed && (
                    <span className="border border-red-400/60 bg-red-50 px-2 py-0.5 font-mono text-[11px] text-red-800 dark:bg-red-950/60 dark:text-red-300">
                      To be confirmed
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  value={val}
                  onChange={(e) => onUpdateBriefField(key, e.target.value)}
                  className={`mt-1.5 w-full bg-transparent font-serif text-base focus:outline-none ${
                    isUnconfirmed
                      ? 'text-zinc-500 dark:text-zinc-400'
                      : 'text-zinc-950 dark:text-zinc-100'
                  }`}
                />
              </div>
            );
          })}

          {/* Revision Limit + Counter */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-[#F6F8FB] p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
            <div>
              <span className="font-mono text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Revision limit
              </span>
              <p className="mt-0.5 font-serif text-base text-zinc-950 dark:text-zinc-100">
                {revIncluded} rounds of changes included
              </p>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
              <button
                type="button"
                onClick={() =>
                  onUpdateRevisionLimit({
                    included: revIncluded,
                    used: Math.max(0, revUsed - 1),
                  })
                }
                className="h-7 w-7 border border-zinc-300 bg-white text-zinc-950 hover:border-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              >
                -
              </button>
              <span className="bg-[#FFF546] px-2.5 py-1 font-medium text-zinc-950">
                {revUsed} / {revIncluded} used
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdateRevisionLimit({
                    included: revIncluded,
                    used: revUsed + 1,
                  })
                }
                className="h-7 w-7 border border-zinc-300 bg-white text-zinc-950 hover:border-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-[#F6F8FB] p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <h4 className="font-mono text-xs font-medium tabular-nums text-amber-800 dark:text-amber-300">
            Pending confirmation ({pendingItems.length})
          </h4>
          <ul className="mt-2.5 space-y-1.5 font-serif text-sm text-zinc-600 dark:text-zinc-400">
            {pendingItems.length > 0 ? (
              pendingItems.map((item) => (
                <li key={item.id} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F59E0B]" />
                  <span>
                    <strong className="font-sans font-medium text-zinc-950 dark:text-zinc-100">
                      {item.deliverable}
                    </strong>{' '}
                    ({item.status})
                  </span>
                </li>
              ))
            ) : (
              <li>All core items confirmed.</li>
            )}
          </ul>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-[#F6F8FB] p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <h4 className="font-mono text-xs font-medium text-zinc-950 dark:text-zinc-200">
            Out of scope (not included)
          </h4>
          <ul className="mt-2.5 space-y-1.5 font-serif text-sm text-zinc-600 dark:text-zinc-400">
            {outOfScopeItems.length > 0 ? (
              outOfScopeItems.map((entry, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-950 dark:bg-zinc-400" />
                  <span>{entry}</span>
                </li>
              ))
            ) : (
              <li>
                No explicit exclusions yet. Mark an audit item as &ldquo;Out of Scope&rdquo; or
                paste negations like &ldquo;no login&rdquo;.
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-mono text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Deliverables checklist
            </h3>
            <p className="mt-0.5 font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
              {completedCount} of {audit.checklist.length} completed ({progress}%)
            </p>
          </div>
          <div className="h-2.5 w-32 overflow-hidden border border-zinc-300 bg-[#F6F8FB] dark:border-zinc-700 dark:bg-zinc-950">
            <div
              className="h-full bg-[#FFF546] transition-[width] duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {audit.checklist.map((item) => (
            <div
              key={item.id}
              className="group flex items-center gap-3 rounded-xl border border-zinc-200 bg-[#F6F8FB] px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <button
                type="button"
                onClick={() => onToggleChecklist(item.id)}
                className={`flex h-4 w-4 shrink-0 items-center justify-center border transition-colors ${
                  item.completed
                    ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                    : 'border-zinc-400 bg-white hover:border-zinc-950 dark:border-zinc-600 dark:bg-zinc-900'
                }`}
              >
                {item.completed && <Check className="h-3 w-3 stroke-[2.5]" />}
              </button>

              <input
                type="text"
                value={item.text}
                onChange={(e) => onUpdateChecklistItem(item.id, e.target.value)}
                className={`flex-1 bg-transparent text-xs focus:outline-none ${
                  item.completed
                    ? 'line-through text-zinc-500'
                    : 'text-zinc-950 dark:text-zinc-100'
                }`}
              />

              <button
                type="button"
                onClick={() => onDeleteChecklistItem(item.id)}
                className="p-1 text-zinc-400 opacity-0 transition-opacity hover:text-red-600 group-hover:opacity-100"
              >
                <Trash2 className="h-3.5 w-3.5 stroke-[1.5]" />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddTask} className="mt-3 flex gap-2">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Add deliverable item"
            className="flex-1 rounded-lg border border-zinc-200 bg-[#F6F8FB] px-3 py-2 text-xs text-zinc-950 placeholder-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 bg-zinc-950 px-3.5 py-2 font-mono text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950"
          >
            <Plus className="h-3.5 w-3.5 stroke-[1.5]" />
            <span>Add</span>
          </button>
        </form>
      </div>
    </div>
  );
}
