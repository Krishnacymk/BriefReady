import { jsPDF } from 'jspdf';

export function formatBriefMarkdown(audit) {
  const { brief, items, exclusions, checklist, readiness, revisionLimit } = audit;
  const revIncluded = revisionLimit?.included ?? 2;
  const revUsed = revisionLimit?.used ?? 0;
  const pendingItems = items.filter((i) => i.status === 'Missing' || i.status === 'Unclear');
  const outOfScopeItems = [
    ...exclusions.map((e) => `${e.label} ("${e.source_quote}")`),
    ...items.filter((i) => i.status === 'Out of Scope').map((i) => i.deliverable),
  ];

  const lines = [
    `# Project Brief — ${brief.projectTitle}`,
    `**Readiness Score:** ${readiness.score}% (${readiness.verdict})`,
    `**Revision Limit:** ${revIncluded} rounds of changes included (${revUsed} of ${revIncluded} used)`,
    '',
    '## Confirmed Scope',
    `- **Pages & Scope:** ${brief.scopeSummary}`,
    `- **Core Features:** ${brief.coreFeatures}`,
    `- **Content Ownership:** ${brief.contentOwnership}`,
    `- **Target Deadline:** ${brief.targetDeadline}`,
    `- **Budget Range:** ${brief.budgetRange}`,
    `- **Definition of Done:** ${brief.definitionOfDone}`,
    '',
    '## Pending Confirmation',
    ...(pendingItems.length > 0
      ? pendingItems.map((i) => `- **${i.deliverable}** (${i.status}) — ${i.note}`)
      : ['- None — all core items confirmed.']),
    '',
    '## Out of Scope (Not Included)',
    ...(outOfScopeItems.length > 0
      ? outOfScopeItems.map((o) => `- ${o}`)
      : ['- No explicit exclusions recorded yet.']),
    '',
    '## Deliverables Checklist',
    ...checklist.map((c) => `- [${c.completed ? 'x' : ' '}] ${c.text}`),
  ];

  return lines.join('\n');
}

export function formatBriefText(audit) {
  return formatBriefMarkdown(audit).replace(/^#+\s*/gm, '').replace(/\*\*/g, '');
}

export function formatClientConfirmationSummary(audit) {
  const confirmed = audit.items.filter((i) => i.status === 'Confirmed');
  const pending = audit.items.filter((i) => i.status === 'Missing' || i.status === 'Unclear');
  const outOfScope = [
    ...audit.exclusions.map((e) => e.label),
    ...audit.items.filter((i) => i.status === 'Out of Scope').map((i) => i.deliverable),
  ];

  return [
    'Hi! Before we begin, here is a quick summary of what we have confirmed so far:',
    '',
    'CONFIRMED:',
    ...(confirmed.length ? confirmed.map((c) => `• ${c.deliverable} (ref: "${c.source_quote}")`) : ['• None confirmed yet']),
    '',
    'PENDING CONFIRMATION:',
    ...(pending.length ? pending.map((p) => `• ${p.deliverable}`) : ['• None']),
    '',
    'OUT OF SCOPE (NOT INCLUDED):',
    ...(outOfScope.length ? outOfScope.map((o) => `• ${o}`) : ['• Standard exclusions apply unless added in writing']),
    '',
    'Please reply to confirm these details so we can lock the timeline and kick off!',
  ].join('\n');
}

export function formatQuestionsWhatsApp(questions) {
  const active = questions.filter((q) => q.selected);
  if (active.length === 0) return 'No questions selected.';
  return [
    'Hi! Thanks for sharing the project details. Before I send an accurate quote & timeline, could you clarify a few quick points?',
    '',
    ...active.map((q, idx) => `${idx + 1}. ${q.text}`),
    '',
    'Once these are confirmed, I can lock in the scope and launch plan!',
  ].join('\n');
}

export function formatQuestionsEmail(questions, projectTitle = 'Your Project') {
  const active = questions.filter((q) => q.selected);
  if (active.length === 0) return 'No questions selected.';
  return [
    `Subject: Quick clarifications before quoting — ${projectTitle}`,
    '',
    'Hi there,',
    '',
    'Thank you for reaching out with your project request. To make sure our quote and timeline are 100% accurate with no surprises, could you please confirm the following details?',
    '',
    ...active.map((q) => `• [${q.priority}] ${q.text}`),
    '',
    'As soon as we align on these points, I will share the finalized project brief and kickoff schedule.',
    '',
    'Best regards,',
  ].join('\n');
}

export function buildJsonSchemaOutput(audit) {
  const mapItem = (i) => ({
    deliverable: i.deliverable,
    status: i.status,
    source_quote: i.source_quote,
    action: i.action,
  });

  return {
    clarityScore: audit.readiness.score,
    verdict: audit.readiness.verdict,
    rawText: audit.rawText,
    confirmed: audit.items.filter((i) => i.status === 'Confirmed').map(mapItem),
    unclear: audit.items.filter((i) => i.status === 'Unclear').map(mapItem),
    missing: audit.items.filter((i) => i.status === 'Missing').map(mapItem),
    outOfScope: [
      ...audit.exclusions.map((e) => ({ deliverable: e.label, status: 'Out of Scope', source_quote: e.source_quote })),
      ...audit.items.filter((i) => i.status === 'Out of Scope').map(mapItem),
    ],
    brief: audit.brief,
    checklist: audit.checklist,
    questions: audit.questions.filter((q) => q.selected).map((q) => ({
      priority: q.priority,
      question: q.text,
      relatedStatus: q.relatedStatus,
    })),
  };
}

export function downloadWordDocument(audit) {
  const md = formatBriefMarkdown(audit)
    .replace(/^# (.*)$/gm, '<h1>$1</h1>')
    .replace(/^## (.*)$/gm, '<h2>$1</h2>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/^- (.*)$/gm, '<li>$1</li>')
    .replace(/\n/g, '<br/>');

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${audit.brief.projectTitle}</title><style>body{font-family:Georgia,serif;line-height:1.5;max-width:720px;margin:40px auto;color:#111}h1,h2{font-family:Arial,sans-serif}</style></head><body>${md}</body></html>`;
  const blob = new Blob([html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `briefready-${audit.id}.doc`;
  a.click();
  URL.revokeObjectURL(url);
}

export function printBriefPdf(audit) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 48;
  const maxWidth = 500;
  let y = 56;

  const addWrapped = (text, fontSize = 10, isBold = false, color = [24, 24, 27]) => {
    doc.setFont('helvetica', isBold ? 'bold' : 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, maxWidth);
    for (const line of lines) {
      if (y > 770) {
        doc.addPage();
        y = 56;
      }
      doc.text(line, margin, y);
      y += fontSize * 1.45;
    }
  };

  addWrapped(`Project Brief — ${audit.brief.projectTitle}`, 18, true, [0, 0, 0]);
  y += 4;
  addWrapped(
    `Readiness: ${audit.readiness.score}% (${audit.readiness.verdict})`,
    10,
    true,
    [82, 82, 91]
  );
  const rev = audit.revisionLimit || { included: 2, used: 0 };
  addWrapped(
    `Revision Limit: ${rev.included} rounds of changes included (${rev.used}/${rev.included} used)`,
    10,
    false,
    [82, 82, 91]
  );
  y += 12;

  addWrapped('Confirmed Scope', 13, true, [0, 0, 0]);
  y += 2;
  addWrapped(`Pages & Scope: ${audit.brief.scopeSummary}`);
  addWrapped(`Core Features: ${audit.brief.coreFeatures}`);
  addWrapped(`Content Ownership: ${audit.brief.contentOwnership}`);
  addWrapped(`Target Deadline: ${audit.brief.targetDeadline}`);
  addWrapped(`Budget Range: ${audit.brief.budgetRange}`);
  addWrapped(`Definition of Done: ${audit.brief.definitionOfDone}`);
  y += 10;

  const pending = audit.items.filter((i) => i.status === 'Missing' || i.status === 'Unclear');
  addWrapped('Pending Confirmation', 13, true, [0, 0, 0]);
  y += 2;
  if (pending.length === 0) {
    addWrapped('• None — all core items confirmed.');
  } else {
    pending.forEach((p) => addWrapped(`• ${p.deliverable} (${p.status})`));
  }
  y += 10;

  const outOfScope = [
    ...audit.exclusions.map((e) => `${e.label} ("${e.source_quote}")`),
    ...audit.items.filter((i) => i.status === 'Out of Scope').map((i) => i.deliverable),
  ];
  addWrapped('Out of Scope (Not Included)', 13, true, [0, 0, 0]);
  y += 2;
  if (outOfScope.length === 0) {
    addWrapped('• No explicit exclusions recorded.');
  } else {
    outOfScope.forEach((o) => addWrapped(`• ${o}`));
  }
  y += 10;

  addWrapped('Deliverables Checklist', 13, true, [0, 0, 0]);
  y += 2;
  audit.checklist.forEach((c) => addWrapped(`[${c.completed ? 'x' : ' '}] ${c.text}`));

  doc.save(`briefready-${audit.id}.pdf`);
}
