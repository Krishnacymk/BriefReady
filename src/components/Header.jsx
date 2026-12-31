import { ArrowRight, MessageSquarePlus, Moon, Plus, Sun } from 'lucide-react';

export default function Header({
  audit,
  theme,
  onToggleTheme,
  onOpenReplyDrawer,
  onResetToLanding,
}) {
  const readiness = audit?.readiness;

  const badgeStyle =
    readiness?.level === 'ready'
      ? 'border-emerald-600/30 bg-emerald-50 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300'
      : readiness?.level === 'moderate'
        ? 'border-zinc-950 bg-[#FFF546] text-zinc-950'
        : 'border-red-600/30 bg-red-50 text-red-900 dark:border-red-500/30 dark:bg-red-950/60 dark:text-red-300';

  return (
    <header className="fixed left-0 right-0 top-0 z-40 h-16 border-b border-zinc-200/80 bg-white/80 backdrop-blur-2xl dark:border-zinc-800/80 dark:bg-[#111113]/85">
      <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between gap-4 px-5">
        {/* Wordmark */}
        <button
          type="button"
          onClick={onResetToLanding}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          <span className="font-sans text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-100">
            BriefReady
          </span>
          <span className="hidden font-mono text-xs text-zinc-500 dark:text-zinc-400 sm:inline-block">
            Quote-verified
          </span>
        </button>

        {/* Live Readiness Pill (Workspace mode) */}
        {audit && readiness ? (
          <div className="hidden items-center gap-2.5 rounded-full border border-zinc-200 bg-white px-3.5 py-1 dark:border-zinc-800 dark:bg-zinc-900 md:flex">
            <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">Readiness</span>
            <span className="font-mono text-xs font-semibold tabular-nums text-zinc-950 dark:text-zinc-100">
              {readiness.score}%
            </span>
            <span className={`border px-2 py-0.5 font-mono text-[11px] font-medium ${badgeStyle}`}>
              {readiness.verdict}
            </span>
          </div>
        ) : (
          <nav className="hidden items-center gap-6 text-sm font-medium text-zinc-950 dark:text-zinc-200 md:flex">
            <a href="#analyzer" className="transition-opacity hover:opacity-60">
              Auditor
            </a>
            <a href="#workflow" className="transition-opacity hover:opacity-60">
              Workflow
            </a>
            <a href="#principles" className="transition-opacity hover:opacity-60">
              Principles
            </a>
            <a href="#guardrails" className="transition-opacity hover:opacity-60">
              Guardrails
            </a>
          </nav>
        )}

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          {/* Dark / Light Mode Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 stroke-[1.5]" />
            ) : (
              <Moon className="h-4 w-4 stroke-[1.5]" />
            )}
          </button>

          {audit && (
            <button
              type="button"
              onClick={onOpenReplyDrawer}
              className="inline-flex items-center gap-1.5 border border-zinc-950 bg-white px-3 py-1.5 font-mono text-xs font-medium text-zinc-950 transition-colors hover:bg-[#FFF546] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-500 dark:hover:bg-zinc-800"
            >
              <MessageSquarePlus className="h-3.5 w-3.5 stroke-[1.5]" />
              <span className="hidden sm:inline">Paste reply</span>
            </button>
          )}

          {audit ? (
            <button
              type="button"
              onClick={onResetToLanding}
              className="inline-flex items-center gap-1.5 bg-zinc-950 px-3.5 py-2 font-mono text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <Plus className="h-3.5 w-3.5 stroke-[1.5]" />
              <span className="hidden sm:inline">New request</span>
            </button>
          ) : (
            <a
              href="#analyzer"
              className="hidden items-center gap-1 text-sm font-medium text-zinc-950 transition-opacity hover:opacity-60 dark:text-zinc-100 sm:inline-flex"
            >
              <span>Get started</span>
              <ArrowRight className="h-3.5 w-3.5 stroke-[1.5]" />
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
