/**
 * Deterministic client-side brief analyzer, verifyQuote() guardrail,
 * and local Prompt Improver / Rewriter.
 */

export const MANDATORY_CATEGORIES = [
  {
    key: 'pages_scope',
    label: 'Pages & Scope',
    question: 'How many pages or screens and what exact deliverables are included in scope?',
    priority: 'High',
  },
  {
    key: 'core_features',
    label: 'Core Features',
    question: 'Which specific functional features (e.g., contact form, CMS, payments, auth) are required?',
    priority: 'High',
  },
  {
    key: 'content_ownership',
    label: 'Content Ownership',
    question: 'Will you provide all copywriting, images, and brand assets, or should we source/create them?',
    priority: 'Medium',
  },
  {
    key: 'target_deadline',
    label: 'Target Deadline',
    question: 'What is your target launch date and preferred review milestone schedule?',
    priority: 'High',
  },
  {
    key: 'budget_range',
    label: 'Budget Range',
    question: 'What budget range or fixed-fee target do you have allocated for this project?',
    priority: 'High',
  },
  {
    key: 'definition_of_done',
    label: 'Definition of Done',
    question: 'How will we measure completion and final sign-off (e.g., staging approval, QA checklist)?',
    priority: 'Medium',
  },
];

export const VAGUE_TERM_DICTIONARY = {
  modern: {
    term: 'modern',
    category: 'Visual Style',
    whyRisky: '"Modern" means different things to different clients (minimalist, brutalist, 3D, corporate) and causes redesign loops.',
    replacement: 'Match layout and visual tone to 2-3 agreed reference URLs with a locked palette and typography.',
    question: 'Do you have 2-3 reference websites that reflect what "modern" means to you?',
    priority: 'Medium',
  },
  simple: {
    term: 'simple',
    category: 'Scope & UX',
    whyRisky: '"Simple" often hides complex backend, state, or edge-case expectations under a minimal UI.',
    replacement: 'Single-page layout with up to 5 sections and 1 contact form, excluding custom animations.',
    question: 'When you say "simple", which exact pages and interactions do you expect in v1?',
    priority: 'Medium',
  },
  clean: {
    term: 'clean',
    category: 'Visual Style',
    whyRisky: 'Subjective aesthetic adjective without measurable layout density or typography rules.',
    replacement: 'Editorial layout following a 12-column grid and provided brand tokens.',
    question: 'Can you share 1-2 examples of the "clean" aesthetic you want us to follow?',
    priority: 'Medium',
  },
  minimal: {
    term: 'minimal',
    category: 'Visual Style',
    whyRisky: 'Clients may expect micro-interactions or custom illustrations while calling the design "minimal".',
    replacement: 'Minimalist UI with system typography, max 2 accent colors, and zero custom illustrations.',
    question: 'Does "minimal" mean fewer pages/features, or specifically a sparse visual style?',
    priority: 'Medium',
  },
  quickly: {
    term: 'quickly',
    category: 'Target Timeline',
    whyRisky: '"Quickly" can mean 48 hours to a client and 3 weeks to a developer, creating immediate friction.',
    replacement: 'Target launch within 2 weeks with 2 scheduled review milestones.',
    question: 'What exact target launch date or milestone schedule does "quickly" mean for you?',
    priority: 'High',
  },
  asap: {
    term: 'asap',
    category: 'Target Timeline',
    whyRisky: 'Unbounded urgency leads to weekend expectations and rushed sign-off disputes.',
    replacement: 'Sprint delivery by a fixed calendar date contingent on assets delivered at kickoff.',
    question: 'What is the hard calendar date behind "ASAP", and is there a specific event driving it?',
    priority: 'High',
  },
  fast: {
    term: 'fast',
    category: 'Timeline / Performance',
    whyRisky: 'Ambiguous between delivery speed and page-load performance (Core Web Vitals).',
    replacement: 'Delivery in 10 business days; Lighthouse Performance score >= 90 on production build.',
    question: 'By "fast", do you mean a fast delivery timeline, fast page load speed, or both?',
    priority: 'High',
  },
  soon: {
    term: 'soon',
    category: 'Target Timeline',
    whyRisky: 'No concrete start or delivery date makes resource scheduling impossible.',
    replacement: 'Kickoff on an agreed start date with final staging delivery 14 days later.',
    question: 'Which specific week or date are you targeting for launch?',
    priority: 'High',
  },
  'user-friendly': {
    term: 'user-friendly',
    category: 'UX & Accessibility',
    whyRisky: 'Subjective usability claim with no defined user personas, flows, or WCAG target.',
    replacement: 'WCAG 2.1 AA contrast compliance, mobile-first navigation, and <= 3-step form flow.',
    question: 'Which key user tasks must be easiest, and do you require WCAG accessibility compliance?',
    priority: 'Medium',
  },
  flexible: {
    term: 'flexible',
    category: 'Budget / Scope',
    whyRisky: 'Usually signals either an unapproved budget or an expectation of free scope additions.',
    replacement: 'Fixed base fee for v1 scope; out-of-scope additions billed at an agreed hourly rate.',
    question: 'Even if flexible, what comfortable budget ceiling should we design the proposal around?',
    priority: 'High',
  },
  cheap: {
    term: 'cheap',
    category: 'Budget Range',
    whyRisky: 'Signals price-sensitivity that often clashes with custom engineering or unlimited revisions.',
    replacement: 'Lean MVP package with a fixed cap using pre-built UI components and 1 revision round.',
    question: 'What is your maximum budget ceiling so we can recommend the right lean scope?',
    priority: 'High',
  },
  responsive: {
    term: 'responsive',
    category: 'Device Support',
    whyRisky: 'Without explicit breakpoints, clients may expect tablet-landscape, 4K ultrawide, or legacy browser support.',
    replacement: 'Responsive across mobile (375px), tablet (768px), and desktop (1280px+) on evergreen browsers.',
    question: 'Which specific devices/breakpoints (mobile, tablet, desktop) must be tested for sign-off?',
    priority: 'Medium',
  },
};

const RED_FLAG_PATTERNS = [
  {
    id: 'rf-small-tweak',
    pattern: /\b(just a small tweak|small tweak|quick tweak|tiny change|here and there)\b/i,
    label: 'Unbounded "Small Tweaks"',
    tip: 'Cap revisions explicitly in writing (e.g., "Includes 2 rounds of consolidated feedback; additional tweaks billed hourly").',
  },
  {
    id: 'rf-figure-later',
    pattern: /\b(figure it out later|decide later|play it by ear|as we go|tbd)\b/i,
    label: 'Deferred Decisions ("Figure It Out Later")',
    tip: 'Lock v1 scope before kickoff and move undecided features into a separate Phase 2 estimate.',
  },
  {
    id: 'rf-budget-flexible',
    pattern: /\b(budget is flexible|flexible budget|no fixed budget|open budget)\b/i,
    label: 'Undefined Budget Ceiling',
    tip: 'Anchor a concrete range upfront (e.g., "$3,000-$4,500") before investing time in detailed architecture.',
  },
  {
    id: 'rf-like-giant',
    pattern: /\b(like amazon|like apple|like airbnb|like uber|like netflix|like stripe)\b/i,
    label: 'Enterprise Benchmark Comparison',
    tip: 'Clarify whether they mean visual inspiration only—not billion-dollar feature parity.',
  },
  {
    id: 'rf-unlimited-revisions',
    pattern: /\b(unlimited revisions|until we love it|as many changes)\b/i,
    label: 'Unlimited Revisions Risk',
    tip: 'Never accept unlimited revisions; define 2 structured review milestones with 48-hour sign-off.',
  },
];

const CONFIRMED_RULES = [
  {
    category: 'Deliverable',
    categoryKey: 'pages_scope',
    pattern: /\b(\d+\s*[- ]?(?:page|screen|section|view)s?\s+[a-z0-9 &/-]{0,35}(?:website|site|storefront|store|dashboard|app|portal|landing page)|portfolio website|e-commerce (?:storefront|store|website)|shopify (?:store|migration)|landing page|saas dashboard|admin panel|web app(?:lication)?|mobile app|ios(?:\s*(?:&|and)\s*android)?\s+[a-z0-9 -]{0,20}app|android app|website|storefront|dashboard redesign|redesign)\b/i,
    labelFromMatch: (m) => `Deliverable: ${m[0].trim()}`,
    action: 'Include in brief',
  },
  {
    category: 'Pages & Scope',
    categoryKey: 'pages_scope',
    pattern: /\b(\d+\s+(?:pages|screens|sections|products|views))\b/i,
    labelFromMatch: (m) => `Scope Size: ${m[0].trim()}`,
    action: 'Include in brief',
  },
  {
    category: 'Tech Stack',
    categoryKey: 'core_features',
    pattern: /\b(react(?:\s*\+\s*tailwind(?:\s*css)?)?|react native|next\.js|tailwind\s*css|vue|svelte|angular|flutter|node\.js|python|django|wordpress|shopify|woocommerce|webflow|supabase|firebase|postgres(?:ql)?|figma|vercel|aws)\b/i,
    labelFromMatch: (m) => `Stack / Platform: ${m[0].trim()}`,
    action: 'Include in brief',
  },
  {
    category: 'Core Features',
    categoryKey: 'core_features',
    pattern: /\b(stripe checkout|payment(?:s| integration| gateway)?|subscriptions?|product filtering|contact form|booking(?: system)?|scheduling|workout calendar|calendar|csv(?:\s*\/\s*pdf)? export|pdf export|dark mode|search|analytics|rest (?:api|endpoints?)|api integration|user (?:login|auth|authentication|accounts)|authentication|login|signup|push notifications|email notifications|chat|messaging|seo(?: setup)?|blog|cms|admin panel|role-based access|multilingual)\b/i,
    labelFromMatch: (m) => `Feature: ${m[0].trim()}`,
    action: 'Include in brief',
  },
  {
    category: 'Content Ownership',
    categoryKey: 'content_ownership',
    pattern: /\b((?:we|client|i)\s+(?:will\s+|'ll\s+)?(?:provide|supply|send|share)\s+[^.,;\n]{3,60}|already have\s+(?:the\s+)?(?:figma|designs?|logo|copy|brand guidelines|assets)[^.,;\n]{0,30}|(?:you|freelancer|agency)\s+(?:will\s+)?(?:write|create|source)\s+[^.,;\n]{3,45}|need copywriting)\b/i,
    labelFromMatch: (m) => `Content Ownership: ${m[0].trim()}`,
    action: 'Include in brief',
  },
  {
    category: 'Target Deadline',
    categoryKey: 'target_deadline',
    pattern: /\b((?:by|launch(?:ing)?\s+by|target(?:\s+launch)?(?:\s+is)?|deadline(?:\s+is)?)\s+(?:jan|feb|mar|apr|may|jun|june|jul|july|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2}(?:st|nd|rd|th)?|(?:by|before)\s+(?:end of (?:the )?(?:week|month|quarter)|next (?:monday|tuesday|wednesday|thursday|friday|week|month))|(?:in|within)\s+\d+\s+(?:weeks?|days?|months?)|\d{1,2}\/\d{1,2}\/\d{2,4}|\d{4}-\d{2}-\d{2}|\d+\s*[- ]?(?:week|day|month)\s+(?:sprint|timeline))\b/i,
    labelFromMatch: (m) => `Target Timeline: ${m[0].trim()}`,
    action: 'Include in brief',
  },
  {
    category: 'Budget Range',
    categoryKey: 'budget_range',
    pattern: /([$€£₹]\s?\d[\d,]*(?:\s?(?:-|to)\s?[$€£₹]?\d[\d,]*)?(?:\s*(?:k|fixed|usd|eur|gbp|inr))?|\bbudget(?:\s+is|\s+around|\s+of)?\s+[$€£₹]?\d[\d,]*(?:\s*(?:usd|eur|gbp|inr|dollars|euros|k))?|\b\d[\d,]*(?:\s?(?:-|to)\s?\d[\d,]*)?\s*(?:usd|eur|gbp|inr|dollars|euros)\b)/i,
    labelFromMatch: (m) => `Budget: ${m[0].trim()}`,
    action: 'Include in brief',
  },
  {
    category: 'Definition of Done',
    categoryKey: 'definition_of_done',
    pattern: /\b(sign-off\s+(?:is\s+)?when\s+[^.,;\n]{5,80}|responsive qa on [^.,;\n]{3,40}|acceptance criteria[^.,;\n]{3,60}|deployed to [a-z0-9 .-]{2,30}|staging approval|final handover)\b/i,
    labelFromMatch: (m) => `Sign-off Criteria: ${m[0].trim()}`,
    action: 'Include in brief',
  },
];

const NEGATION_PATTERN = /\b(?:no|without|exclude|excluding|don't need|do not need|not needed|skip)\s+([a-z0-9 ,/&+-]{2,45}?)(?=[.,;\n]|$|\band\s+(?:we|the|our)\b)/gi;

export function verifyQuote(rawText, candidate) {
  if (!rawText || !candidate || typeof candidate !== 'string') return null;
  const trimmed = candidate.trim();
  if (!trimmed) return null;
  const lowerRaw = rawText.toLowerCase();
  const idx = lowerRaw.indexOf(trimmed.toLowerCase());
  if (idx === -1) return null;
  return rawText.slice(idx, idx + trimmed.length);
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findAllGlobalMatches(rawText, regex) {
  const flags = regex.flags.includes('g') ? regex.flags : `${regex.flags}g`;
  const re = new RegExp(regex.source, flags);
  const results = [];
  let match;
  while ((match = re.exec(rawText)) !== null) {
    if (match[0]) results.push(match);
    if (match[0].length === 0) re.lastIndex += 1;
  }
  return results;
}

export function computeReadiness(items) {
  const confirmedCount = items.filter((i) => i.status === 'Confirmed').length;
  const unclearCount = items.filter((i) => i.status === 'Unclear').length;
  const missingCount = items.filter((i) => i.status === 'Missing').length;
  const excludedCount = items.filter((i) => i.status === 'Out of Scope').length;

  const totalConsidered = confirmedCount + unclearCount + missingCount;
  if (totalConsidered === 0) {
    return {
      score: 0,
      verdict: 'Do Not Start — High Scope Risk',
      level: 'high',
      counts: { confirmed: 0, unclear: 0, missing: 0, excluded: excludedCount },
    };
  }

  const rawScore = Math.round(((confirmedCount * 1 + unclearCount * 0.4) / totalConsidered) * 100);
  const hasCriticalBlocker = items.some(
    (i) =>
      (i.status === 'Missing' || i.status === 'Unclear') &&
      ['budget_range', 'pages_scope', 'target_deadline'].includes(i.categoryKey)
  );

  const score = hasCriticalBlocker ? Math.min(rawScore, 79) : Math.max(0, Math.min(100, rawScore));

  let verdict = 'Do Not Start — High Scope Risk';
  let level = 'high';
  if (score >= 80 && !hasCriticalBlocker) {
    verdict = 'Ready to Quote & Build';
    level = 'ready';
  } else if (score >= 50) {
    verdict = 'Clarify First — Moderate Risk';
    level = 'moderate';
  }

  return {
    score,
    verdict,
    level,
    counts: {
      confirmed: confirmedCount,
      unclear: unclearCount,
      missing: missingCount,
      excluded: excludedCount,
    },
  };
}

export function analyzeBrief(rawText, existingState = null, projectType = existingState?.projectType || 'website') {
  const cleanText = (rawText || '').trim();
  const items = [];
  const seenQuotes = new Set();

  // 1. Negation handling first so excluded phrases aren't marked Confirmed
  const exclusions = [];
  const negatedSpans = [];
  const negMatches = findAllGlobalMatches(cleanText, NEGATION_PATTERN);
  for (const m of negMatches) {
    const verified = verifyQuote(cleanText, m[0]);
    if (!verified) continue;
    negatedSpans.push({ start: m.index, end: m.index + m[0].length });
    exclusions.push({
      id: `excl-${exclusions.length + 1}`,
      label: m[1].trim(),
      source_quote: verified,
      reason: 'Explicitly excluded by client',
    });
  }

  // 2. Extract Confirmed items with verifyQuote()
  for (const rule of CONFIRMED_RULES) {
    const matches = findAllGlobalMatches(cleanText, rule.pattern);
    for (const match of matches) {
      const mStart = match.index;
      const mEnd = mStart + match[0].length;
      const isInsideNegation = negatedSpans.some((s) => mStart >= s.start && mEnd <= s.end);
      if (isInsideNegation) continue;

      const verified = verifyQuote(cleanText, match[0]);
      if (!verified) continue;
      const key = `${rule.categoryKey}:${verified.toLowerCase()}`;
      if (seenQuotes.has(key)) continue;
      seenQuotes.add(key);

      items.push({
        id: `conf-${items.length + 1}`,
        deliverable: rule.labelFromMatch(match),
        category: rule.category,
        categoryKey: rule.categoryKey,
        status: 'Confirmed',
        source_quote: verified,
        action: rule.action,
        note: 'Explicitly stated in client request.',
        manual: false,
        sourceType: 'initial',
      });
    }
  }

  // 3. Whole-word Vague-Term Flagging (Unclear)
  for (const [termKey, dict] of Object.entries(VAGUE_TERM_DICTIONARY)) {
    if (
      termKey === 'responsive' &&
      /\b(375px|768px|1280px|desktop and mobile|mobile and desktop|breakpoints?)\b/i.test(cleanText)
    ) {
      continue;
    }
    const wordRe = new RegExp(`\\b${escapeRegExp(termKey)}\\b`, 'i');
    const match = wordRe.exec(cleanText);
    if (!match) continue;
    const verified = verifyQuote(cleanText, match[0]);
    if (!verified) continue;
    items.push({
      id: `unc-${items.length + 1}`,
      deliverable: `${dict.category}: "${verified}"`,
      category: dict.category,
      categoryKey:
        termKey === 'quickly' || termKey === 'asap' || termKey === 'soon' || termKey === 'fast'
          ? 'target_deadline'
          : termKey === 'flexible' || termKey === 'cheap'
            ? 'budget_range'
            : 'visual_style',
      status: 'Unclear',
      source_quote: verified,
      vagueTermKey: termKey,
      action: 'Ask for clarification',
      note: dict.whyRisky,
      manual: false,
      sourceType: 'initial',
    });
  }

  // 4. Mandatory Missing-Decision Checker
  for (const cat of MANDATORY_CATEGORIES) {
    const hasConfirmed = items.some((i) => i.categoryKey === cat.key && i.status === 'Confirmed');
    const hasUnclear = items.some((i) => i.categoryKey === cat.key && i.status === 'Unclear');
    if (!hasConfirmed && !hasUnclear) {
      items.push({
        id: `miss-${cat.key}`,
        deliverable: cat.label,
        category: cat.label,
        categoryKey: cat.key,
        status: 'Missing',
        source_quote: null,
        action: 'To Be Confirmed',
        note: `Not mentioned in request. ${cat.question}`,
        manual: false,
        sourceType: 'initial',
      });
    }
  }

  // 5. Red-Flag Scope Creep Radar
  const redFlags = [];
  for (const rf of RED_FLAG_PATTERNS) {
    const m = rf.pattern.exec(cleanText);
    if (!m) continue;
    const verified = verifyQuote(cleanText, m[0]);
    if (!verified) continue;
    redFlags.push({
      id: rf.id,
      label: rf.label,
      source_quote: verified,
      tip: rf.tip,
    });
  }

  const preservedManual = existingState?.items?.filter((i) => i.manual) || [];
  const mergedItems = [...items, ...preservedManual];

  const confirmedByCat = (key) =>
    mergedItems.filter((i) => i.status === 'Confirmed' && i.categoryKey === key).map((i) => i.deliverable);

  const brief = {
    projectTitle: confirmedByCat('pages_scope')[0]?.replace(/^(?:Deliverable|Scope Size):\s*/i, '') || 'To be confirmed',
    scopeSummary: confirmedByCat('pages_scope').join(' • ') || 'To be confirmed',
    coreFeatures: confirmedByCat('core_features').join(' • ') || 'To be confirmed',
    contentOwnership: confirmedByCat('content_ownership').join(' • ') || 'To be confirmed',
    targetDeadline: confirmedByCat('target_deadline').join(' • ') || 'To be confirmed',
    budgetRange: confirmedByCat('budget_range').join(' • ') || 'To be confirmed',
    definitionOfDone: confirmedByCat('definition_of_done').join(' • ') || 'To be confirmed',
  };

  const checklist = mergedItems
    .filter((i) => i.status === 'Confirmed')
    .map((i, idx) => ({
      id: `chk-${idx + 1}`,
      text: i.deliverable,
      completed: false,
      verified: true,
    }));

  if (checklist.length === 0) {
    checklist.push({
      id: 'chk-pending-1',
      text: 'Confirm pages, features, and launch date before starting build',
      completed: false,
      verified: false,
    });
  }

  const questions = [];
  for (const item of mergedItems) {
    if (item.status === 'Unclear' && item.vagueTermKey && VAGUE_TERM_DICTIONARY[item.vagueTermKey]) {
      const dict = VAGUE_TERM_DICTIONARY[item.vagueTermKey];
      questions.push({
        id: `q-${questions.length + 1}`,
        text: dict.question,
        priority: dict.priority,
        relatedStatus: 'Unclear',
        source_quote: item.source_quote,
        selected: true,
      });
    } else if (item.status === 'Missing') {
      const cat = MANDATORY_CATEGORIES.find((c) => c.key === item.categoryKey);
      if (cat) {
        questions.push({
          id: `q-${questions.length + 1}`,
          text: cat.question,
          priority: cat.priority,
          relatedStatus: 'Missing',
          source_quote: null,
          selected: true,
        });
      }
    }
  }

  const readiness = computeReadiness(mergedItems);

  return {
    id: existingState?.id || `brief-${Date.now()}`,
    projectType,
    createdAt: existingState?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    rawText: cleanText,
    clarityScore: readiness.score,
    readiness,
    revisionLimit: existingState?.revisionLimit || { included: 2, used: 0 },
    items: mergedItems,
    exclusions,
    redFlags,
    brief,
    checklist,
    questions,
  };
}

export function analyzeReplyDiff(currentAudit, replyText) {
  const replyAnalysis = analyzeBrief(replyText);
  const proposals = [];

  for (const incoming of replyAnalysis.items) {
    if (incoming.status !== 'Confirmed') continue;
    const existingSameCat = currentAudit.items.find(
      (i) => i.categoryKey === incoming.categoryKey && (i.status === 'Missing' || i.status === 'Unclear')
    );
    const existingConfirmed = currentAudit.items.find(
      (i) => i.categoryKey === incoming.categoryKey && i.status === 'Confirmed'
    );

    if (existingSameCat) {
      proposals.push({
        id: `prop-${proposals.length + 1}`,
        targetId: existingSameCat.id,
        category: existingSameCat.category,
        oldStatus: existingSameCat.status,
        oldText: existingSameCat.deliverable,
        newStatus: 'Confirmed',
        newText: incoming.deliverable,
        source_quote: incoming.source_quote,
        contradiction: false,
        accepted: true,
      });
    } else if (existingConfirmed && existingConfirmed.source_quote?.toLowerCase() !== incoming.source_quote?.toLowerCase()) {
      proposals.push({
        id: `prop-${proposals.length + 1}`,
        targetId: existingConfirmed.id,
        category: existingConfirmed.category,
        oldStatus: 'Confirmed',
        oldText: existingConfirmed.deliverable,
        newStatus: 'Confirmed',
        newText: incoming.deliverable,
        source_quote: incoming.source_quote,
        contradiction: true,
        accepted: false,
      });
    } else if (!existingConfirmed) {
      proposals.push({
        id: `prop-${proposals.length + 1}`,
        targetId: null,
        category: incoming.category,
        oldStatus: 'New',
        oldText: 'Not previously listed',
        newStatus: 'Confirmed',
        newText: incoming.deliverable,
        source_quote: incoming.source_quote,
        contradiction: false,
        accepted: true,
        categoryKey: incoming.categoryKey,
      });
    }
  }

  return proposals;
}

/**
 * Generates concrete, prompt-level improvement suggestions for any pasted prompt.
 */
export function suggestPromptChanges(audit) {
  if (!audit) return [];
  const suggestions = [];

  for (const item of audit.items) {
    if (item.status === 'Unclear' && item.vagueTermKey && VAGUE_TERM_DICTIONARY[item.vagueTermKey]) {
      const dict = VAGUE_TERM_DICTIONARY[item.vagueTermKey];
      suggestions.push({
        id: `sug-${item.id}`,
        kind: 'replace',
        label: `Clarify "${item.source_quote}"`,
        reason: dict.whyRisky,
        find: item.source_quote,
        addition: dict.replacement,
      });
    } else if (item.status === 'Missing') {
      const defaults = {
        pages_scope: 'Scope includes 5 core pages/screens.',
        core_features: 'Core features include a contact form and responsive navigation.',
        content_ownership: 'Client will provide all copy, images, and brand assets by kickoff.',
        target_deadline: 'Target launch in 3 weeks with 2 review milestones.',
        budget_range: 'Budget is $3,500 fixed.',
        definition_of_done: 'Sign-off is when all pages pass responsive QA on desktop and mobile.',
      };
      suggestions.push({
        id: `sug-${item.id}`,
        kind: 'append',
        label: `Add ${item.category}`,
        reason: `${item.category} is missing from the prompt.`,
        addition: defaults[item.categoryKey] || `${item.category}: To be confirmed.`,
      });
    }
  }

  return suggestions;
}

/**
 * Rewrites the given prompt based on either user natural-language instructions
 * or selected improvement suggestions.
 */
export function rewritePromptWithInstructions(rawText, instruction, audit) {
  let updated = (rawText || '').trim();
  const appliedNotes = [];
  const trimmedInstr = (instruction || '').trim();

  // 1. Handle explicit "replace X with Y" / "change X to Y"
  const replaceMatch = trimmedInstr.match(
    /(?:replace|change)\s+["']?([^"']+?)["']?\s+(?:with|to)\s+["']?([^"']+)["']?$/i
  );
  if (replaceMatch) {
    const [, fromTerm, toTerm] = replaceMatch;
    const re = new RegExp(`\\b${escapeRegExp(fromTerm.trim())}\\b`, 'gi');
    if (re.test(updated)) {
      updated = updated.replace(re, toTerm.trim());
      appliedNotes.push(`Replaced "${fromTerm.trim()}" with "${toTerm.trim()}"`);
      return { rewritten: updated, notes: appliedNotes };
    }
  }

  // 2. If instruction asks to "apply all" or is empty, apply all suggested fixes
  if (!trimmedInstr || /\b(apply all|fix all|improve all|auto)\b/i.test(trimmedInstr)) {
    const suggestions = suggestPromptChanges(audit);
    const appends = [];
    for (const sug of suggestions) {
      if (sug.kind === 'replace' && sug.find) {
        appends.push(sug.addition);
        appliedNotes.push(sug.label);
      } else if (sug.kind === 'append') {
        appends.push(sug.addition);
        appliedNotes.push(sug.label);
      }
    }
    if (appends.length > 0) {
      const separator = /[.!?]$/.test(updated) ? ' ' : '. ';
      updated = `${updated}${separator}${appends.join(' ')}`;
    }
    return { rewritten: updated, notes: appliedNotes };
  }

  // 3. Otherwise, cleanly integrate the user's custom instruction into the prompt
  // Strip leading imperative verbs like "add ", "include ", "set ", "make sure "
  const cleanedClause = trimmedInstr
    .replace(/^(?:please\s+)?(?:add|include|set|specify|mention|append)\s+/i, '')
    .trim();
  const formattedClause =
    cleanedClause.charAt(0).toUpperCase() + cleanedClause.slice(1).replace(/[.!?]*$/, '') + '.';

  const separator = /[.!?]$/.test(updated) ? ' ' : '. ';
  updated = `${updated}${separator}${formattedClause}`;
  appliedNotes.push(`Added: "${formattedClause}"`);

  return { rewritten: updated, notes: appliedNotes };
}

export const PROJECT_TYPES = [
  { id: 'website', label: 'Website' },
  { id: 'mobile', label: 'Mobile App' },
  { id: 'branding', label: 'Logo & Branding' },
  { id: 'landing', label: 'Landing Page' },
  { id: 'redesign', label: 'UI/UX Redesign' },
  { id: 'custom', label: 'Custom Project' },
];

export const BRIEF_TEMPLATES = [
  {
    id: 'marketing-site',
    name: 'Marketing Website',
    text: 'Build a 6-page marketing website in Next.js + Tailwind CSS with CMS blog, contact form, and SEO setup. No user login needed. We will provide Figma brand guidelines and copy. Budget $4,500 fixed, target launch in 4 weeks, sign-off upon responsive QA on desktop and mobile.',
  },
  {
    id: 'brand-identity',
    name: 'Brand Identity',
    text: 'Logo & branding package for a family restaurant: primary logo, 2 alternates, color palette, typography guide, and menu layout. No website included. We will provide moodboard references. Budget $3,500, target launch in 4 weeks with concepts in 7 days, sign-off on final vector files.',
  },
  {
    id: 'mobile-mvp',
    name: 'Mobile App MVP',
    text: 'Need a 6-screen iOS & Android fitness app with user login, workout calendar, and push notifications. No web version needed. We already have Figma designs. Launch in 4 weeks, budget $8,000 fixed, sign-off on TestFlight staging approval.',
  },
  {
    id: 'landing-page',
    name: 'Landing Page Copy',
    text: 'High-converting 1-page SaaS landing page with hero, pricing table, testimonials, and Stripe checkout link. Without a CMS. We will supply product screenshots. Budget $1,800, launch in 2 weeks, sign-off when deployed to Vercel.',
  },
  {
    id: 'woocommerce',
    name: 'WooCommerce Build',
    text: 'WooCommerce e-commerce store with 50 products, product filtering, Stripe checkout, and email notifications. No custom mobile app. Client will provide product CSVs and photos. Budget $3,800, target launch in 5 weeks, sign-off after test order QA.',
  },
  {
    id: 'annual-report',
    name: 'Annual Report Design',
    text: 'Design a 24-page interactive annual report PDF and web summary for our nonprofit audience. We will provide all copy and financial charts. Budget $2,600, deadline in 3 weeks, sign-off on print-ready PDF.',
  },
  {
    id: 'discovery',
    name: 'Discovery Workshop',
    text: '2-week product discovery workshop and clickable Figma prototype for a B2B portal. Includes user flows, architecture brief, and 8 core screens. Budget $2,200 fixed, sign-off on final prototype walkthrough.',
  },
  {
    id: 'blank',
    name: 'Blank Template',
    text: '',
  },
];

/**
 * 9-Slot Brief Schema Analysis (Briefance-style):
 * Scope, Budget, Timeline, Deliverables, Tech stack / Platform,
 * Audience, Assets, Integrations, References.
 */
export function computeNineSlotSchema(rawText, items) {
  const text = rawText || '';
  const hasCat = (key, status) =>
    items.some((i) => i.categoryKey === key && i.status === status);

  const slotStatus = (detected, partial = false) =>
    detected ? 'Detected' : partial ? 'Partial' : 'Missing';

  const hasAudience = /\b(for\s+(?:our|a|an)\s+[a-z0-9 -]{3,30}|target audience|b2b|b2c|customers|students|patients|clinics|startups|skincare|nonprofit|restaurant|fitness)\b/i.test(text);
  const hasIntegrations = /\b(stripe|shopify|cms|rest api|api integration|push notifications|analytics|firebase|supabase|mailchimp|hubspot|zapier|webhook)\b/i.test(text);
  const hasReferences = /\b(like\s+[a-z0-9]+|reference|inspiration|moodboard|figma|example\s+(?:site|url)s?)\b/i.test(text);

  const slots = [
    { key: 'scope', label: 'Scope', status: slotStatus(hasCat('pages_scope', 'Confirmed'), hasCat('pages_scope', 'Unclear')) },
    { key: 'budget', label: 'Budget', status: slotStatus(hasCat('budget_range', 'Confirmed'), hasCat('budget_range', 'Unclear')) },
    { key: 'timeline', label: 'Timeline', status: slotStatus(hasCat('target_deadline', 'Confirmed'), hasCat('target_deadline', 'Unclear')) },
    { key: 'deliverables', label: 'Deliverables', status: slotStatus(items.some((i) => i.category === 'Deliverable' && i.status === 'Confirmed')) },
    { key: 'tech_stack', label: 'Tech stack / Platform', status: slotStatus(items.some((i) => i.category === 'Tech Stack' && i.status === 'Confirmed')) },
    { key: 'audience', label: 'Audience', status: slotStatus(hasAudience) },
    { key: 'assets', label: 'Assets', status: slotStatus(hasCat('content_ownership', 'Confirmed')) },
    { key: 'integrations', label: 'Integrations', status: slotStatus(hasIntegrations) },
    { key: 'references', label: 'References', status: slotStatus(hasReferences) },
  ];

  const detectedCount = slots.filter((s) => s.status === 'Detected').length;
  const confidence = detectedCount >= 7 ? 'high' : detectedCount >= 4 ? 'medium' : 'low';

  return { slots, detectedCount, total: 9, confidence };
}

/**
 * Rate-anchored Quote Calculator (Briefance formula)
 */
export function calculateQuoteBand({
  hourlyRate = 85,
  currency = 'USD',
  overheadPct = 15,
  bestHours = 24,
  worstHours = 40,
  revisionRounds = 2,
  hoursPerRound = 3,
  clarity = 'some_gaps',
}) {
  const bufferMap = { clear: 0.1, some_gaps: 0.25, vague: 0.45 };
  const bufferPct = bufferMap[clarity] ?? 0.25;
  const revHours = Number(revisionRounds) * Number(hoursPerRound);
  const multiplier = (1 + Number(overheadPct) / 100) * (1 + bufferPct);

  const minHours = Math.round((Number(bestHours) + revHours) * multiplier);
  const maxHours = Math.round((Number(worstHours) + revHours) * multiplier);

  const round50 = (n) => Math.max(50, Math.round(n / 50) * 50);
  const minPrice = round50(minHours * Number(hourlyRate));
  const maxPrice = round50(maxHours * Number(hourlyRate));

  const symMap = { USD: '$', EUR: '€', GBP: '£', INR: '₹', TRY: '₺' };
  const sym = symMap[currency] || '$';
  const fmt = (n) => `${sym}${n.toLocaleString()}`;

  const confidence = clarity === 'clear' ? 'High' : clarity === 'some_gaps' ? 'Medium' : 'Low';
  const quoteMessage = `Based on the current scope, estimated effort is ${minHours}–${maxHours} billable hours (including ${revisionRounds} revision rounds, project coordination, and a ${Math.round(bufferPct * 100)}% scope-clarity buffer). Estimated investment: ${fmt(minPrice)} – ${fmt(maxPrice)} ${currency}.`;

  return {
    minHours,
    maxHours,
    minPrice,
    maxPrice,
    formattedRange: `${fmt(minPrice)} – ${fmt(maxPrice)}`,
    confidence,
    bufferPct: Math.round(bufferPct * 100),
    revHours,
    quoteMessage,
  };
}

/**
 * Generates a 4-phase client-ready Proposal from the current audit + quote band.
 */
export function generateProposal(audit, quoteBand) {
  const confirmed = audit.items.filter((i) => i.status === 'Confirmed').map((i) => i.deliverable);
  const outOfScope = [
    ...audit.exclusions.map((e) => `${e.label} ("${e.source_quote}")`),
    ...audit.items.filter((i) => i.status === 'Out of Scope').map((i) => i.deliverable),
    'Ongoing post-launch maintenance & hosting fees unless contracted separately',
    'Unapproved Phase 2 features or extra revision rounds beyond agreed cap',
  ];

  const phases = [
    {
      num: '01',
      title: 'Discovery, Assets & Architecture',
      detail: `Confirm brand assets (${audit.brief.contentOwnership}), finalize requirements, and lock v1 wireframes.`,
    },
    {
      num: '02',
      title: 'Core Build & Feature Implementation',
      detail: confirmed.length
        ? `Implement confirmed deliverables: ${confirmed.slice(0, 4).join(', ')}.`
        : 'Implement core pages, responsive layout, and primary user flows.',
    },
    {
      num: '03',
      title: 'Review Milestones & Revisions',
      detail: '2 consolidated feedback rounds with 48-hour review windows to keep launch on schedule.',
    },
    {
      num: '04',
      title: 'QA, Handover & Launch',
      detail: `Final verification against sign-off criteria (${audit.brief.definitionOfDone}) and production deployment.`,
    },
  ];

  return {
    title: `Project Proposal — ${audit.brief.projectTitle}`,
    investment: audit.brief.budgetRange !== 'To be confirmed' ? audit.brief.budgetRange : quoteBand.formattedRange,
    timeline: audit.brief.targetDeadline !== 'To be confirmed' ? audit.brief.targetDeadline : 'To be confirmed',
    outOfScope,
    phases,
  };
}

/**
 * Mid-project Scope Creep / Change-Order Analyzer
 */
export function analyzeChangeRequest(originalScope, newRequest, hourlyRate = 85, currency = 'USD') {
  const origLower = (originalScope || '').toLowerCase();
  const reqText = (newRequest || '').trim();
  const reqAnalysis = analyzeBrief(reqText);

  const extractedItems = reqAnalysis.items.filter((i) => i.status === 'Confirmed');
  const addedItems = extractedItems.filter(
    (i) => !origLower.includes((i.source_quote || '').toLowerCase())
  );
  const alreadyIncludedItems = extractedItems.filter((i) =>
    origLower.includes((i.source_quote || '').toLowerCase())
  );

  // If the client mentions an addition verb ("add", "also", "include", "extra") or new features not in original
  const hasAdditionIntent = /\b(also|add|include|extra|another|new feature|chat|blog|cms|login|payment)\b/i.test(reqText);
  const isExtraWork = addedItems.length > 0 || (alreadyIncludedItems.length === 0 && hasAdditionIntent);

  const count = Math.max(1, addedItems.length);
  const minHours = count * 4;
  const maxHours = count * 10;
  const rate = Number(hourlyRate) || 0;
  const symMap = { USD: '$', EUR: '€', GBP: '£', INR: '₹', TRY: '₺' };
  const sym = symMap[currency] || '$';

  const costText =
    rate > 0
      ? `${sym}${(minHours * rate).toLocaleString()}–${sym}${(maxHours * rate).toLocaleString()} ${currency}`
      : `${minHours}–${maxHours} hours`;

  const detectedLabels = addedItems.length
    ? addedItems.map((i) => i.deliverable.replace(/^(?:Feature|Deliverable|Stack \/ Platform):\s*/i, ''))
    : alreadyIncludedItems.length
      ? alreadyIncludedItems.map((i) => i.deliverable.replace(/^(?:Feature|Deliverable|Stack \/ Platform):\s*/i, ''))
      : ['requested additions'];

  const quickReply = isExtraWork
    ? "This wasn't in our agreed plan. I can add it for an extra cost and time."
    : 'Good news — this is already included in our agreed plan.';

  const letter = isExtraWork
    ? [
        'Subject: Change Order Estimate — Additional Scope Request',
        '',
        'Hi there,',
        '',
        "This wasn't in our agreed plan. I can add it for an extra cost and time.",
        '',
        `Specifically, ${detectedLabels.join(', ')} is outside our v1 baseline:`,
        `• Estimated effort: ${minHours}–${maxHours} hours`,
        ...(rate > 0 ? [`• Estimated investment: ${costText} (at ${sym}${rate}/hr)`] : []),
        '',
        'Let me know if you would like me to proceed with this as a Change Order or save it for Phase 2 after launch.',
        '',
        'Best regards,',
      ].join('\n')
    : [
        'Hi there,',
        '',
        `Good news — ${detectedLabels.join(', ')} is already included in our agreed plan, so no extra charge is needed.`,
        '',
        'Best regards,',
      ].join('\n');

  return {
    verdict: isExtraWork ? 'Extra work, charge for it' : 'Already included',
    isOutOfScope: isExtraWork,
    addedItems: detectedLabels,
    minHours,
    maxHours,
    costText,
    quickReply,
    letter,
  };
}

export function generateRevisionPolicy({
  rounds = 2,
  extraFee = 150,
  currency = 'USD',
  feedbackDays = 3,
  scope = 'Light changes',
  tone = 'Formal',
}) {
  const symMap = { USD: '$', EUR: '€', GBP: '£', INR: '₹', TRY: '₺' };
  const sym = symMap[currency] || '$';
  if (tone === 'Friendly') {
    return `We include ${rounds} rounds of consolidated feedback (${scope.toLowerCase()}) so we can fine-tune everything together smoothly. To keep our launch date on track, please share consolidated notes within ${feedbackDays} business days per round. Any extra rounds beyond ${rounds} are totally fine and billed at ${sym}${extraFee} ${currency} per round.`;
  }
  return `Revision Policy: This agreement includes ${rounds} consolidated rounds of revisions limited to ${scope.toLowerCase()}. Client shall deliver consolidated written feedback within ${feedbackDays} business days of each milestone delivery. Additional revision rounds or out-of-scope structural changes will be billed as a Change Order at ${sym}${extraFee} ${currency} per round.`;
}

export function generateLatePaymentReminders({
  clientName = 'Client',
  invoiceNumber = 'INV-104',
  amountDue = '$1,500',
  dueDate = 'last week',
}) {
  return [
    {
      stage: 'Day 7 — Gentle Nudge',
      subject: `Quick check-in: Invoice ${invoiceNumber} (${amountDue})`,
      body: `Hi ${clientName},\n\nHope you're having a great week! Just a quick, friendly nudge regarding Invoice ${invoiceNumber} for ${amountDue}, which was due on ${dueDate}. Let me know if you need the invoice resent or have any questions.\n\nThanks so much,\n`,
    },
    {
      stage: 'Day 14 — Formal Reminder',
      subject: `Payment Reminder: Invoice ${invoiceNumber} — ${amountDue} Overdue`,
      body: `Hi ${clientName},\n\nThis is a formal reminder that Invoice ${invoiceNumber} for ${amountDue} (originally due ${dueDate}) remains unpaid. Please process payment at your earliest convenience or reply with an expected settlement date.\n\nBest regards,\n`,
    },
    {
      stage: 'Day 21 — Final Notice',
      subject: `Final Notice: Overdue Invoice ${invoiceNumber} (${amountDue})`,
      body: `Hi ${clientName},\n\nInvoice ${invoiceNumber} for ${amountDue} is now 21 days past due (due date: ${dueDate}). Please settle the balance within 5 business days to avoid a pause on ongoing deliverables and support.\n\nRegards,\n`,
    },
    {
      stage: 'Day 30 — Legal Escalation Draft',
      subject: `Urgent Action Required: Invoice ${invoiceNumber} (${amountDue}) — 30 Days Past Due`,
      body: `Dear ${clientName},\n\nDespite prior notices, Invoice ${invoiceNumber} for ${amountDue} (due ${dueDate}) remains unpaid at 30 days overdue. Unless full payment is received within 48 hours, all work licenses remain suspended and this account will be referred for formal collections.\n\nSincerely,\n`,
    },
  ];
}

