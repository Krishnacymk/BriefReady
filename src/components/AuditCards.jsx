import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Plus,
  Quote,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { computeNineSlotSchema } from '../utils/briefAnalyzer';

const STATUS_FILTERS = ['All', 'Confirmed', 'Unclear', 'Missing', 'Out of Scope'];

const STATUS_STYLES = {
  Confirmed: {
    badge:
      'border-emerald-600/30 bg-emerald-50 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300',
    icon: CheckCircle2,
    iconColor: 'text-[#10B981]',
  },
  Unclear: {
    badge:
      'border-amber-600/30 bg-amber-50 text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/60 dark:text-amber-300',
    icon: AlertTriangle,
    iconColor: 'text-[#F59E0B]',
  },
  Missing: {
    badge:
      'border-red-600/30 bg-red-50 text-red-900 dark:border-red-500/30 dark:bg-red-950/60 dark:text-red-300',
    icon: XCircle,
    iconColor: 'text-[#EF4444]',
  },
  'Out of Scope': {
    badge:
      'border-zinc-300 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
    icon: Ban,
    iconColor: 'text-zinc-500',
  },
};

export default function AuditCards({
  rawText,
  items,
  redFlags,
  exclusions,
  selectedItemId,
  onHoverItem,
  onUpdateItem,
  onAddManualItem,
}) {
  const [filter, setFilter] = useState('All');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newStatus, setNewStatus] = useState('Confirmed');
  const [newNote, setNewNote] = useState('');

  const nineSlots = useMemo(() => computeNineSlotSchema(rawText, items), [rawText, items]);

  const filteredItems =
    filter === 'All' ? items : items.filter((item) => item.status === filter);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddManualItem({
      deliverable: newTitle.trim(),
      status: newStatus,
      note: newNote.trim() || 'Added manually by freelancer.',
    });
    setNewTitle('');
    setNewNote('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-4">
      {/* 9-Slot Brief Schema Coverage */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-medium text-zinc-950 dark:text-zinc-100">
            9-slot brief schema
          </span>
          <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
            <span className="text-zinc-500 dark:text-zinc-400">
              {nineSlots.detectedCount}/{nineSlots.total} detected
            </span>
            <span className="bg-[#FFF546] px-2 py-0.5 font-medium text-zinc-950">
              {nineSlots.confidence} confidence
            </span>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {nineSlots.slots.map((slot) => (
            <div
              key={slot.key}
              className="flex items-center justify-between rounded-lg border border-zinc-200 bg-[#F6F8FB] px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
            >
              <span className="truncate text-zinc-800 dark:text-zinc-200">{slot.label}</span>
              <span
                className={`ml-1.5 h-2 w-2 shrink-0 rounded-full ${
                  slot.status === 'Detected'
                    ? 'bg-[#10B981]'
                    : slot.status === 'Partial'
                      ? 'bg-[#F59E0B]'
                      : 'bg-[#EF4444]'
                }`}
                title={slot.status}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Red-Flag Scope Creep Radar */}
      {redFlags.length > 0 && (
        <div className="rounded-2xl border-2 border-zinc-950 bg-[#FFF546] p-4 dark:border-[#FFF546]">
          <div className="flex items-center gap-2 text-zinc-950">
            <ShieldAlert className="h-4 w-4 stroke-[1.5]" />
            <h3 className="font-mono text-xs font-medium tabular-nums">
              Red-flag scope creep radar ({redFlags.length})
            </h3>
          </div>
          <div className="mt-3 space-y-2.5">
            {redFlags.map((rf) => (
              <div
                key={rf.id}
                className="rounded-xl border border-zinc-950/15 bg-white p-3 text-xs dark:bg-zinc-950"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-sans font-medium text-zinc-950 dark:text-zinc-100">
                    {rf.label}
                  </span>
                  <span className="bg-[#F6F8FB] px-2 py-0.5 font-mono text-xs text-zinc-950 dark:bg-zinc-800 dark:text-zinc-200">
                    &ldquo;{rf.source_quote}&rdquo;
                  </span>
                </div>
                <p className="mt-1.5 font-serif text-sm text-zinc-600 dark:text-zinc-400">
                  <span className="font-sans font-medium text-zinc-950 dark:text-zinc-200">
                    How to protect yourself:{' '}
                  </span>
                  {rf.tip}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Explicit Exclusions Detected */}
      {exclusions.length > 0 && (
        <div className="rounded-2xl border border-zinc-200 bg-[#F6F8FB] p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-2 font-mono text-xs font-medium text-zinc-950 dark:text-zinc-200">
            <Ban className="h-3.5 w-3.5 stroke-[1.5] text-zinc-500" />
            <span>Negation handling — excluded from scope</span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {exclusions.map((ex) => (
              <span
                key={ex.id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs text-zinc-950 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
              >
                <span className="font-medium">{ex.label}</span>
                <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  (&ldquo;{ex.source_quote}&rdquo;)
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Filter Bar + Add Custom Item */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_FILTERS.map((st) => {
            const count =
              st === 'All' ? items.length : items.filter((i) => i.status === st).length;
            const active = filter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setFilter(st)}
                className={`px-3 py-1.5 font-mono text-xs font-medium tabular-nums transition-colors ${
                  active
                    ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                    : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-950 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-100'
                }`}
              >
                {st} <span className="ml-1 opacity-70">{count}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center gap-1.5 bg-zinc-950 px-3.5 py-1.5 font-mono text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          <Plus className="h-3.5 w-3.5 stroke-[1.5]" />
          <span>Add item</span>
        </button>
      </div>

      {/* Add Manual Item Form */}
      {showAddForm && (
        <form
          onSubmit={handleAdd}
          className="space-y-3 rounded-2xl border-2 border-zinc-950 bg-[#F6F8FB] p-4 dark:border-zinc-700 dark:bg-zinc-900"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Requirement or deliverable"
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-950 placeholder-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 sm:col-span-2"
            />
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-xs text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            >
              <option value="Confirmed">Confirmed</option>
              <option value="Unclear">Unclear</option>
              <option value="Missing">Missing</option>
              <option value="Out of Scope">Out of Scope</option>
            </select>
          </div>
          <input
            type="text"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Optional note or clarification"
            className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-950 placeholder-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 font-mono text-xs text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-zinc-950 px-4 py-1.5 font-mono text-xs font-medium text-white hover:bg-zinc-800 dark:bg-[#FFF546] dark:text-zinc-950"
            >
              Save item
            </button>
          </div>
        </form>
      )}

      {/* Audit Cards List */}
      <div className="space-y-2.5">
        {filteredItems.map((item) => {
          const style = STATUS_STYLES[item.status] || STATUS_STYLES.Missing;
          const Icon = style.icon;
          const isSelected = selectedItemId === item.id;

          return (
            <div
              key={item.id}
              id={`audit-card-${item.id}`}
              onMouseEnter={() => onHoverItem(item.id)}
              onMouseLeave={() => onHoverItem(null)}
              className={`rounded-2xl border p-4 transition-colors ${
                isSelected
                  ? 'border-2 border-zinc-950 bg-[#FFF546]/20 dark:border-[#FFF546] dark:bg-zinc-900'
                  : 'border-zinc-200 bg-white hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Icon className={`h-4 w-4 shrink-0 stroke-[1.5] ${style.iconColor}`} />
                  <span className="font-sans text-sm font-medium text-zinc-950 dark:text-zinc-100">
                    {item.deliverable}
                  </span>
                  {item.manual && (
                    <span className="bg-[#FFF546] px-1.5 py-0.5 font-mono text-[11px] font-medium text-zinc-950">
                      Added manually
                    </span>
                  )}
                  {item.sourceType === 'reply' && (
                    <span className="border border-emerald-500/40 bg-emerald-50 px-1.5 py-0.5 font-mono text-[11px] font-medium text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
                      From reply
                    </span>
                  )}
                </div>

                <select
                  value={item.status}
                  onChange={(e) => onUpdateItem(item.id, { status: e.target.value })}
                  className={`border px-2 py-1 font-mono text-xs font-medium focus:outline-none ${style.badge}`}
                >
                  <option value="Confirmed">Confirmed</option>
                  <option value="Unclear">Unclear</option>
                  <option value="Missing">Missing</option>
                  <option value="Out of Scope">Out of Scope</option>
                </select>
              </div>

              {item.source_quote && (
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-[#F6F8FB] px-2.5 py-1 text-xs text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
                  <Quote className="h-3 w-3 stroke-[1.5] text-zinc-500" />
                  <span className="font-mono">&ldquo;{item.source_quote}&rdquo;</span>
                </div>
              )}

              <input
                type="text"
                value={item.note || ''}
                onChange={(e) => onUpdateItem(item.id, { note: e.target.value })}
                placeholder="Add clarification note"
                className="mt-2.5 w-full rounded-lg border border-transparent bg-transparent px-1 py-1 font-serif text-sm text-zinc-600 transition-colors hover:border-zinc-200 focus:border-zinc-950 focus:bg-[#F6F8FB] focus:text-zinc-950 focus:outline-none dark:text-zinc-400 dark:hover:border-zinc-700 dark:focus:border-zinc-500 dark:focus:bg-zinc-950 dark:focus:text-zinc-100"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
