import { Copy } from 'lucide-react';
import { buildJsonSchemaOutput } from '../utils/formatters';

export default function JsonPreview({ audit, onCopy }) {
  const payload = buildJsonSchemaOutput(audit);
  const formatted = JSON.stringify(payload, null, 2);

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-800">
        <div>
          <h3 className="font-mono text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Verified JSON output
          </h3>
          <p className="mt-0.5 font-mono text-xs text-zinc-500 dark:text-zinc-400">
            Strict quote-verified schema with exact source citations
          </p>
        </div>

        <button
          type="button"
          onClick={() => onCopy(formatted, 'Copied JSON schema')}
          className="inline-flex items-center gap-1.5 bg-zinc-950 px-4 py-2 font-mono text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-[#FFF546] dark:text-zinc-950"
        >
          <Copy className="h-3.5 w-3.5 stroke-[1.5]" />
          <span>Copy JSON</span>
        </button>
      </div>

      <pre className="mt-4 max-h-[540px] overflow-auto rounded-xl border border-zinc-200 bg-[#F6F8FB] p-4 font-mono text-xs leading-relaxed text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
        {formatted}
      </pre>
    </div>
  );
}
