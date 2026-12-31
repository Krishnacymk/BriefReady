export const SAMPLE_REQUESTS = [
  {
    id: 'vague-website',
    label: 'Vague Website',
    tag: 'High Risk',
    teaches: 'Teaches how vague adjectives ("modern", "quickly") and missing budget/scope trigger a Do Not Start verdict.',
    text: 'Build a modern website quickly.',
  },
  {
    id: 'ecommerce-brand',
    label: 'E-Commerce Brand',
    tag: 'Moderate Risk',
    teaches: 'Teaches negation handling ("No login"), Red-Flag scope creep detection, and mixed Confirmed vs. Unclear quotes.',
    text: 'Hey! We need a clean, responsive 5-page e-commerce storefront with Stripe checkout and product filtering for our skincare brand. No login or user accounts needed right now, and we will provide all product photos and copy. Budget is flexible—maybe around $3,500—and we are hoping to launch by June 15. Also like Apple’s site, maybe just a small tweak here and there during review.',
  },
  {
    id: 'app-redesign',
    label: 'App Redesign',
    tag: 'Ready to Quote',
    teaches: 'Teaches what a 100% quote-ready brief looks like with explicit deliverables, assets, fixed budget, deadline, and sign-off.',
    text: 'Looking for a 4-screen SaaS dashboard redesign in React + Tailwind CSS with dark mode, CSV export, and a contact form. Without a CMS or backend API work—we already have REST endpoints. We will supply Figma brand guidelines and copy by Monday. Budget is $4,800 fixed, target launch is May 20, and sign-off is when all 4 screens pass responsive QA on desktop and mobile.',
  },
];
