// All site content lives here. Edit these values; the pages read from them.

export type Company = { label: string; slug?: string; note?: string; current?: boolean; projects?: { label: string; slug: string }[] };

export const site = {
  name: "Romeet Chatterjee",
  // Intro line: shown before the list of places you've worked.
  role: "a product designer who makes dense B2B tools feel calm and obvious.",
  // Companies in the sidebar, most recent first. slug opens a case study;
  // projects makes an expandable group with a dotted tree, like a folder.
  companies: [
    { label: "Blade", current: true, note: "Designing order-to-cash tools for finance teams, starting with daily sales.", projects: [{ label: "Daily sales", slug: "daily-sales" }] },
    { label: "12 Grids", note: "Designed Edge CRM, a B2B SaaS product for sales teams.", projects: [{ label: "Edge CRM", slug: "edge-crm" }] },
    // TODO: add a line about your work at Might Innovations.
    { label: "Might Innovations", note: "Product design work before 12 Grids." },
  ] as Company[],
  freelance: "pharma and manufacturing teams",
  handle: { label: "@madman_romeet", href: "https://x.com/madman_romeet" },
  // TODO: set your real availability line.
  availability: "I'm open to product design roles.",
  resumeUrl: "/resume.pdf",
  links: [
    { label: "X", href: "https://x.com/madman_romeet" },
    // TODO: replace with your LinkedIn URL and email.
    { label: "LinkedIn", href: "https://www.linkedin.com/" },
    { label: "email", href: "mailto:hello@example.com" },
  ],
};

export type Figure = { src: string; alt: string; caption?: string; title?: string; text?: string };

// The four problem buckets; decisions and findings are tagged with these.
export const BUCKETS = {
  scattered: { label: "Scattered sources", color: "#E5484D" },
  status: { label: "No clear status", color: "#F5A524" },
  trust: { label: "Hard to trust", color: "#3E63DD" },
  lookup: { label: "Slow lookups", color: "#30A46C" },
} as const;
export type Bucket = keyof typeof BUCKETS;

export type Note = { title: string; text: string; tag?: Bucket };
export type Decision = { title: string; text: string; tag: Bucket; src: string; alt: string };

export type Section = {
  id: string;
  label: string; // small grey section name, also used in the contents list
  lead?: string; // 22px headline sentence
  text?: string[]; // 16px grey paragraphs
  figures?: Figure[];
  notes?: Note[];
  noteStyle?: "cards" | "plain"; // cards: boxed grid (themes); plain: title + text, stacked
  decisions?: Decision[]; // text left, picture right, tagged with a bucket
  metrics?: { value: string; label: string }[]; // result columns
  after?: string[]; // paragraphs after the figures/notes
};

export type Project = {
  slug: string;
  company: string;
  title: string;
  year: string;
  // Media for the home tile: put a file in /public and set one; leave both empty for a placeholder.
  video?: string;
  poster?: string;
  image?: string;
  lead: string;
  summary: string; // one line for the work card
  facts: { label: string; value: string[] }[];
  sections: Section[];
};

export const projects: Project[] = [
  {
    slug: "daily-sales",
    company: "Blade",
    title: "Daily sales for order-to-cash",
    year: "2026",
    image: "/work/daily-sales/cover.jpg",
    video: "/work/daily-sales/daily-sales.mp4",
    poster: "/work/daily-sales/poster.jpg",
    summary: "Four payment processors, one sales journal per day.",
    lead: "Designed the daily sales list and journal detail for Blade, turning four payment processors' reports into one sales journal per day. Finding a single figure like Stripe's sales tax got 5× faster.",
    // TODO: confirm these four with your real details.
    facts: [
      { label: "Role", value: ["Product Designer"] },
      { label: "Timeline", value: ["2026"] },
      { label: "Team", value: ["Product manager", "Engineering"] },
      { label: "Tools", value: ["Figma", "Claude"] },
    ],
    sections: [
      {
        id: "overview",
        label: "Overview",
        lead: "Blade closes the books on every day of sales, so finance teams don't rebuild it by hand",
        text: [
          "Online stores get paid through Shopify Payments, PayPal, Amazon and Stripe, each on its own schedule. Someone has to check every report and write a journal for each day.",
          "I designed the two screens at the centre of that work: the Daily sales list and the journal for a single day.",
        ],
        figures: [{ src: "/work/daily-sales/list.jpg", alt: "Daily sales list grouping each day's orders by payment processor" }],
      },
      {
        id: "brief",
        label: "The brief",
        lead: "How might accountants close a day of sales without a spreadsheet?",
        text: [
          "My product manager brought me the problem: every morning started with four downloaded reports, one workbook and a journal typed by hand.",
          "Before drawing anything, I broke the brief into the problems underneath it.",
        ],
      },
      {
        id: "buckets",
        label: "Problem buckets",
        lead: "One messy brief became four problems I could design for",
        noteStyle: "cards",
        notes: [
          { tag: "scattered", title: "Scattered sources", text: "Four processors, four report formats, four payout schedules for the same day" },
          { tag: "status", title: "No clear status", text: "Nothing showed which days were done, waiting or posted" },
          { tag: "trust", title: "Hard to trust", text: "Checking a journal balanced meant adding numbers up again" },
          { tag: "lookup", title: "Slow lookups", text: "A simple question meant finding the right file first" },
        ],
        after: ["Every decision that follows is tagged with the bucket it answers."],
      },
      {
        id: "research",
        label: "Research",
        lead: "Where does the morning actually go?",
        text: ["I interviewed accountants who run the close, sat with them through a morning, and went through the workbooks they kept."],
        noteStyle: "plain",
        notes: [
          { tag: "scattered", title: "Every report opened in a different order", text: "Each person had their own routine and their own tab names." },
          { tag: "status", title: "Status lived in people's heads", text: "Or in cell colours only the person who made them understood." },
          { tag: "trust", title: "Totals were checked twice", text: "Everyone re-added the columns before posting, even with a total in the sheet." },
          { tag: "lookup", title: "Finding the file took longer than reading it", text: "That became the task I later tested the design against." },
        ],
      },
      {
        id: "iterations",
        label: "Iterations",
        lead: "Which layout makes a week readable at a glance?",
        text: ["I explored the first round with Claude to see several layouts at once, then took the strongest through two more rounds with the team."],
        figures: [
          {
            src: "/work/daily-sales/wf-1.jpg",
            alt: "Wireframe 1: a card for each processor above a single journal list",
            title: "Iteration 1 · A card per processor",
            text: "Easy to read one processor, but only one day at a time.",
          },
          {
            src: "/work/daily-sales/wf-2.jpg",
            alt: "Wireframe 2: a flat table of days and processors with a journal drawer on the right",
            title: "Iteration 2 · One table and a drawer",
            text: "Days became comparable, but a flat table hid where each day ended, and the drawer was too narrow for debits and credits.",
          },
          {
            src: "/work/daily-sales/wf-3.jpg",
            alt: "Wireframe 3: days grouped into blocks with a status chip and a tie-out column",
            title: "Iteration 3 · Days as blocks",
            text: "One block per day, one row per processor, a status chip and a tie-out column. This is what shipped.",
          },
        ],
      },
      {
        id: "decisions",
        label: "Design decisions",
        lead: "What makes a day safe to post?",
        decisions: [
          { tag: "status", title: "One status per day", src: "/work/daily-sales/d-status.jpg", alt: "Day column with Not built and Journal draft chips under the dates, and status filters above",
            text: "Every day carries one chip under its date: Not built, Journal draft or Posted. The same three states filter the list, so the work left is one click away." },
          { tag: "trust", title: "Missing data says why", src: "/work/daily-sales/d-missing.jpg", alt: "Dec 8 rows where Amazon shows dashes and Waiting on report",
            text: "A processor that hasn't reported shows a dash and the reason, never a zero, so a missing report can't pass for a quiet day." },
          { tag: "trust", title: "Every row ties out", src: "/work/daily-sales/d-tieout.jpg", alt: "Net sales with a green Ties out tick on every processor row and the total",
            text: "Each processor checks itself against its report and shows a quiet tick when it matches. The day's total ties out only when every row does." },
          { tag: "scattered", title: "Lines grouped by where the money is", src: "/work/daily-sales/d-group.jpg", alt: "Journal group for Shopify Payments with orders, lines and payout status in its header",
            text: "The journal groups lines by processor, and each group opens with its orders, lines and payout status, like paid out in SP-784." },
          { tag: "lookup", title: "Filter to one processor", src: "/work/daily-sales/d-filter.jpg", alt: "Journal filtered to Stripe with line 14, Sales tax payable, highlighted",
            text: "One tap narrows the journal to a single processor. Stripe's sales tax is line 14, with no spreadsheet to open." },
          { tag: "lookup", title: "Any day, beside the list", src: "/work/daily-sales/d-split.jpg", alt: "Daily sales list and a day's journal open side by side in split view",
            text: "Right-click a day to open it in split view. Both sides keep their own scroll, so checking a figure never loses your place." },
        ],
      },
      {
        id: "impact",
        label: "Impact",
        lead: "Finding one figure now takes two clicks, not a spreadsheet hunt",
        text: ["We tested the slow-lookup bucket with one task: find the sales tax payable that came through Stripe for a given day."],
        // TODO: swap the last two for real numbers when you have them.
        metrics: [
          { value: "5× faster", label: "to find Stripe's sales tax payable" },
          { value: "4 reports, 1 view", label: "every processor on one row per day" },
          { value: "15 journal lines", label: "built for Dec 7 from 344 orders" },
        ],
      },
      {
        id: "reflections",
        label: "Reflections",
        lead: "What this project taught me",
        noteStyle: "plain",
        notes: [
          { title: "Buckets keep critique honest", text: "Judging every layout against the same four problems made it easy to say why one was dropped." },
          { title: "Show the reason, not just the number", text: "A dash with \"Waiting on report\" earned more trust than any total." },
          { title: "Measure the next bucket", text: "Next I'd time how fast people spot days still waiting, to see where the list can get quicker." },
        ],
      },
    ],
  },
  {
    slug: "edge-crm",
    company: "12 Grids",
    title: "Edge CRM for sales teams",
    year: "2026",
    summary: "Leads, follow-ups and deals without the clutter.",
    lead: "Designing Edge CRM, a B2B SaaS product that helps sales teams track leads, follow-ups and deals without drowning in fields and tabs.",
    facts: [
      { label: "Role", value: ["UI/UX Designer"] },
      { label: "Timeline", value: ["2026"] },
      { label: "Team", value: ["Add your team"] },
      { label: "Tools", value: ["Figma"] },
    ],
    sections: [
      { id: "overview", label: "Overview", lead: "Add a one-line summary", text: ["Write a few lines on the product, who uses it day to day and what was broken before you started."] },
      { id: "work", label: "What I did", lead: "Add your key decision", text: ["Describe the flows you owned, the key decisions and how you worked with PMs and engineers."] },
      { id: "impact", label: "Impact", lead: "Add the outcome", text: ["Add the results: shipped features, adoption, time saved or feedback from sales teams."] },
    ],
  },
];
