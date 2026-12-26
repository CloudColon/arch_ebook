// Everything a visitor reads about the book and the business lives here. The book is published under the
// KnowledgeBag name only: no author is named anywhere on the site, in the PDFs or in emails.
// Values marked PLACEHOLDER must be replaced with the owner's real details before launch.

export const book = {
  id: "thresholds-ebook",
  title: "AI Blueprint",
  pageSubtitle: "Architects, Interior Designers, Civil Engineers, 3D Visualisers", // under the title in the site hero
  subtitle: "100 ready-to-use ChatGPT prompts for design, planning and project delivery",
  pitch:
    "100 ready-to-use ChatGPT prompts that help architects, interior designers, civil engineers, 3D visualisers and students plan, design, document and deliver projects faster.",
  gstPercent: 5, // every price includes GST
  mrpPaise: 120000, // ₹1,200: the regular price, struck through beside the offer price while the offer runs
  offerPricePaise: 59900, // ₹599: the launch price for the first offerSeats paid orders
  offerSeats: 100,
  offer: "Limited time offer",
  downloadHours: 48, // how long the emailed PDF links work after payment
  pages: 141, // the PDF buyers download (R2 key ai-blueprint.pdf)
  readingTime: "About 5 hours", // PLACEHOLDER
  chaptersCount: 10,
  language: "English",
  format: "Read in your browser on phone, tablet or laptop",
  edition: "First digital edition, 2026", // PLACEHOLDER
  isbn: "Assigned at launch", // PLACEHOLDER
  publisher: "KnowledgeBag",
} as const;

export type Book = typeof book;

// The launch offer: ₹599 until offerSeats orders have been paid at that price, then ₹1,200. The server counts the
// paid orders (src/server/offer.ts) and prices every new order; pages read the count from /api/offer.
export type Offer = {
  active: boolean;
  pricePaise: number; // what a new order is charged now
  seats: number;
  left: number | null; // null until the count has loaded in the browser
};

export function offerFor(sold: number | null): Offer {
  const left = sold === null ? null : Math.max(0, book.offerSeats - sold);
  const active = left === null || left > 0;
  return { active, pricePaise: active ? book.offerPricePaise : book.mrpPaise, seats: book.offerSeats, left };
}

// The price includes GST, so the tax is worked back out of it: ₹599 = ₹570.48 + 5% GST (₹28.52).
export function gstIn(paise: number) {
  return paise - Math.round((paise * 100) / (100 + book.gstPercent));
}

// The free gift that comes with every copy (R2 key photo-editing-prompts.pdf, served by /api/download?f=bonus).
export const bonus = {
  title: "Exclusive Photo Editing Prompts Collection",
  short: "Photo editing prompts",
  pages: 11,
} as const;

// What every prompt in the book comes with, and who the book is for. Shown beside the contents.
export const promptIncludes = [
  "Purpose & ideal point of use",
  "Required inputs",
  "Copy-ready ChatGPT prompt",
  "Expected output",
  "Illustrative output preview",
  "Practical tips & refinement prompts",
] as const;

export const designedFor = [
  "Architects",
  "Interior Designers",
  "Civil Engineers",
  "3D Visualisers",
  "Students",
  "Design Consultants",
] as const;

// The band at the top of the footer.
export const footerBand = {
  headline: "100 Prompts. 10 Chapters. One Complete AI Workflow.",
  tagline: "Think better. Design smarter. Work faster.",
  stats: [
    { figure: "100", label: "Prompts", line: "Ready to use" },
    { figure: "10", label: "Chapters", line: "Complete workflow" },
    { figure: "100%", label: "Practical", line: "Copy-ready approach" },
  ],
} as const;

// The three figures under the hero title. On a phone only the figure and the one-word short label show.
export const heroStats = [
  { figure: "100", short: "Prompts", label: "Ready-to-use prompts", line: "Practical, copy-and-paste ChatGPT prompts." },
  { figure: "10", short: "Chapters", label: "Professional chapters", line: "Covering architecture and interior design." },
  { figure: "One", short: "Workflow", label: "Complete workflow", line: "From initial concept to final presentation." },
] as const;

export const toc = [
  { n: 1, title: "Project Brief & Architectural Planning", prompts: "001–010" },
  { n: 2, title: "Site Analysis & Zoning", prompts: "011–020" },
  { n: 3, title: "Floor Plan Development", prompts: "021–030" },
  { n: 4, title: "Interior Design & Space Planning", prompts: "031–040" },
  { n: 5, title: "Architectural Visualisation & Plan Rendering", prompts: "041–050" },
  { n: 6, title: "Elevations, Sections & Façade Design", prompts: "051–060" },
  { n: 7, title: "Materials & Color Palettes", prompts: "061–070" },
  { n: 8, title: "Photorealistic Rendering & Image Enhancement", prompts: "071–080" },
  { n: 9, title: "Technical Documentation & Detailing", prompts: "081–090" },
  { n: 10, title: "Presentation, Client Communication & Professional Practice", prompts: "091–100" },
] as const;

export const testimonials = [
  {
    quote: "I have read many ebooks, but this is the first one I have kept handy on my computer. I use it daily in all my projects.",
    name: "Rohan Kelkar", // PLACEHOLDER
    role: "Partner, Kelkar Iyer Architects",
  },
  {
    quote: "Clear enough for a first-time AI user. I love the ready-to-use prompts.",
    name: "Sana Qureshi", // PLACEHOLDER
    role: "Founder, Atelier Qureshi",
  },
  {
    quote: "Nothing extra, and every prompt carries load. It reads like a senior architect's checklist.",
    name: "Prof. Dev Malhotra", // PLACEHOLDER
    role: "Professor of Architecture",
  },
] as const;

// Who the book helps, and how. Shown in the "Who it's for" section.
export const audience = {
  helps: [
    { who: "Students", how: "Turn a studio brief into a clear programme, area schedule and concept, and learn how professionals structure each stage of a project." },
    { who: "Architects", how: "Draft briefs, site analyses, façade options, specifications and client presentations in minutes, and spend the saved hours on design." },
    { who: "Interior designers", how: "Build concepts, moodboards, material palettes and room-wise layouts from a client's needs, style and budget." },
    { who: "Civil engineers", how: "Prepare construction details, specifications, schedules and approval checklists faster, with prompts written for site realities." },
    { who: "3D visualisers", how: "Write render prompts for exteriors and interiors with the right lighting, mood, materials and seasons, and improve images for clients." },
    { who: "Consultants, firms and freelancers", how: "Standardise how your team briefs, documents and communicates, so every project starts from a proven workflow." },
  ],
};

// Business and legal details shown in the footer, contact page and policies. The site names only the KnowledgeBag brand:
// no company name, no address and no phone number.
export const business = {
  brand: "KnowledgeBag",
  domain: "knowledgebag.in",
  url: "https://knowledgebag.in",
  email: "help@knowledgebag.in", // GoDaddy Professional Email; also the sender of the download emails
  hours: "Monday to Saturday, 10 am to 6 pm IST",
  gstin: "", // PLACEHOLDER: add GSTIN if registered, leave empty to hide
  jurisdiction: "Indore, Madhya Pradesh",
  grievanceOfficer: "" as string, // PLACEHOLDER: name and designation, shown in the terms when set
  website: "www.knowledgebag.in",
  copyright: "© 2026-27 KnowledgeBag. All rights reserved, subject to the respective rights of third-party owners.",
  policiesUpdated: "24 November 2026",
  termsUpdated: "27 November 2026",
} as const;

export function formatINR(paise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: paise % 100 === 0 ? 0 : 2,
  }).format(paise / 100);
}
