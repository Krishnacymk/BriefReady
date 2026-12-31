import { useMemo, useState } from 'react';
import { Calculator, Copy, Download, FileCheck2, Link2, Printer } from 'lucide-react';
import { calculateQuoteBand, generateProposal } from '../utils/briefAnalyzer';
import { downloadWordDocument, printBriefPdf } from '../utils/formatters';

export default function ProposalBuilder({ audit, onCopy }) {
  const defaultClarity =
    audit.readiness.score >= 80
      ? 'clear'
      : audit.readiness.score >= 50
        ? 'some_gaps'
        : 'vague';

  const [hourlyRate, setHourlyRate] = useState(85);
  const [currency, setCurrency] = useState('USD');
  const [overheadPct, setOverheadPct] = useState(15);
  const [bestHours, setBestHours] = useState(24);
  const [worstHours, setWorstHours] = useState(40);
  const [revisionRounds, setRevisionRounds] = useState(2);
  const [hoursPerRound, setHoursPerRound] = useState(3);
  const [clarity, setClarity] = useState(defaultClarity);

  const quoteBand = useMemo(
    () =>
      calculateQuoteBand({
        hourlyRate,
        currency,
        overheadPct,
        bestHours,
        worstHours,
        revisionRounds,
        hoursPerRound,
        clarity,
      }),
    [
      hourlyRate,
      currency,
      overheadPct,
      bestHours,
      worstHours,
      revisionRounds,
      hoursPerRound,
      clarity,
    ]
  );

  const unresolvedGates = useMemo(
    () =>
      audit.items
        .filter(
          (i) =>
            (i.status === 'Missing' || i.status === 'Unclear') &&
            ['budget_range', 'pages_scope', 'target_deadline'].includes(i.categoryKey)
        )
        .map((i) => i.category),
    [audit.items]
  );
  const tooEarlyToQuote = unresolvedGates.length > 0;

  const proposal = useMemo(() => generateProposal(audit, quoteBand), [audit, quoteBand]);

  const copyProposalText = () => {
    const text = [
      proposal.title,
      `Investment: ${proposal.investment}`,
      `Timeline: ${proposal.timeline}`,
      '',
      'Phased Scope Breakdown:',
      ...proposal.phases.map((p) => `${p.num}. ${p.title} — ${p.detail}`),
      '',
      'Out of Scope (Not Included):',
      ...proposal.outOfScope.map((o) => `• ${o}`),
    ].join('\n');
    onCopy(text, 'Copied Proposal');
  };

  return (
    <div className="space-y-4">
      {/* Rate-Anchored Quote Calculator */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 stroke-[1.5] text-zinc-700 dark:text-zinc-300" />
            <h3 className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
              Rate-anchored quote calculator
            </h3>
          </div>
          <span
            className={`px-2.5 py-0.5 font-mono text-xs font-medium tabular-nums ${
              tooEarlyToQuote
                ? 'bg-red-100 text-red-900 dark:bg-red-950/60 dark:text-red-300'
                : 'bg-[#FFF546] text-zinc-950'
            }`}
          >
            {tooEarlyToQuote
              ? 'Too early to quote'
              : `${quoteBand.formattedRange} (${quoteBand.confidence} confidence)`}
          </span>
        </div>

        {tooEarlyToQuote && (
          <div className="mt-4 rounded-xl border border-red-300 bg-red-50 p-3.5 text-xs text-red-900 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
            <strong className="font-mono">Too early to quote:</strong> Clarify{' '}
            {unresolvedGates.join(', ')} first before sending a price range.
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <label className="space-y-1 text-xs">
            <span className="font-mono text-zinc-500 dark:text-zinc-400">Hourly rate</span>
            <input
              type="number"
              min="1"
              max="10000"
              value={hourlyRate}
              onChange={(e) => setHourlyRate(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 bg-[#F6F8FB] px-3 py-2 font-mono text-xs text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-mono text-zinc-500 dark:text-zinc-400">Currency</span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 bg-[#F6F8FB] px-3 py-2 font-mono text-xs text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="INR">INR</option>
              <option value="TRY">TRY</option>
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-mono text-zinc-500 dark:text-zinc-400">Best hours</span>
            <input
              type="number"
              min="1"
              value={bestHours}
              onChange={(e) => setBestHours(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 bg-[#F6F8FB] px-3 py-2 font-mono text-xs text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-mono text-zinc-500 dark:text-zinc-400">Worst hours</span>
            <input
              type="number"
              min="1"
              value={worstHours}
              onChange={(e) => setWorstHours(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 bg-[#F6F8FB] px-3 py-2 font-mono text-xs text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-mono text-zinc-500 dark:text-zinc-400">Admin %</span>
            <input
              type="number"
              min="0"
              max="50"
              value={overheadPct}
              onChange={(e) => setOverheadPct(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 bg-[#F6F8FB] px-3 py-2 font-mono text-xs text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-mono text-zinc-500 dark:text-zinc-400">Revision rounds</span>
            <input
              type="number"
              min="0"
              max="10"
              value={revisionRounds}
              onChange={(e) => setRevisionRounds(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 bg-[#F6F8FB] px-3 py-2 font-mono text-xs text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-mono text-zinc-500 dark:text-zinc-400">Hrs / round</span>
            <input
              type="number"
              min="0"
              max="40"
              value={hoursPerRound}
              onChange={(e) => setHoursPerRound(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 bg-[#F6F8FB] px-3 py-2 font-mono text-xs text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-mono text-zinc-500 dark:text-zinc-400">Clarity buffer</span>
            <select
              value={clarity}
              onChange={(e) => setClarity(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 bg-[#F6F8FB] px-3 py-2 font-mono text-xs text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            >
              <option value="clear">Clear (+10%)</option>
              <option value="some_gaps">Some gaps (+25%)</option>
              <option value="vague">Vague (+45%)</option>
            </select>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-[#F6F8FB] p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="font-mono text-xs tabular-nums text-zinc-600 dark:text-zinc-400">
            Billable range: <strong className="text-zinc-950 dark:text-zinc-100">{quoteBand.minHours}–{quoteBand.maxHours} hrs</strong> • Buffer: +{quoteBand.bufferPct}%
          </div>
          <button
            type="button"
            onClick={() => onCopy(quoteBand.quoteMessage, 'Copied quote message')}
            className="inline-flex items-center gap-1.5 bg-zinc-950 px-3.5 py-2 font-mono text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-[#FFF546] dark:text-zinc-950"
          >
            <Copy className="h-3.5 w-3.5 stroke-[1.5]" />
            <span>Copy quote message</span>
          </button>
        </div>
      </div>

      {/* 4-Phase Proposal Preview */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-4 w-4 stroke-[1.5] text-zinc-700 dark:text-zinc-300" />
            <h3 className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
              {proposal.title}
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const payload = btoa(unescape(encodeURIComponent(JSON.stringify(proposal))));
                const shareUrl = `${window.location.origin}${window.location.pathname}#proposal=${payload}`;
                onCopy(shareUrl, 'Copied shareable proposal link');
              }}
              className="inline-flex items-center gap-1.5 border border-zinc-950 bg-[#FFF546] px-3 py-1.5 font-mono text-xs font-medium text-zinc-950 transition-colors hover:bg-[#f2e838]"
            >
              <Link2 className="h-3.5 w-3.5 stroke-[1.5]" />
              <span>Share link</span>
            </button>
            <button
              type="button"
              onClick={copyProposalText}
              className="inline-flex items-center gap-1.5 border border-zinc-950 bg-white px-3 py-1.5 font-mono text-xs font-medium text-zinc-950 transition-colors hover:bg-[#FFF546] dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            >
              <Copy className="h-3.5 w-3.5 stroke-[1.5]" />
              <span>Copy proposal</span>
            </button>
            <button
              type="button"
              onClick={() => {
                downloadWordDocument(audit);
                onCopy(null, 'Downloaded Word document (.doc)');
              }}
              className="inline-flex items-center gap-1.5 border border-zinc-950 bg-white px-3 py-1.5 font-mono text-xs font-medium text-zinc-950 transition-colors hover:bg-zinc-950 hover:text-white dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            >
              <Download className="h-3.5 w-3.5 stroke-[1.5]" />
              <span>Word (.doc)</span>
            </button>
            <button
              type="button"
              onClick={() => printBriefPdf(audit)}
              className="inline-flex items-center gap-1.5 bg-zinc-950 px-3 py-1.5 font-mono text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950"
            >
              <Printer className="h-3.5 w-3.5 stroke-[1.5]" />
              <span>Print / PDF</span>
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-[#F6F8FB] p-3.5 dark:bg-zinc-950">
            <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">Investment</span>
            <p className="mt-1 font-sans text-base font-medium text-zinc-950 dark:text-zinc-100">
              {proposal.investment}
            </p>
          </div>
          <div className="rounded-xl bg-[#F6F8FB] p-3.5 dark:bg-zinc-950">
            <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">Timeline</span>
            <p className="mt-1 font-sans text-base font-medium text-zinc-950 dark:text-zinc-100">
              {proposal.timeline}
            </p>
          </div>
        </div>

        <div className="mt-4 divide-y divide-zinc-200 dark:divide-zinc-800">
          {proposal.phases.map((phase) => (
            <div key={phase.num} className="flex items-start gap-4 py-3">
              <span className="font-mono text-xs font-medium tabular-nums text-zinc-500 dark:text-zinc-400">
                {phase.num}
              </span>
              <div>
                <h4 className="font-sans text-sm font-medium text-zinc-950 dark:text-zinc-100">
                  {phase.title}
                </h4>
                <p className="mt-0.5 font-serif text-sm text-zinc-600 dark:text-zinc-400">
                  {phase.detail}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-zinc-200 bg-[#F6F8FB] p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <h4 className="font-mono text-xs font-medium text-zinc-950 dark:text-zinc-200">
            Out of scope (scope-creep armor)
          </h4>
          <ul className="mt-2 space-y-1 font-serif text-sm text-zinc-600 dark:text-zinc-400">
            {proposal.outOfScope.map((item, idx) => (
              <li key={idx}>• {item}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
