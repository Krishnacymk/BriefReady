BriefReady

Turn vague client project requests into clear, editable, quote-verified briefs before work begins.

Built by Team Tenet for the hackathon (We Code Coders), BriefReady is a browser-based, zero-integration web application that helps freelancers and small teams stop guessing missing project details from raw email or chat messages.

Table of Contents
The Problem
The Solution
What Makes BriefReady Unique (Standout Features)
Core Principles
Key Features
Example Audit Walkthrough
How It Works (Workflow)
Technology Stack
Architecture & Quote Verification
Project Structure
Getting Started Locally
Usage Guide
Responsible Design, Privacy & Disclosures
Three-Round Hackathon Roadmap
Known Limitations & Future Scope
Team Tenet & Contributions
License
The Problem

Freelancers, small agencies, and builders frequently receive project requests through informal channels like email, WhatsApp, or Slack. A typical message looks like:

"Build a modern website quickly."

Four words leave out the most critical project decisions:

Page count & structure — One landing page or a multi-page site?
Core features & scope — Contact forms, CMS, authentication, payments, or backend?
Content ownership — Who provides copywriting, branding, and media assets?
Timeline & definition of done — What does "quickly" mean, and how will sign-off be measured?

Silently guessing these details leads to mismatched expectations, unpaid revision loops, scope creep, and delayed launches.

The Solution

BriefReady lets a user paste one raw project request and immediately receive a transparent, side-by-side audit and editable project brief. Instead of inventing missing details, BriefReady strictly separates every requirement into three honest states:

Status	Color Indicator	Meaning
Confirmed	Emerald (#10B981)	Explicitly stated in the client's message, paired with an exact verbatim quote.
Unclear	Amber (#F59E0B)	Vague or subjective wording (e.g., "modern", "simple", "ASAP", "quickly") flagged for clarification.
Missing	Crimson (#EF4444)	Essential project decision not mentioned at all, explicitly marked To be confirmed.
What Makes BriefReady Unique (Standout Features)

BriefReady includes six practical features built for real-world freelance protection:

1. Scope Risk & Readiness Meter (Go / Clarify First / Do Not Start)

Beyond counting items, BriefReady calculates a live Readiness Score (0–100%) paired with a clear visual traffic-light recommendation:

0–49% (Do Not Start — High Scope Risk): Too many critical decisions are missing. Send client questions before quoting.
50–79% (Clarify First — Moderate Risk): Core direction exists, but key gaps remain.
80–100% (Ready to Quote & Build): Requirements are sufficiently defined with verified quotes. This verdict is never shown while budget, scope or deadline is Missing or Unclear.
2. Reply Simulator ("Paste Client's Reply to Update Brief")

A real conversation doesn't stop after one email. Users can paste the client's follow-up reply directly into a "Paste Reply" drawer to re-run the audit incrementally. Each proposed change is shown as old → new for the user to accept or reject, and answers that contradict earlier ones are flagged. Accepted items cite the reply and update the Readiness Score.

3. Red-Flag Scope Creep Radar

Automatically detects risky, open-ended phrases commonly found in freelance disputes—such as "just a small tweak", "we'll figure it out later", "budget is flexible", "like Amazon/Apple", or "unlimited revisions"—and attaches a one-line "How to protect yourself" tip directly inside the audit card.

4. Interactive Vague-Term Dictionary (Click-to-Clarify)

Clicking any amber-highlighted vague term (e.g., "modern", "fast", "simple") opens a tiny contextual popover showing:

Why it's risky in a client contract.
Smart replacement phrasing (e.g., replacing "quickly" with "Target launch: DD/MM/YYYY with 2 review milestones").
One-click "Add to Client Questions" action.
5. Instant Sign-Off Summary & Out-of-Scope Guardrail

Inside the Editable Brief tab, unconfirmed items are listed under "Pending confirmation". An item appears under "Out of Scope (Not Included)" only when the user marks it or the client explicitly excludes it. This lets freelancers copy a clean, polite Client Confirmation Summary ready for email/WhatsApp sign-off before writing a single line of code.

6. Local Audit History (Saved Briefs)

Without needing any login or database, BriefReady saves recent analyzed requests to browser localStorage under a compact History drawer. Freelancers can quickly switch between multiple client inquiries, compare readiness scores, or reload an older brief in one click. Delete brief and Clear history remove saved client messages.

Core Principles
Audit Over Invention: Details must be clarified before work begins, not silently invented by a tool.
Traceability First: Every Confirmed and Unclear item taken from client text must cite an exact substring from the user's original pasted text.
Human-in-the-Loop Control: Freelancers can edit every status, note, brief field, checklist item, and client question before sending anything.
Zero-Integration Friction: Runs completely in the browser—no OAuth, CRM logins, or external API keys required.
Key Features
Side-by-Side Original Request Viewer: Keeps the exact original client wording pinned next to the audit. Matched phrases are highlighted inline (Emerald for Confirmed, Amber for Unclear).
Bidirectional Quote-to-Card Linking: Clicking a highlighted phrase in the original message scrolls to and highlights its matching audit card; hovering a card pulses its phrase in the source text.
Edit Source & Re-analyze: Tweak the raw pasted message directly inside the workspace and re-run the audit instantly.
Live Readiness Score (0–100%): Dynamically updates as you inspect, reclassify, add, or resolve requirements.
Vague-Term Flagging: Detects whole words only (so fast does not match inside breakfast), including subjective terms such as modern, simple, clean, minimal, quickly, asap, fast, soon, user-friendly, flexible, cheap, and responsive (when breakpoints are omitted).
Negation Handling: Phrases such as "no login" or "without a CMS" are recorded as exclusions, not as wanted features.
Protected Manual Edits: Re-analysis preserves your edits or asks before replacing them. Hand-added items are labelled Added manually.
Mandatory Missing-Decision Checker: Always checks six core categories—Pages/Scope, Core Features, Content Ownership, Target Deadline, Budget Range, and Definition of Done—flagging gaps as To be confirmed.
Inline-Editable Draft Brief & Deliverables Checklist:
Confirmed items populate the structured brief; unresolved fields display an italic To be confirmed badge.
Interactive checklist with progress bar, add/edit/delete items, and completion toggles.
One-click Copy Full Brief (Markdown) and Export .txt.
Prioritized Client Questions Generator:
Automatically drafts High and Medium priority questions mapped directly to Unclear and Missing items.
Toggle between WhatsApp (concise, numbered) and Formal Email (subject line, greeting, bullets, sign-off) live previews with one-click copy.
Verified JSON Preview: Inspect and copy the structured audit schema ({ clarityScore, rawText, confirmed, unclear, missing, brief, checklist, questions }).
Auto-Save Persistence: Saves edits locally in localStorage so refreshing the browser never loses progress.
Built-in Sample Requests: Includes one-click examples for quick testing and judging demos.
Example Audit Walkthrough

Input Pasted Request:

"Build a modern website quickly."

Requirement	Status	Source Citation	Action
Website Deliverable	Confirmed	"website"	Include in brief
Visual Style	Unclear	"modern"	Ask for reference sites
Target Timeline	Unclear	"quickly"	Request launch date & milestones
Pages & Scope	Missing	Not mentioned	Mark To be confirmed
Core Features	Missing	Not mentioned	Mark To be confirmed
Content Ownership	Missing	Not mentioned	Mark To be confirmed
Budget Range	Missing	Not mentioned	Mark To be confirmed
Definition of Done	Missing	Not mentioned	Mark To be confirmed

Auto-Generated Client Questions (Ready to Copy):

How many pages and specific features (e.g., contact form, CMS, payments) do you need?
What is your target launch date or milestone schedule?
Will you provide the text, images, and branding assets, or should we source/create them?
Do you have 2–3 reference websites that reflect what "modern" means to you?
What budget range do you have in mind?
How will we agree that the project is complete and ready for sign-off?
How It Works (Workflow)
1. Paste Request  →  2. Audit & Cite  →  3. Edit Brief  →  4. Copy & Send
Paste Request: Drop raw email, chat, or WhatsApp text (or select a sample request).
Audit & Cite: The client-side analyzer extracts explicit items, flags vague terms, checks missing decisions, computes the Scope Risk & Readiness verdict, and verifies exact source quotes.
Edit Brief: Review statuses, adjust notes, edit the draft brief, paste client follow-up replies, and update the deliverables checklist inline.
Copy & Send: Copy the structured Markdown brief (with pending and out-of-scope items) or the prioritized WhatsApp/Email client question message with one click.
Technology Stack
Frontend Framework: React (with Vite)
Styling: Tailwind CSS (dark-mode, high-contrast SaaS design system)
Icons & Motion: lucide-react & framer-motion
Parsing & Audit Engine: Deterministic client-side rule engine (src/utils/briefAnalyzer.js)
Persistence: Browser localStorage (stateless, no backend login required)
Design & Version Control: Figma, Git & GitHub
Architecture & Quote Verification
The Hardest Technical Challenge

Preventing hallucinated or fabricated quotes when summarizing messy client requests.

How BriefReady Solves It

Every Confirmed and Unclear item taken from client text passes through a strict substring verifier (verifyQuote(rawText, candidate)):

Performs a case-insensitive check against the raw input text.
Returns the exact original slice from rawText (preserving original casing) or null.
Any item without a verified quote cannot be displayed as a cited requirement.
Regex special characters are safely escaped before inline highlighting in OriginalTextViewer.jsx so symbols like $, ?, or parentheses never break rendering.
Output Schema
json
{
  "deliverable": "Website",
  "status": "Confirmed | Unclear | Missing",
  "source_quote": "exact substring from raw input",
  "action": "Include in brief | Ask for clarification | To Be Confirmed"
}
Project Structure
text
briefready/
├── public/
├── src/
│   ├── components/
│   │   ├── Header.jsx              # Sticky header, live Readiness Score, History & quick actions
│   │   ├── RequestInput.jsx        # Landing input view + one-click sample requests
│   │   ├── OriginalTextViewer.jsx  # Pinned source text with interactive inline highlights
│   │   ├── AuditCards.jsx          # Filterable Confirmed / Unclear / Missing + Red-Flag cards
│   │   ├── EditableBrief.jsx       # Inline-editable brief, Out-of-Scope guardrail & checklist
│   │   ├── ClientQuestions.jsx     # Prioritized questions + WhatsApp/Email preview
│   │   ├── JsonPreview.jsx         # Live structured JSON schema viewer
│   │   └── Toast.jsx               # Spring-animated copy/export notifications
│   ├── utils/
│   │   ├── briefAnalyzer.js        # Deterministic analyzer + verifyQuote() guardrail
│   │   ├── sampleRequests.js       # Built-in realistic freelance request samples
│   │   └── formatters.js           # Markdown, .txt, WhatsApp & Email formatters
│   ├── App.jsx                     # Workspace state, tab routing, localStorage sync
│   ├── index.css                   # Tailwind directives & custom scrollbar/theme styles
│   └── main.jsx                    # Entry point
├── index.html
├── package.json
├── tailwind.config.js
└── README.md
Getting Started Locally
Prerequisites
Node.js (v18+ recommended)
npm (included with Node.js)
Installation
bash
# 1. Clone the repository
git clone https://github.com/Krishnacymk/briefready.git
cd briefready

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev

Open the local URL printed in your terminal (typically http://localhost:5173).

Build for Production
bash
npm run build
npm run preview
Usage Guide
Paste a client request on the landing screen (or click one of the three sample chips: Vague Website, E-Commerce Brand, App Redesign).
Click Analyze Request (or press Ctrl + Enter / Cmd + Enter).
Explore the Split-Pane Workspace:
Check the Readiness Score & Readiness Verdict in the header (Do Not Start / Clarify First / Ready to Quote).
Click any highlighted word in the Original Request pane to jump to its matching audit card or view its vague-term clarification tip.
Use the Audit tab to filter by Confirmed, Unclear, or Missing, review Red-Flag scope creep tips, change statuses, or add custom items.
Use Paste Client Reply to feed in follow-up answers and watch items move to Confirmed in real time.
Switch to Draft Brief to edit fields inline, review Pending confirmation and Out of Scope items, manage the deliverables checklist, and copy/export the brief.
Switch to Client Questions to pick which questions to ask, toggle between WhatsApp and Formal Email formats, and copy the ready-to-send message.
Switch to JSON to inspect or copy the structured output.
Responsible Design, Privacy & Disclosures
Privacy by Default: All pasted client messages are processed locally inside the user's browser session. No client emails or project requests are transmitted to or permanently stored on an external server.
Human Oversight: BriefReady assists with triage and gap detection; users always review, edit, and approve every line before sending it to a client.
Transparency: Every item detected in client text includes an exact citation from the message or reply so the user can verify why it was labeled.
Tool & AI Disclosure: Open-source libraries (React, Vite, Tailwind CSS, lucide-react, framer-motion) are used in accordance with their respective licenses. All AI assistance used during ideation, planning, and documentation is transparently disclosed per hackathon submission integrity guidelines.
Three-Round Hackathon Roadmap
Round 1 — The Plan: Problem validation, target personas (freelancers, small teams, clients), UX wireframes, strict citation JSON schema, and responsible-design plan.
Round 2 — The Build: Working MVP deployed online with public GitHub repository, end-to-end paste-to-brief pipeline, bidirectional quote highlighting, inline brief/checklist editing, and one-click copy exports.
Round 3 — The Finish: Edge-case and usability testing, accessibility checks, error handling polish, complete documentation, and post-hackathon roadmap.
Known Limitations & Future Scope
Current Limitations
Uses deterministic client-side parsing rules tuned for English project requests.
Does not connect directly to external email, Slack, or CRM platforms (by design for focused hackathon scope).
Future Scope
Branded PDF & Proposal Export: One-click downloadable PDF briefs and client sign-off summaries.
Multi-Language Support: Audit client chats in regional languages with localized follow-up question templates.
Domain-Specific Templates: Custom audit rule packs for web design, mobile apps, branding, and marketing retainers.
Extra-Work Check: Paste a new client request and see whether it looks in scope or extra, for the user to confirm.
Ready Reply: Copy a polite message for requests outside the agreed plan.
Optional LLM Assist: Hybrid deterministic + LLM mode with the same verifyQuote() guardrail for complex multi-page RFPs.
Team Tenet & Contributions
Member	Role	Key Contributions
Gowthami Vayyala	Team Leader	Product strategy, extraction JSON schema design, analyzer architecture, rule design, and exact-string quote verification logic.
K Hemasree Krishna	Team Member	UI/UX design, responsive React + Tailwind frontend interface, bidirectional quote-highlight view, inline editing workflow, and usability testing.
License

This project is submitted for the hackathon under the MIT License. See the repository license details for reuse and attribution.
