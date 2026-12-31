import { useCallback, useEffect, useState } from 'react';
import {
  Braces,
  Calculator,
  FileText,
  ListChecks,
  MessageSquareWarning,
  Sparkles,
  Wrench,
} from 'lucide-react';
import AuditCards from './components/AuditCards';
import ClientQuestions from './components/ClientQuestions';
import EditableBrief from './components/EditableBrief';
import FreelanceToolkit from './components/FreelanceToolkit';
import Header from './components/Header';
import JsonPreview from './components/JsonPreview';
import OriginalTextViewer from './components/OriginalTextViewer';
import PromptAssistant from './components/PromptAssistant';
import ProposalBuilder from './components/ProposalBuilder';
import ReplySimulatorDrawer from './components/ReplySimulatorDrawer';
import RequestInput from './components/RequestInput';
import Toast from './components/Toast';
import { analyzeBrief, computeReadiness } from './utils/briefAnalyzer';

const STORAGE_ACTIVE_KEY = 'briefready_active_v1';
const STORAGE_THEME_KEY = 'briefready_theme_v1';

const TABS = [
  { id: 'audit', label: 'Audit', icon: ListChecks },
  { id: 'improve', label: 'Prompt AI', icon: Sparkles },
  { id: 'brief', label: 'Draft Brief', icon: FileText },
  { id: 'proposal', label: 'Proposal', icon: Calculator },
  { id: 'questions', label: 'Questions', icon: MessageSquareWarning },
  { id: 'toolkit', label: 'Toolkit', icon: Wrench },
  { id: 'json', label: 'JSON', icon: Braces },
];

export default function App() {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [rawText, setRawText] = useState('');
  const [projectType, setProjectType] = useState('website');
  const [sharedProposal, setSharedProposal] = useState(() => {
    try {
      if (window.location.hash.startsWith('#proposal=')) {
        const encoded = window.location.hash.slice('#proposal='.length);
        return JSON.parse(decodeURIComponent(escape(atob(encoded))));
      }
    } catch {
      return null;
    }
    return null;
  });
  const [proposalAccepted, setProposalAccepted] = useState(false);
  const [audit, setAudit] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ACTIVE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [activeTab, setActiveTab] = useState('audit');
  const [hoveredItemId, setHoveredItemId] = useState(null);
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [isReplyOpen, setIsReplyOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 2600);
  }, []);

  useEffect(() => {
    try {
      if (audit) {
        localStorage.setItem(STORAGE_ACTIVE_KEY, JSON.stringify(audit));
      } else {
        localStorage.removeItem(STORAGE_ACTIVE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [audit]);

  const handleAnalyze = (text) => {
    const result = analyzeBrief(text, null, projectType);
    setAudit(result);
    setActiveTab('audit');
    setSelectedItemId(null);
    showToast(`Audited request — Readiness ${result.readiness.score}%`, 'info');
  };

  const handleReanalyze = (newText) => {
    if (!audit) return;
    const result = analyzeBrief(newText, audit, projectType);
    setAudit(result);
    showToast('Updated prompt and re-analyzed');
  };

  const handleCopy = async (text, toastMsg) => {
    if (text) {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // Fallback ignored in restricted contexts
      }
    }
    showToast(toastMsg);
  };

  const handleSelectQuoteItem = (itemId) => {
    setActiveTab('audit');
    setSelectedItemId(itemId);
    setTimeout(() => {
      const el = document.getElementById(`audit-card-${itemId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const updateAuditWithItems = (nextItems) => {
    setAudit((prev) => {
      if (!prev) return prev;
      const nextReadiness = computeReadiness(nextItems);
      const next = {
        ...prev,
        updatedAt: new Date().toISOString(),
        items: nextItems,
        clarityScore: nextReadiness.score,
        readiness: nextReadiness,
      };
      return next;
    });
  };

  const handleUpdateItem = (id, patch) => {
    if (!audit) return;
    const nextItems = audit.items.map((item) =>
      item.id === id ? { ...item, ...patch } : item
    );
    updateAuditWithItems(nextItems);
  };

  const handleAddManualItem = ({ deliverable, status, note }) => {
    if (!audit) return;
    const newItem = {
      id: `manual-${Date.now()}`,
      deliverable,
      category: 'Custom',
      categoryKey: 'custom',
      status,
      source_quote: null,
      action: status === 'Confirmed' ? 'Include in brief' : 'To Be Confirmed',
      note,
      manual: true,
      sourceType: 'manual',
    };
    updateAuditWithItems([...audit.items, newItem]);
    showToast('Added custom requirement');
  };

  const handleAddVagueQuestion = (dict) => {
    if (!audit) return;
    const exists = audit.questions.some(
      (q) => q.text.toLowerCase() === dict.question.toLowerCase()
    );
    if (exists) {
      setActiveTab('questions');
      showToast('Question already in Client Questions', 'info');
      return;
    }
    setAudit((prev) => ({
      ...prev,
      questions: [
        ...prev.questions,
        {
          id: `q-${Date.now()}`,
          text: dict.question,
          priority: dict.priority,
          relatedStatus: 'Unclear',
          source_quote: dict.term,
          selected: true,
        },
      ],
    }));
    showToast(`Added "${dict.term}" question to Client Questions`);
  };

  const handleApplyReplyProposals = (acceptedProposals) => {
    if (!audit || acceptedProposals.length === 0) return;
    let nextItems = [...audit.items];
    for (const prop of acceptedProposals) {
      if (prop.targetId) {
        nextItems = nextItems.map((item) =>
          item.id === prop.targetId
            ? {
                ...item,
                deliverable: prop.newText,
                status: 'Confirmed',
                source_quote: prop.source_quote,
                action: 'Include in brief',
                note: 'Confirmed via client follow-up reply.',
                sourceType: 'reply',
              }
            : item
        );
      } else {
        nextItems.push({
          id: `reply-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          deliverable: prop.newText,
          category: prop.category,
          categoryKey: prop.categoryKey || 'custom',
          status: 'Confirmed',
          source_quote: prop.source_quote,
          action: 'Include in brief',
          note: 'Confirmed via client follow-up reply.',
          manual: false,
          sourceType: 'reply',
        });
      }
    }
    updateAuditWithItems(nextItems);
    showToast(`Applied ${acceptedProposals.length} reply update(s)`);
  };

  return (
    <div className="min-h-screen bg-white text-zinc-950 dark:bg-[#111113] dark:text-zinc-100">
      <Header
        audit={audit}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onOpenReplyDrawer={() => setIsReplyOpen(true)}
        onResetToLanding={() => {
          setAudit(null);
          setRawText('');
        }}
      />

      {sharedProposal ? (
        <main className="mx-auto max-w-3xl px-5 pb-16 pt-24">
          <div className="rounded-2xl border-2 border-zinc-950 bg-white p-6 dark:border-zinc-700 dark:bg-zinc-900">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
              <div>
                <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  Shared Client Proposal
                </span>
                <h1 className="mt-1 font-sans text-xl font-semibold text-zinc-950 dark:text-zinc-100">
                  {sharedProposal.title}
                </h1>
              </div>
              <span
                className={`px-3 py-1 font-mono text-xs font-medium ${
                  proposalAccepted
                    ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-[#FFF546] text-zinc-950'
                }`}
              >
                {proposalAccepted ? 'Accepted by client' : 'Awaiting client sign-off'}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-[#F6F8FB] p-3.5 dark:bg-zinc-950">
                <span className="font-mono text-xs text-zinc-500">Investment</span>
                <p className="mt-1 font-sans text-base font-medium">{sharedProposal.investment}</p>
              </div>
              <div className="rounded-xl bg-[#F6F8FB] p-3.5 dark:bg-zinc-950">
                <span className="font-mono text-xs text-zinc-500">Timeline</span>
                <p className="mt-1 font-sans text-base font-medium">{sharedProposal.timeline}</p>
              </div>
            </div>

            <div className="mt-4 divide-y divide-zinc-200 dark:divide-zinc-800">
              {sharedProposal.phases?.map((phase) => (
                <div key={phase.num} className="flex items-start gap-4 py-3">
                  <span className="font-mono text-xs text-zinc-500">{phase.num}</span>
                  <div>
                    <h4 className="font-sans text-sm font-medium">{phase.title}</h4>
                    <p className="mt-0.5 font-serif text-sm text-zinc-600 dark:text-zinc-400">
                      {phase.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => {
                  window.location.hash = '';
                  setSharedProposal(null);
                }}
                className="font-mono text-xs text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-100"
              >
                ← Back to BriefReady
              </button>
              <button
                type="button"
                disabled={proposalAccepted}
                onClick={() => {
                  setProposalAccepted(true);
                  showToast('Proposal accepted');
                }}
                className="bg-zinc-950 px-5 py-2.5 font-mono text-xs font-medium text-white disabled:opacity-50 dark:bg-[#FFF546] dark:text-zinc-950"
              >
                {proposalAccepted ? 'Proposal accepted' : 'Accept proposal'}
              </button>
            </div>
          </div>
        </main>
      ) : !audit ? (
        <RequestInput
          rawText={rawText}
          setRawText={setRawText}
          projectType={projectType}
          setProjectType={setProjectType}
          onAnalyze={handleAnalyze}
        />
      ) : (
        <main className="mx-auto max-w-[1400px] px-5 pb-16 pt-20">
          {/* Mobile Readiness Banner */}
          <div className="mb-4 flex items-center justify-between rounded-xl border border-zinc-200 bg-[#F6F8FB] px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-900 md:hidden">
            <span className="font-mono text-xs tabular-nums text-zinc-600 dark:text-zinc-400">
              Readiness: <strong className="text-zinc-950 dark:text-zinc-100">{audit.readiness.score}%</strong>
            </span>
            <span className="bg-[#FFF546] px-2 py-0.5 font-mono text-xs font-medium text-zinc-950">
              {audit.readiness.verdict}
            </span>
          </div>

          {/* Split-Pane Workspace */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Pinned Pane: Original Request */}
            <div className="lg:sticky lg:top-20 lg:col-span-5 lg:self-start">
              <OriginalTextViewer
                rawText={audit.rawText}
                items={audit.items}
                hoveredItemId={hoveredItemId}
                onSelectQuoteItem={handleSelectQuoteItem}
                onReanalyze={handleReanalyze}
                onAddVagueQuestion={handleAddVagueQuestion}
              />
            </div>

            {/* Right Workspace Pane: Tabs */}
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-zinc-200 bg-[#F6F8FB] p-1.5 dark:border-zinc-800 dark:bg-zinc-900">
                {TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex flex-1 items-center justify-center gap-2 px-3 py-2.5 font-mono text-xs font-medium transition-colors ${
                        active
                          ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'text-zinc-600 hover:bg-white hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 stroke-[1.5]" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {activeTab === 'audit' && (
                <AuditCards
                  rawText={audit.rawText}
                  items={audit.items}
                  redFlags={audit.redFlags}
                  exclusions={audit.exclusions}
                  selectedItemId={selectedItemId}
                  onHoverItem={setHoveredItemId}
                  onUpdateItem={handleUpdateItem}
                  onAddManualItem={handleAddManualItem}
                />
              )}

              {activeTab === 'proposal' && (
                <ProposalBuilder audit={audit} onCopy={handleCopy} />
              )}

              {activeTab === 'toolkit' && (
                <FreelanceToolkit
                  audit={audit}
                  onLoadTemplate={(tpl) => {
                    if (!tpl.text) {
                      setAudit(null);
                      setRawText('');
                      return;
                    }
                    handleAnalyze(tpl.text);
                    showToast(`Loaded "${tpl.name}" template`);
                  }}
                  onCopy={handleCopy}
                />
              )}

              {activeTab === 'improve' && (
                <PromptAssistant
                  audit={audit}
                  onApplyRewrittenPrompt={(rewritten) => {
                    handleReanalyze(rewritten);
                    setActiveTab('audit');
                  }}
                />
              )}

              {activeTab === 'brief' && (
                <EditableBrief
                  audit={audit}
                  onUpdateBriefField={(key, value) =>
                    setAudit((prev) => ({
                      ...prev,
                      brief: { ...prev.brief, [key]: value },
                    }))
                  }
                  onUpdateRevisionLimit={(revisionLimit) =>
                    setAudit((prev) => ({
                      ...prev,
                      revisionLimit,
                    }))
                  }
                  onToggleChecklist={(id) =>
                    setAudit((prev) => ({
                      ...prev,
                      checklist: prev.checklist.map((c) =>
                        c.id === id ? { ...c, completed: !c.completed } : c
                      ),
                    }))
                  }
                  onAddChecklistItem={(text) =>
                    setAudit((prev) => ({
                      ...prev,
                      checklist: [
                        ...prev.checklist,
                        { id: `chk-${Date.now()}`, text, completed: false, verified: false },
                      ],
                    }))
                  }
                  onUpdateChecklistItem={(id, text) =>
                    setAudit((prev) => ({
                      ...prev,
                      checklist: prev.checklist.map((c) => (c.id === id ? { ...c, text } : c)),
                    }))
                  }
                  onDeleteChecklistItem={(id) =>
                    setAudit((prev) => ({
                      ...prev,
                      checklist: prev.checklist.filter((c) => c.id !== id),
                    }))
                  }
                  onCopy={handleCopy}
                />
              )}

              {activeTab === 'questions' && (
                <ClientQuestions
                  questions={audit.questions}
                  projectTitle={audit.brief.projectTitle}
                  onToggleQuestion={(id) =>
                    setAudit((prev) => ({
                      ...prev,
                      questions: prev.questions.map((q) =>
                        q.id === id ? { ...q, selected: !q.selected } : q
                      ),
                    }))
                  }
                  onUpdateQuestion={(id, text) =>
                    setAudit((prev) => ({
                      ...prev,
                      questions: prev.questions.map((q) => (q.id === id ? { ...q, text } : q)),
                    }))
                  }
                  onAddQuestion={(text) =>
                    setAudit((prev) => ({
                      ...prev,
                      questions: [
                        ...prev.questions,
                        {
                          id: `q-${Date.now()}`,
                          text,
                          priority: 'Medium',
                          relatedStatus: 'Custom',
                          source_quote: null,
                          selected: true,
                        },
                      ],
                    }))
                  }
                  onCopy={handleCopy}
                />
              )}

              {activeTab === 'json' && <JsonPreview audit={audit} onCopy={handleCopy} />}
            </div>
          </div>
        </main>
      )}

      <ReplySimulatorDrawer
        isOpen={isReplyOpen}
        onClose={() => setIsReplyOpen(false)}
        audit={audit}
        onApplyProposals={handleApplyReplyProposals}
      />

      <Toast toast={toast} />
    </div>
  );
}
