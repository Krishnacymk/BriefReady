import { useMemo, useState } from 'react';
import { Copy, FileText, MailWarning, ShieldAlert, Sliders } from 'lucide-react';
import {
  analyzeChangeRequest,
  BRIEF_TEMPLATES,
  generateLatePaymentReminders,
  generateRevisionPolicy,
} from '../utils/briefAnalyzer';

const SUBTABS = [
  { id: 'change', label: 'Change-order check', icon: ShieldAlert },
  { id: 'revision', label: 'Revision policy', icon: Sliders },
  { id: 'payment', label: 'Late payment', icon: MailWarning },
  { id: 'templates', label: '8 Templates', icon: FileText },
];

export default function FreelanceToolkit({ audit, onLoadTemplate, onCopy }) {
  const [subtab, setSubtab] = useState('change');

  // 1. Change-order state
  const [newScopeReq, setNewScopeReq] = useState('');
  const [hourlyRate, setHourlyRate] = useState(85);
  const changeResult = useMemo(
    () =>
      newScopeReq.trim()
        ? analyzeChangeRequest(audit.rawText, newScopeReq, hourlyRate)
        : null,
    [audit.rawText, newScopeReq, hourlyRate]
  );

  // 2. Revision policy state
  const [rounds, setRounds] = useState(2);
  const [extraFee, setExtraFee] = useState(150);
  const [feedbackDays, setFeedbackDays] = useState(3);
  const [scope, setScope] = useState('Light changes');
  const [tone, setTone] = useState('Formal');
  const revisionClause = useMemo(
    () => generateRevisionPolicy({ rounds, extraFee, feedbackDays, scope, tone }),
    [rounds, extraFee, feedbackDays, scope, tone]
  );

  // 3. Late payment state
  const [clientName, setClientName] = useState('Acme Studio');
  const [invoiceNumber, setInvoiceNumber] = useState('INV-104');
  const [amountDue, setAmountDue] = useState('$1,500');
  const [dueDate, setDueDate] = useState('14 days ago');
  const reminders = useMemo(
    () => generateLatePaymentReminders({ clientName, invoiceNumber, amountDue, dueDate }),
    [clientName, invoiceNumber, amountDue, dueDate]
  );

  return (
    <div className="space-y-4">
      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-zinc-200 bg-[#F6F8FB] p-1.5 dark:border-zinc-800 dark:bg-zinc-900">
        {SUBTABS.map((t) => {
          const Icon = t.icon;
          const active = subtab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubtab(t.id)}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 px-3 py-2 font-mono text-xs font-medium transition-colors ${
                active
                  ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                  : 'text-zinc-600 hover:bg-white hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5 stroke-[1.5]" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. Mid-Project Change-Order Check */}
      {subtab === 'change' && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
            Mid-project scope creep &amp; change-order check
          </h3>
          <p className="mt-1 font-serif text-sm text-zinc-600 dark:text-zinc-400">
            Paste a new client request mid-project to compare against your current scope and draft a
            change-order reply.
          </p>

          <div className="mt-4 space-y-3">
            <textarea
              value={newScopeReq}
              onChange={(e) => setNewScopeReq(e.target.value)}
              rows={3}
              placeholder='e.g. "Can we also add Stripe subscriptions, user login, and a blog?"'
              className="w-full rounded-xl border border-zinc-200 bg-[#F6F8FB] p-3 font-serif text-sm text-zinc-950 placeholder-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <div className="flex items-center gap-3">
              <label className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                Hourly rate (USD)
              </label>
              <input
                type="number"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                className="w-28 rounded-lg border border-zinc-200 bg-[#F6F8FB] px-3 py-1.5 font-mono text-xs text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>
          </div>

          {changeResult && (
            <div className="mt-4 space-y-3 rounded-xl border border-zinc-200 bg-[#F6F8FB] p-4 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`px-2.5 py-1 font-mono text-xs font-medium ${
                    changeResult.isOutOfScope
                      ? 'bg-[#FFF546] text-zinc-950'
                      : 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
                  }`}
                >
                  {changeResult.verdict}
                  {changeResult.isOutOfScope
                    ? ` • ${changeResult.minHours}–${changeResult.maxHours} hrs (${changeResult.costText})`
                    : ''}
                </span>
                <button
                  type="button"
                  onClick={() => onCopy(changeResult.letter, 'Copied full email')}
                  className="inline-flex items-center gap-1.5 bg-zinc-950 px-3 py-1.5 font-mono text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-950"
                >
                  <Copy className="h-3.5 w-3.5 stroke-[1.5]" />
                  <span>Copy full email</span>
                </button>
              </div>

              {changeResult.isOutOfScope && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
                  <p className="font-serif text-sm text-zinc-950 dark:text-zinc-100">
                    &ldquo;{changeResult.quickReply}&rdquo;
                  </p>
                  <button
                    type="button"
                    onClick={() => onCopy(changeResult.quickReply, 'Copied polite reply')}
                    className="inline-flex items-center gap-1.5 border border-zinc-950 bg-[#FFF546] px-2.5 py-1 font-mono text-xs font-medium text-zinc-950"
                  >
                    <Copy className="h-3 w-3 stroke-[1.5]" />
                    <span>Copy quick reply</span>
                  </button>
                </div>
              )}

              <pre className="whitespace-pre-wrap font-serif text-sm leading-relaxed text-zinc-950 dark:text-zinc-200">
                {changeResult.letter}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* 2. Revision Policy Generator */}
      {subtab === 'revision' && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
              Revision policy generator
            </h3>
            <button
              type="button"
              onClick={() => onCopy(revisionClause, 'Copied revision policy clause')}
              className="inline-flex items-center gap-1.5 bg-zinc-950 px-3 py-1.5 font-mono text-xs font-medium text-white dark:bg-[#FFF546] dark:text-zinc-950"
            >
              <Copy className="h-3.5 w-3.5 stroke-[1.5]" />
              <span>Copy clause</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <label className="space-y-1 text-xs">
              <span className="font-mono text-zinc-500">Rounds included</span>
              <input
                type="number"
                min="1"
                max="10"
                value={rounds}
                onChange={(e) => setRounds(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-[#F6F8FB] px-3 py-2 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-950"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-mono text-zinc-500">Extra round fee ($)</span>
              <input
                type="number"
                value={extraFee}
                onChange={(e) => setExtraFee(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-[#F6F8FB] px-3 py-2 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-950"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-mono text-zinc-500">Feedback window (days)</span>
              <input
                type="number"
                min="1"
                max="14"
                value={feedbackDays}
                onChange={(e) => setFeedbackDays(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-[#F6F8FB] px-3 py-2 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-950"
              />
            </label>
            <label className="space-y-1 text-xs sm:col-span-2">
              <span className="font-mono text-zinc-500">Round scope</span>
              <select
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-[#F6F8FB] px-3 py-2 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-950"
              >
                <option value="Light changes">Light changes (copy, colors, spacing)</option>
                <option value="Structural tweaks">Structural tweaks</option>
                <option value="Major changes">Major changes</option>
              </select>
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-mono text-zinc-500">Tone</span>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-[#F6F8FB] px-3 py-2 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-950"
              >
                <option value="Formal">Formal (contract)</option>
                <option value="Friendly">Friendly (email)</option>
              </select>
            </label>
          </div>

          <p className="mt-4 rounded-xl border border-zinc-200 bg-[#F6F8FB] p-4 font-serif text-sm leading-relaxed text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
            {revisionClause}
          </p>
        </div>
      )}

      {/* 3. Late Payment Reminder Generator */}
      {subtab === 'payment' && (
        <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
            Late payment reminder sequence (Day 7 to Day 30)
          </h3>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Client name"
              className="rounded-lg border border-zinc-200 bg-[#F6F8FB] px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
            />
            <input
              type="text"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              placeholder="Invoice #"
              className="rounded-lg border border-zinc-200 bg-[#F6F8FB] px-3 py-2 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-950"
            />
            <input
              type="text"
              value={amountDue}
              onChange={(e) => setAmountDue(e.target.value)}
              placeholder="Amount due"
              className="rounded-lg border border-zinc-200 bg-[#F6F8FB] px-3 py-2 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-950"
            />
            <input
              type="text"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              placeholder="Original due date"
              className="rounded-lg border border-zinc-200 bg-[#F6F8FB] px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
            />
          </div>

          <div className="space-y-2.5 pt-2">
            {reminders.map((rem) => (
              <div
                key={rem.stage}
                className="rounded-xl border border-zinc-200 bg-[#F6F8FB] p-4 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-zinc-950 dark:text-[#FFF546]">
                    {rem.stage}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onCopy(`Subject: ${rem.subject}\n\n${rem.body}`, `Copied ${rem.stage}`)
                    }
                    className="inline-flex items-center gap-1 border border-zinc-300 bg-white px-2.5 py-1 font-mono text-xs text-zinc-950 hover:border-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                  >
                    <Copy className="h-3 w-3 stroke-[1.5]" />
                    <span>Copy email</span>
                  </button>
                </div>
                <p className="mt-1.5 font-sans text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Subject: {rem.subject}
                </p>
                <p className="mt-1 whitespace-pre-wrap font-serif text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {rem.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. 8 Brief Templates */}
      {subtab === 'templates' && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
            8 Project brief templates
          </h3>
          <p className="mt-1 font-serif text-sm text-zinc-600 dark:text-zinc-400">
            Load any template directly into the analyzer and brief builder.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {BRIEF_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onLoadTemplate(tpl)}
                className="rounded-xl border border-zinc-200 bg-[#F6F8FB] p-3.5 text-left transition-colors hover:border-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-500"
              >
                <span className="font-sans text-sm font-medium text-zinc-950 dark:text-zinc-100">
                  {tpl.name}
                </span>
                <p className="mt-1 line-clamp-2 font-serif text-xs text-zinc-500 dark:text-zinc-400">
                  {tpl.text || 'Start from an empty brief workspace.'}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
