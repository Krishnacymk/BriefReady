import { useRef, useState } from 'react';
import { ArrowUpRight, Compass, Lock, PieChart, Upload } from 'lucide-react';
import { PROJECT_TYPES } from '../utils/briefAnalyzer';
import { SAMPLE_REQUESTS } from '../utils/sampleRequests';

const WORKFLOW_ROWS = [
  {
    index: '001',
    title: 'Paste request',
    desc: 'Drop any raw email, Slack, or WhatsApp message into the browser with zero integrations.',
  },
  {
    index: '002',
    title: 'Audit and cite',
    desc: 'Every requirement is separated into Confirmed, Unclear, or Missing and verified against an exact quote.',
  },
  {
    index: '003',
    title: 'Improve and edit',
    desc: 'Use Prompt Assistant to rewrite weak prompts, paste follow-up replies, and edit deliverables inline.',
  },
  {
    index: '004',
    title: 'Copy and send',
    desc: 'Export a structured Markdown or .txt brief, or copy WhatsApp and Formal Email clarification messages.',
  },
];

const PRINCIPLES = [
  {
    icon: PieChart,
    title: 'Audit over invention',
    desc: 'Details must be clarified before work begins, not silently invented or guessed.',
  },
  {
    icon: Compass,
    title: 'Traceability first',
    desc: 'Every Confirmed and Unclear item passes through verifyQuote() and cites an exact substring.',
  },
  {
    icon: ArrowUpRight,
    title: 'Human-in-the-loop',
    desc: 'You review and edit every status, note, brief field, and question before sending anything.',
  },
];

export default function RequestInput({ rawText, setRawText, projectType, setProjectType, onAnalyze }) {
  const fileInputRef = useRef(null);
  const [activeSampleNote, setActiveSampleNote] = useState(null);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result;
      if (typeof content === 'string') {
        if (file.name.toLowerCase().endsWith('.pdf')) {
          // Extract readable ASCII/UTF-8 text segments from PDF streams
          const matches = content.match(/\(([^()]{3,200})\)/g) || [];
          const extracted = matches
            .map((m) => m.slice(1, -1).replace(/\\([()\\])/g, '$1'))
            .filter((s) => /[a-zA-Z]{2,}/.test(s))
            .join(' ');
          setRawText(extracted || content.replace(/[^\x20-\x7E\n]/g, ' ').slice(0, 4000));
        } else {
          setRawText(content);
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (rawText.trim()) onAnalyze(rawText);
    }
  };

  return (
    <div className="pt-16">
      {/* 1. HERO BANNER */}
      <section className="hero-atmosphere px-6 pb-20 pt-16 sm:pt-24">
        <div className="mx-auto flex max-w-[1040px] flex-col items-center text-center">
          <h1 className="text-[40px] leading-[1.02] tracking-[-0.04em] text-zinc-950 dark:text-zinc-100 sm:text-[64px] lg:text-[80px]">
            <span className="block font-serif font-normal">Vague client requests,</span>
            <span className="block font-sans font-normal tracking-[-0.05em]">
              made quote-verified
            </span>
          </h1>

          <p className="mt-6 max-w-[600px] font-serif text-lg leading-[1.35] text-zinc-700 dark:text-zinc-300 sm:text-xl">
            Paste any client email or chat message to audit what is Confirmed, Unclear, and
            Missing, then rewrite or export a sign-off ready brief.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#analyzer"
              className="inline-flex items-center gap-2.5 bg-zinc-950 px-5 py-3.5 font-mono text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <span className="inline-block h-1.5 w-1.5 bg-current" />
              <span>Analyze a request</span>
            </a>
            <a
              href="#workflow"
              className="inline-flex items-center gap-2.5 border border-zinc-950 bg-white/80 px-5 py-3.5 font-mono text-xs font-medium text-zinc-950 transition-colors hover:bg-white dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              <span>Explore workflow</span>
            </a>
          </div>

          {/* Rounded Workspace Frame */}
          <div
            id="analyzer"
            className="mt-14 w-full max-w-[960px] rounded-2xl border-2 border-zinc-950 bg-white p-5 text-left shadow-sm dark:border-zinc-700 dark:bg-zinc-900 sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
              <div>
                <p className="font-serif text-lg text-zinc-950 dark:text-zinc-100 sm:text-xl">
                  Paste any client request
                </p>
                <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  Works on any project prompt • Browser-local • Exact substring verification
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.md,.pdf,text/plain,application/pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <select
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  aria-label="Project type"
                  className="border border-zinc-300 bg-[#F6F8FB] px-2.5 py-1 font-mono text-xs font-medium text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                >
                  {PROJECT_TYPES.map((pt) => (
                    <option key={pt.id} value={pt.id}>
                      {pt.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 border border-zinc-950 bg-white px-2.5 py-1 font-mono text-xs font-medium text-zinc-950 transition-colors hover:bg-[#FFF546] dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <Upload className="h-3 w-3 stroke-[1.5]" />
                  <span>Upload .txt / .pdf</span>
                </button>
                <span className="ml-1 mr-0.5 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  Samples
                </span>
                {SAMPLE_REQUESTS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => {
                      setRawText(sample.text);
                      setActiveSampleNote(sample);
                    }}
                    className="border border-zinc-300 bg-[#F6F8FB] px-2.5 py-1 font-mono text-xs font-medium text-zinc-950 transition-colors hover:border-zinc-950 hover:bg-[#FFF546] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:border-zinc-500 dark:hover:bg-zinc-700"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            {activeSampleNote ? (
              <p className="mt-3 font-mono text-xs text-zinc-600 dark:text-zinc-400">
                <strong className="text-zinc-950 dark:text-zinc-200">
                  {activeSampleNote.label}:
                </strong>{' '}
                {activeSampleNote.teaches}
              </p>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {SAMPLE_REQUESTS.map((s) => (
                  <p
                    key={s.id}
                    className="font-mono text-[11px] leading-snug text-zinc-500 dark:text-zinc-400"
                  >
                    <strong className="text-zinc-800 dark:text-zinc-200">{s.label}:</strong>{' '}
                    {s.teaches}
                  </p>
                ))}
              </div>
            )}

            <div className="mt-4">
              <textarea
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={6}
                placeholder='Paste any raw email, Slack, or WhatsApp message here, e.g. "Build a 5-page portfolio website with a contact form and CMS. Launch in 3 weeks, budget $2,500."'
                className="w-full resize-y rounded-xl border border-zinc-200 bg-[#F6F8FB] p-4 font-serif text-base leading-relaxed text-zinc-950 placeholder-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-zinc-400"
              />

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                  <span className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
                    <Lock className="h-3.5 w-3.5 stroke-[1.5]" />
                    Your text stays in your browser
                  </span>
                  <span className="hidden sm:inline">•</span>
                  <span>{rawText.trim().length} chars</span>
                  <span className="hidden sm:inline">•</span>
                  <span className="hidden sm:inline">Ctrl + Enter to run audit</span>
                </div>

                <button
                  type="button"
                  disabled={!rawText.trim()}
                  onClick={() => onAnalyze(rawText)}
                  className="inline-flex items-center gap-2.5 bg-zinc-950 px-6 py-3.5 font-mono text-xs font-medium text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-35 dark:bg-[#FFF546] dark:text-zinc-950 dark:hover:bg-[#f2e838]"
                >
                  <span className="inline-block h-1.5 w-1.5 bg-current" />
                  <span>Run brief audit</span>
                </button>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-zinc-200 pt-5 dark:border-zinc-800 sm:grid-cols-3">
              <div className="rounded-xl bg-[#F6F8FB] p-4 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                    Confirmed
                  </span>
                  <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
                </div>
                <p className="mt-1 text-sm font-medium text-zinc-950 dark:text-zinc-100">
                  Exact quote verified
                </p>
              </div>
              <div className="rounded-xl bg-[#F6F8FB] p-4 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                    Unclear
                  </span>
                  <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
                </div>
                <p className="mt-1 text-sm font-medium text-zinc-950 dark:text-zinc-100">
                  Vague-term dictionary
                </p>
              </div>
              <div className="rounded-xl bg-[#FFF546] p-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#66640F]">Readiness gate</span>
                  <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]" />
                </div>
                <p className="mt-1 text-sm font-medium text-zinc-950">
                  Blocks missing budget and scope
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WORKFLOW SECTION */}
      <section id="workflow" className="bg-white px-6 py-20 dark:bg-[#111113]">
        <div className="mx-auto max-w-[980px]">
          <h2 className="mx-auto max-w-[660px] text-center font-sans text-[28px] font-medium leading-[1.1] tracking-[-0.03em] text-zinc-950 dark:text-zinc-100 sm:text-[40px]">
            Everything you need to audit, clarify, and lock project scope
          </h2>

          <div className="mt-12 rounded-2xl bg-[#F6F8FB] p-6 dark:bg-zinc-900 sm:p-10">
            <div className="mx-auto max-w-[540px] rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  Sample audit output
                </span>
                <span className="bg-[#FFF546] px-2.5 py-0.5 font-mono text-xs font-medium tabular-nums text-zinc-950">
                  Score: 28% • Do Not Start
                </span>
              </div>
              <p className="mt-3 font-serif text-lg text-zinc-950 dark:text-zinc-100">
                &ldquo;Build a{' '}
                <span className="bg-amber-200/80 px-1 text-zinc-950">modern</span>{' '}
                <span className="bg-emerald-200/80 px-1 text-zinc-950">website</span>{' '}
                <span className="bg-amber-200/80 px-1 text-zinc-950">quickly</span>.&rdquo;
              </p>
              <div className="mt-4 flex flex-wrap gap-2 font-mono text-xs">
                <span className="border border-emerald-500/40 bg-emerald-50 px-2 py-1 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
                  Confirmed: website
                </span>
                <span className="border border-amber-500/40 bg-amber-50 px-2 py-1 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
                  Unclear: modern, quickly
                </span>
                <span className="border border-red-500/40 bg-red-50 px-2 py-1 text-red-900 dark:bg-red-950/60 dark:text-red-300">
                  Missing: 5 decisions
                </span>
              </div>
            </div>
          </div>

          <div className="mx-auto mt-14 max-w-[612px]">
            {WORKFLOW_ROWS.map((row) => (
              <div
                key={row.index}
                className="border-t border-zinc-200 py-6 dark:border-zinc-800"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-sans text-xl font-medium tracking-[-0.02em] text-zinc-950 dark:text-zinc-100">
                    {row.title}
                  </h3>
                  <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                    {row.index}
                  </span>
                </div>
                <p className="mt-2 font-serif text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {row.desc}
                </p>
              </div>
            ))}

            <div className="border-t border-zinc-200 pt-6 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => onAnalyze(SAMPLE_REQUESTS[0].text)}
                className="flex w-full items-center justify-center gap-2.5 bg-zinc-950 px-5 py-4 font-mono text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                <span className="inline-block h-1.5 w-1.5 bg-current" />
                <span>Try &ldquo;Vague Website&rdquo; sample audit</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CORE PRINCIPLES */}
      <section id="principles" className="values-halftone px-6 py-20">
        <div className="mx-auto max-w-[1140px]">
          <h2 className="text-center text-[32px] leading-[1.08] tracking-[-0.03em] text-zinc-950 dark:text-zinc-100 sm:text-[44px]">
            <span className="block font-serif font-normal">Built for clarity</span>
            <span className="block font-sans font-medium">Designed for freelancers</span>
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {PRINCIPLES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex flex-col gap-5 rounded-2xl border border-zinc-200/70 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900 sm:p-10"
                >
                  <Icon className="h-9 w-9 stroke-[1.5] text-zinc-950 dark:text-zinc-100" />
                  <h3 className="font-sans text-xl font-medium tracking-[-0.02em] text-zinc-950 dark:text-zinc-100">
                    {item.title}
                  </h3>
                  <p className="font-serif text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. STANDOUT GUARDRAILS SPOTLIGHT */}
      <section id="guardrails" className="bg-white px-6 py-20 dark:bg-[#111113]">
        <div className="mx-auto grid max-w-[980px] grid-cols-1 items-center gap-8 rounded-2xl bg-[#F6F8FB] p-6 dark:bg-zinc-900 sm:p-10 md:grid-cols-2">
          <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <span className="bg-[#FFF546] px-2 py-0.5 font-mono text-xs font-medium text-zinc-950">
              Red-Flag Scope Creep Radar
            </span>
            <p className="mt-3 font-sans text-base font-medium text-zinc-950 dark:text-zinc-100">
              Catches &ldquo;just a small tweak&rdquo; and &ldquo;budget is flexible&rdquo;
            </p>
            <p className="mt-2 font-serif text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Includes Prompt Assistant for rewriting weak briefs, Reply Simulator for follow-up
              emails, Vague-Term Dictionary, Out-of-Scope Guardrail, and local History.
            </p>
          </div>

          <div>
            <h3 className="font-sans text-2xl font-medium leading-[1.15] tracking-[-0.02em] text-zinc-950 dark:text-zinc-100 sm:text-3xl">
              Guardrails built for real-world freelance protection
            </h3>
            <p className="mt-3 font-serif text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              See how BriefReady handles multi-feature requests, exclusions, and scope-creep
              phrases in one click.
            </p>
            <button
              type="button"
              onClick={() => onAnalyze(SAMPLE_REQUESTS[1].text)}
              className="mt-6 inline-flex items-center gap-2 bg-zinc-950 px-5 py-3.5 font-mono text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <span>Load E-Commerce sample</span>
            </button>
          </div>
        </div>
      </section>

      {/* 5. PRE-FOOTER CTA BAND */}
      <section className="bg-[#F6F8FB] px-6 py-20 text-center dark:bg-zinc-900">
        <div className="mx-auto max-w-[640px]">
          <h2 className="font-sans text-[28px] font-medium leading-[1.1] tracking-[-0.03em] text-zinc-950 dark:text-zinc-100 sm:text-[36px]">
            Ready to stop guessing missing project details?
          </h2>
          <a
            href="#analyzer"
            className="mt-7 inline-flex items-center gap-2.5 bg-zinc-950 px-6 py-4 font-mono text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-[#FFF546] dark:text-zinc-950 dark:hover:bg-[#f2e838]"
          >
            <span className="inline-block h-1.5 w-1.5 bg-current" />
            <span>Start auditing now</span>
          </a>
        </div>
      </section>

      {/* 6. SIGNATURE ELECTRIC YELLOW FOOTER */}
      <footer className="bg-[#FFF546] text-[#66640F]">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-6 py-8">
          <div className="flex flex-wrap items-center gap-6 font-sans text-base font-medium sm:text-lg">
            <a href="#analyzer" className="hover:underline">
              Auditor
            </a>
            <a href="#workflow" className="hover:underline">
              Workflow
            </a>
            <a href="#principles" className="hover:underline">
              Principles
            </a>
            <a href="#guardrails" className="hover:underline">
              Guardrails
            </a>
          </div>
          <p className="font-serif text-sm sm:text-base">
            © 2025 Team Tenet · BriefReady (MIT License)
          </p>
        </div>

        <div className="footer-halftone h-24 w-full opacity-75" />

        <div className="overflow-hidden px-4 pb-4 pt-2">
          <p className="select-none text-center font-sans text-[16vw] font-bold leading-[0.85] tracking-[-0.05em] text-[#66640F]">
            BriefReady
          </p>
        </div>
      </footer>
    </div>
  );
}
