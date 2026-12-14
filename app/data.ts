// All site content lives here. Edit these values; the pages read from them.

export type Company = { label: string; slug?: string; projects?: { label: string; slug: string }[] };

export const site = {
  name: "Romeet Chatterjee",
  // Intro line: shown before the list of places you've worked.
  role: "a product designer who makes dense B2B tools feel calm and obvious.",
  // Companies in the sidebar, most recent first. slug opens a case study;
  // projects makes an expandable group with a dotted tree, like a folder.
  companies: [
    { label: "Blade", projects: [{ label: "Daily sales", slug: "daily-sales" }] },
    { label: "12 Grids", projects: [{ label: "Edge CRM", slug: "edge-crm" }] },
    { label: "Might Innovations" },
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

export type Section = {
  id: string;
  label: string; // small grey section name, also used in the contents list
  lead?: string; // 22px headline sentence
  text?: string[]; // 16px grey paragraphs
  figures?: Figure[];
  notes?: { title: string; text: string }[]; // short titled cards, shown in a row
  metrics?: { value: string; label: string }[]; // large result figures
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
        lead: "Blade closes the books on every day of sales, so finance teams don't have to rebuild it by hand",
        text: [
          "An online store gets paid through Shopify Payments, PayPal, Amazon and Stripe, and each one reports, settles and pays out on its own schedule. Before revenue can be booked, someone has to collect every report, check the numbers agree and write a journal entry for the day.",
          "I designed the two screens at the centre of that work: the Daily sales list, where an accountant sees every day at a glance, and the sales journal, where they check a single day before posting it to NetSuite.",
        ],
        figures: [{ src: "/work/daily-sales/list.jpg", alt: "Daily sales list grouping each day's orders by payment processor" }],
      },
      {
        id: "brief",
        label: "The brief",
        lead: "My product manager came to me with one line: the morning close lives in spreadsheets, and it shouldn't",
        text: [
          "Accountants were starting every day by downloading four processor reports, pasting them into a workbook and building the sales journal by hand. Every day had its own sheet, every processor its own tab.",
          "The ask was to bring that work into Blade. Before drawing anything, I broke the brief into the problems underneath it.",
        ],
      },
      {
        id: "buckets",
        label: "Problem buckets",
        lead: "One messy brief became four problems I could design for",
        notes: [
          { title: "Scattered sources", text: "Four processors, four report formats and four payout schedules for the same day of sales" },
          { title: "No clear status", text: "Nothing showed which days were finished, which were waiting on a report and which were already posted" },
          { title: "Hard to trust", text: "Checking that a journal balanced meant re-adding numbers across tabs" },
          { title: "Slow lookups", text: "A simple question, like how much sales tax came through Stripe yesterday, meant finding the right file first" },
        ],
      },
      {
        id: "research",
        label: "Research",
        lead: "Interviews and the spreadsheets themselves told the same story",
        text: [
          "I interviewed accountants and finance leads who run the close, sat with them while they worked through a morning, and went through the workbooks they kept. Every finding landed in one of the four buckets.",
        ],
        notes: [
          { title: "Scattered sources", text: "Each person had their own order for opening the reports, and their own way of naming the tabs" },
          { title: "No clear status", text: "Status lived in people's heads, or in cell colours that only the person who made them understood" },
          { title: "Hard to trust", text: "Before posting, everyone added the columns up again by hand, even when the sheet already had a total" },
          { title: "Slow lookups", text: "Most of the time on a quick question went to finding the right file and tab, not to reading the number" },
        ],
        after: ["That last finding became the task I would later test the design against."],
      },
      {
        id: "iterations",
        label: "Iterations",
        lead: "Three rounds of wireframes, each one answering what the last one missed",
        text: ["I explored the first round quickly with Claude to get several layouts on screen at once, then moved the strongest one through two more rounds with the team."],
        figures: [
          {
            src: "/work/daily-sales/wf-1.jpg",
            alt: "Wireframe 1: a card for each processor above a single journal list",
            title: "Iteration 1 · A card per processor",
            text: "A summary card for each processor sat above the day's journal. It made each processor easy to read, but you could only see one day at a time, and comparing yesterday with today meant switching back and forth.",
          },
          {
            src: "/work/daily-sales/wf-2.jpg",
            alt: "Wireframe 2: a flat table of days and processors with a journal drawer on the right",
            title: "Iteration 2 · One table and a drawer",
            text: "Every day and processor became a row in one table, with the journal opening in a drawer. Days were finally comparable, but a long flat table hid where one day ended, and the drawer was too narrow for debits and credits.",
          },
          {
            src: "/work/daily-sales/wf-3.jpg",
            alt: "Wireframe 3: days grouped into blocks with a status chip and a tie-out column",
            title: "Iteration 3 · Days as blocks",
            text: "Each day became a block with a row per processor and a total, a status chip under the date and a tie-out column on the right. The journal moved to its own page. This is the structure that shipped.",
          },
        ],
      },
      {
        id: "list",
        label: "Final · Daily sales list",
        lead: "Every day is one block, every processor one row, and the last column answers the question",
        text: [
          "Inside each day, a row per processor shows the clearing account it settles to, where the money is right now, orders and net sales. A total row closes each block.",
          "The Tie-out column carries the state of the work: a quiet check when a processor's report matches, an orange \"Waiting on report\" when it hasn't arrived. A status chip under the date (Not built, Journal draft, Posted) says where the day is in the close, and the same three states work as filters across the top.",
        ],
        figures: [
          { src: "/work/daily-sales/list-statuses.jpg", alt: "Two days in the list: Dec 8 not built and waiting on Amazon, Dec 7 a journal draft where every processor ties out", caption: "A day that is still waiting, next to one that is ready to post" },
        ],
        notes: [
          { title: "Scannable", text: "Status lives in one column and one chip, so a whole week reads in a glance" },
          { title: "Honest", text: "Missing data shows as a dash and a reason, never a zero" },
          { title: "Exact", text: "Amounts use tabular figures so columns line up to the cent" },
        ],
      },
      {
        id: "detail",
        label: "Final · Journal detail",
        lead: "Opening a day shows the exact journal Blade will post, line by line",
        text: [
          "Lines are grouped by processor, each group headed with its order count, line count and where the payout stands, like \"held in PayPal balance, not yet withdrawn\" or \"settles Dec 16 · sales tax collected and remitted by Amazon\".",
          "Each line shows the account, a plain-language memo, a link back to the orders it came from, and debit and credit. Group totals and a journal total show the entry balances before anyone presses Post to NetSuite.",
        ],
        figures: [
          { src: "/work/daily-sales/detail.jpg", alt: "Dec 7 sales journal grouped by processor with debit and credit columns" },
          { src: "/work/daily-sales/detail-group.jpg", alt: "Close-up of the Shopify Payments group header and its first lines", caption: "Each group explains where the money is before showing the lines" },
        ],
      },
      {
        id: "split",
        label: "Final · Split view",
        lead: "Checking a journal against the list shouldn't mean losing your place",
        text: [
          "Right-clicking any day offers Open, Open in new tab or Open in split view, so the list and the journal sit side by side and each keeps its own scroll.",
        ],
        figures: [{ src: "/work/daily-sales/split.jpg", alt: "Daily sales list and the Dec 6 journal open side by side in split view" }],
      },
      {
        id: "testing",
        label: "Testing",
        lead: "Finding Stripe's sales tax went from hunting for a spreadsheet to two clicks",
        text: [
          "We tested the design against the slow-lookup bucket with one task: tell us how much sales tax payable came through Stripe for a given day.",
          "Before, people first had to find the right workbook, then the right day's sheet, then the Stripe tab. In Blade, they opened the day, tapped the Stripe filter and read line 2200 · Sales tax payable.",
        ],
        metrics: [{ value: "5×", label: "faster to find Stripe's sales tax payable" }],
        figures: [
          { src: "/work/daily-sales/stripe-tax.jpg", alt: "Dec 7 journal filtered to Stripe with the Sales tax payable line highlighted", caption: "The answer: open the day, filter to Stripe, read line 14" },
        ],
      },
      {
        id: "reflections",
        label: "Reflections",
        lead: "Splitting the brief into buckets kept every decision honest",
        text: [
          "Each iteration was judged against the same four problems, which made it easy to say why a layout was dropped rather than just that it felt wrong.",
          "Next, I'd run the same kind of timed task for the other buckets, like spotting which days are still waiting on a report, to see where the list can get faster still.",
        ],
      },
    ],
  },
  {
    slug: "edge-crm",
    company: "12 Grids",
    title: "Edge CRM for sales teams",
    year: "2026",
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
