import { useMemo, useState } from 'react';
import { ArrowRight, Check, Sparkles, Wand2 } from 'lucide-react';
import {
  rewritePromptWithInstructions,
  suggestPromptChanges,
} from '../utils/briefAnalyzer';

export default function PromptAssistant({ audit, onApplyRewrittenPrompt }) {
  const [instruction, setInstruction] = useState('');
  const [preview, setPreview] = useState(null);

  const suggestions = useMemo(() => suggestPromptChanges(audit), [audit]);

  const handleGenerate = (customInstr) => {
    const instrToUse = customInstr !== undefined ? customInstr : instruction;
    const result = rewritePromptWithInstructions(audit.rawText, instrToUse, audit);
    setPreview(result);
  };

  const handleApplySuggestion = (sug) => {
    const instr =
      sug.kind === 'replace'
        ? `replace "${sug.find}" with "${sug.addition.replace(/\.$/, '')}"`
        : sug.addition;
    const result = rewritePromptWithInstructions(audit.rawText, instr, audit);
    setPreview(result);
  };

  return (
    <div className="space-y-4">
      {/* Prompt Copilot Input */}
      <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 stroke-[1.5] text-zinc-700 dark:text-zinc-300" />
            <h3 className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
              Prompt Assistant
            </h3>
          </div>
          <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {suggestions.length} suggestions
          </span>
        </div>

        <p className="mt-1.5 font-serif text-sm text-zinc-600 dark:text-zinc-400">
          Describe the changes you want to make to the prompt, or apply a suggestion below to
          rewrite and re-audit it.
        </p>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && instruction.trim()) {
                e.preventDefault();
                handleGenerate();
              }
            }}
            placeholder='e.g. "add $4,500 budget and 3-week deadline" or "replace modern with Swiss editorial"'
            className="flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-950 placeholder-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-zinc-300"
          />
          <button
            type="button"
            onClick={() => handleGenerate()}
            disabled={!instruction.trim()}
            className="inline-flex items-center justify-center gap-2 bg-zinc-950 px-4 py-2.5 font-mono text-xs font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Wand2 className="h-3.5 w-3.5 stroke-[1.5]" />
            <span>Rewrite prompt</span>
          </button>
        </div>

        {suggestions.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
              Quick action
            </span>
            <button
              type="button"
              onClick={() => handleGenerate('apply all')}
              className="border border-zinc-950 bg-[#FFF546] px-3 py-1.5 font-mono text-xs font-medium text-zinc-950 transition-colors hover:bg-[#f2e838]"
            >
              Apply all {suggestions.length} suggestions
            </button>
          </div>
        )}
      </div>

      {/* Preview Diff Card */}
      {preview && (
        <div className="rounded-xl border-2 border-zinc-950 bg-[#FFF546]/15 p-5 dark:border-[#FFF546] dark:bg-zinc-900">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-medium text-zinc-950 dark:text-[#FFF546]">
              Proposed prompt update
            </span>
            <button
              type="button"
              onClick={() => setPreview(null)}
              className="font-mono text-xs text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-100"
            >
              Dismiss
            </button>
          </div>

          {preview.notes.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {preview.notes.map((note, idx) => (
                <span
                  key={idx}
                  className="bg-white px-2 py-0.5 font-mono text-[11px] text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"
                >
                  {note}
                </span>
              ))}
            </div>
          )}

          <div className="mt-3 rounded-lg border border-zinc-200 bg-white p-4 font-serif text-sm leading-relaxed text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
            {preview.rewritten}
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                onApplyRewrittenPrompt(preview.rewritten);
                setPreview(null);
                setInstruction('');
              }}
              className="inline-flex items-center gap-2 bg-zinc-950 px-4 py-2.5 font-mono text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-[#FFF546] dark:text-zinc-950 dark:hover:bg-[#f2e838]"
            >
              <Check className="h-3.5 w-3.5 stroke-[1.5]" />
              <span>Apply and re-analyze</span>
            </button>
          </div>
        </div>
      )}

      {/* Suggested Changes List */}
      <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h4 className="font-mono text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Suggested prompt improvements
        </h4>

        {suggestions.length === 0 ? (
          <p className="mt-3 font-serif text-sm text-zinc-600 dark:text-zinc-400">
            This prompt covers all core scope, timeline, budget, content, and sign-off criteria.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-zinc-200 dark:divide-zinc-800">
            {suggestions.map((sug) => (
              <div
                key={sug.id}
                className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
                      {sug.label}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-zinc-400" />
                    <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400">
                      {sug.addition}
                    </span>
                  </div>
                  <p className="font-serif text-xs text-zinc-500 dark:text-zinc-400">
                    {sug.reason}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleApplySuggestion(sug)}
                  className="shrink-0 border border-zinc-300 bg-zinc-50 px-3 py-1.5 font-mono text-xs font-medium text-zinc-950 transition-colors hover:border-zinc-950 hover:bg-[#FFF546] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:border-zinc-400 dark:hover:bg-zinc-700"
                >
                  Preview fix
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
