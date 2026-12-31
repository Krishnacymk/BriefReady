import { useState } from 'react';
import { Check, Copy, Mail, MessageCircle, Plus } from 'lucide-react';
import { formatQuestionsEmail, formatQuestionsWhatsApp } from '../utils/formatters';

export default function ClientQuestions({
  questions,
  projectTitle,
  onToggleQuestion,
  onUpdateQuestion,
  onAddQuestion,
  onCopy,
}) {
  const [channel, setChannel] = useState('whatsapp');
  const [customQuestion, setCustomQuestion] = useState('');

  const previewText =
    channel === 'whatsapp'
      ? formatQuestionsWhatsApp(questions)
      : formatQuestionsEmail(questions, projectTitle);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!customQuestion.trim()) return;
    onAddQuestion(customQuestion.trim());
    setCustomQuestion('');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-mono text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Prioritized client questions
            </h3>
            <p className="mt-0.5 font-mono text-xs text-zinc-500 dark:text-zinc-400">
              Mapped directly to Unclear and Missing items
            </p>
          </div>
          <span className="bg-[#FFF546] px-2.5 py-0.5 font-mono text-xs font-medium tabular-nums text-zinc-950">
            {questions.filter((q) => q.selected).length} selected
          </span>
        </div>

        <div className="mt-4 space-y-2.5">
          {questions.map((q) => (
            <div
              key={q.id}
              className={`flex items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                q.selected
                  ? 'border-zinc-200 bg-[#F6F8FB] dark:border-zinc-800 dark:bg-zinc-950'
                  : 'border-zinc-200 bg-white opacity-50 dark:border-zinc-800 dark:bg-zinc-900'
              }`}
            >
              <button
                type="button"
                onClick={() => onToggleQuestion(q.id)}
                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border transition-colors ${
                  q.selected
                    ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                    : 'border-zinc-400 bg-white dark:border-zinc-600 dark:bg-zinc-900'
                }`}
              >
                {q.selected && <Check className="h-3 w-3 stroke-[2.5]" />}
              </button>

              <div className="flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-1.5 py-0.5 font-mono text-[11px] font-medium ${
                      q.priority === 'High'
                        ? 'bg-red-100 text-red-900 dark:bg-red-950/60 dark:text-red-300'
                        : 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {q.priority}
                  </span>
                  <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                    From {q.relatedStatus}
                    {q.source_quote ? ` ("${q.source_quote}")` : ''}
                  </span>
                </div>
                <input
                  type="text"
                  value={q.text}
                  onChange={(e) => onUpdateQuestion(q.id, e.target.value)}
                  className="w-full bg-transparent font-serif text-sm leading-relaxed text-zinc-950 focus:outline-none dark:text-zinc-100"
                />
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleAdd} className="mt-3 flex gap-2">
          <input
            type="text"
            value={customQuestion}
            onChange={(e) => setCustomQuestion(e.target.value)}
            placeholder="Add custom client question"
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

      <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex border border-zinc-200 bg-[#F6F8FB] p-1 dark:border-zinc-800 dark:bg-zinc-950">
            <button
              type="button"
              onClick={() => setChannel('whatsapp')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                channel === 'whatsapp'
                  ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                  : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              <MessageCircle className="h-3.5 w-3.5 stroke-[1.5]" />
              <span>WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={() => setChannel('email')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                channel === 'email'
                  ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                  : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              <Mail className="h-3.5 w-3.5 stroke-[1.5]" />
              <span>Formal Email</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              onCopy(
                previewText,
                `Copied ${channel === 'whatsapp' ? 'WhatsApp' : 'Formal Email'} message`
              )
            }
            className="inline-flex items-center gap-1.5 bg-zinc-950 px-4 py-2 font-mono text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-[#FFF546] dark:text-zinc-950"
          >
            <Copy className="h-3.5 w-3.5 stroke-[1.5]" />
            <span>Copy message</span>
          </button>
        </div>

        <pre className="mt-4 whitespace-pre-wrap rounded-xl border border-zinc-200 bg-[#F6F8FB] p-4 font-serif text-sm leading-relaxed text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
          {previewText}
        </pre>
      </div>
    </div>
  );
}
