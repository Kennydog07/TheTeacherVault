/* ==========================================================================
   THE TEACHER VAULT — SITE SCRIPT
   Handles the shared header/footer, navigation, app card rendering and the
   filtering on the Browse All page. No build step, no dependencies.
   ========================================================================== */

/* --------------------------------------------------------------------------
   Small inline icon set (currentColor, no external requests)
   -------------------------------------------------------------------------- */

const ICONS = {
  external: '<svg class="ext-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
  gumroad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5a3.5 3.5 0 1 0 3.2-3.48"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
  arrowUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  clipboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M9 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="8" y1="16" x2="13" y2="16"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 6 10-6"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"/><line x1="15.4" y1="6.5" x2="8.6" y2="10.5"/></svg>',
  gumroadMark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v8"/><path d="M9 11h6"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 11 14 10 22 21 10 13 10 13 2"/></svg>',
  target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>',
  coin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 15.2c.5.6 1.4 1 2.5 1 1.7 0 3-.8 3-2s-1.3-1.7-3-2-3-.8-3-2 1.3-2 3-2c1.1 0 2 .4 2.5 1"/><path d="M12 6.5v11"/></svg>',
  noSub: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18"/><line x1="6" y1="14.5" x2="10" y2="14.5"/><line x1="4" y1="3" x2="20" y2="20"/></svg>',
  teacher: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="1.5"/><path d="M8 21h8M12 17v4"/><path d="M7.5 12.5l2.5-3 2 2 3.5-4"/></svg>',
  student: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9l10-4 10 4-10 4-10-4z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/><path d="M22 9v6"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M12 20V4M20 20v-7"/><path d="M2 20h20"/></svg>',
  repeat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 2l4 4-4 4"/><path d="M3 12v-2a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 12v2a4 4 0 0 1-4 4H3"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><polyline points="7 10 12 15 17 10"/><path d="M4 19h16"/></svg>',
  skull: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3C7.6 3 4.5 6.2 4.5 10.2c0 2.6 1.3 4.4 2.5 5.6V19a1 1 0 0 0 1 1h1.5v-2h1v2h3v-2h1v2H16a1 1 0 0 0 1-1v-3.2c1.2-1.2 2.5-3 2.5-5.6C19.5 6.2 16.4 3 12 3z"/><circle cx="9.2" cy="10.5" r="1.4"/><circle cx="14.8" cy="10.5" r="1.4"/><path d="M11 13.2h2l-1 1.6-1-1.6z"/></svg>',
  potion: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2h4"/><path d="M10.5 2v4.2L7 12.5c-.9 1.6-1.1 2.7-1.1 3.8 0 3 2.7 5.2 6.1 5.2s6.1-2.2 6.1-5.2c0-1.1-.2-2.2-1.1-3.8L13.5 6.2V2"/><path d="M8 15.5c1 .8 2.3 1.2 4 1.2s3-.4 4-1.2"/><circle cx="10.5" cy="12.5" r="0.6" fill="currentColor" stroke="none"/><circle cx="13" cy="14" r="0.5" fill="currentColor" stroke="none"/><circle cx="11.5" cy="15.5" r="0.5" fill="currentColor" stroke="none"/></svg>',
  pocketWatch: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5v1.8"/><path d="M10.3 2.5h3.4"/><circle cx="12" cy="13" r="8.5"/><path d="M12 8v5l3 2"/><path d="M9 5.5 7 3.5"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"/></svg>',
  pinterest: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.171-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.098.12.112.225.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146 1.123.345 2.312.531 3.55.531 6.607 0 11.985-5.365 11.985-11.987C23.97 5.365 18.592.001 11.985.001z"/></svg>'
};

const WHY_CARDS = [
  { icon: "bolt", title: "Simple", text: "Open the tool and get started. No unnecessary setup." },
  { icon: "target", title: "Useful", text: "Every app is built to solve one specific problem well." },
  { icon: "coin", title: "Affordable", text: "Many apps are free, with optional paid Pro tools for regular use." },
  { icon: "noSub", title: "No subscriptions", text: "Products are purchased individually unless explicitly stated otherwise." },
  { icon: "teacher", title: "Teacher-focused", text: "Designed around actual everyday education tasks." },
  { icon: "student", title: "Student-friendly", text: "Student apps are straightforward and distraction-free." }
];

const TRUST_ITEMS = [
  "Free student apps",
  "No subscription required for free resources",
  "Instant, browser-based tools",
  "Growing app library"
];

/* Full subject list used by the subject dropdown on Student Apps and
   Browse All. To add a subject, add it here and it appears in both
   dropdowns automatically — you'll still need to set that subject on
   an app in apps-data.js before anything shows up under it. */
const SUBJECT_LIST = [
  "English", "Maths", "Science", "Biology", "Chemistry", "Physics",
  "History", "Geography", "Business", "French", "Spanish", "German",
  "Computer Science", "RE", "Art/Design", "Design/Tech", "Music",
  "PE", "Citizenship", "Primary", "Other"
];

/* Key Stage branches shown as separate sections on the Student Apps page.
   Order here is the order they appear on the page. To add a branch, add
   it here with a value/label/blurb — you'll still need to set that
   keyStage on an app in apps-data.js before anything shows up under it. */
const KEY_STAGE_LIST = [
  { value: "KS2", label: "KS2 (SATs)", blurb: "Revision for Year 6 SATs." },
  { value: "KS3", label: "KS3", blurb: "Revision and practice for Years 7 to 9." },
  { value: "KS4", label: "KS4 (GCSE)", blurb: "Revision for GCSE exams." },
  { value: "General", label: "General Revision", blurb: "Tools and practice that aren't tied to one specific exam stage." }
];

function renderWhyGrid(container, lightCards) {
  if (!container) return;
  container.innerHTML = WHY_CARDS.map(function (c) {
    return '<div class="feature-card"' + (lightCards ? ' style="background:#fff;border-color:rgba(20,36,29,0.08);"' : '') + '>' +
      '<div class="feature-card__icon">' + ICONS[c.icon] + '</div>' +
      '<h3>' + c.title + '</h3>' +
      '<p>' + c.text + '</p>' +
    '</div>';
  }).join("");
}

function renderTrustStrip(container) {
  if (!container) return;
  container.innerHTML = TRUST_ITEMS.map(function (t) {
    return '<span class="trust-strip__item">' + ICONS.check + ' ' + t + '</span>';
  }).join("");
}

/* --------------------------------------------------------------------------
   Newsletter signup CTA — shared across index/teacher-tools/student-apps
   -------------------------------------------------------------------------- */

const NEWSLETTER_URL = "https://theteachervault.beehiiv.com/subscribe?utm_source=theteachervault&utm_medium=website&utm_campaign=newsletter_signup";

function renderNewsletterCTA(container, url) {
  if (!container) return;
  container.innerHTML =
    '<div class="container">' +
      '<div class="newsletter-cta__panel">' +
        '<h2>Get New Free Resources</h2>' +
        '<p class="lede">' + (window.TVRegion && window.TVRegion.current === "us" ? 'New teacher tools, classroom resources and student practice materials' : 'New teacher tools, classroom resources and pupil revision materials') + ' from The Teacher Vault &mdash; straight to your inbox.</p>' +
        '<a href="' + (url || NEWSLETTER_URL) + '" class="btn btn--primary newsletter-cta__btn" aria-label="Subscribe to The Teacher Vault newsletter to get free teacher and pupil resources">Get Free Resources</a>' +
        '<p class="newsletter-cta__note">Free resources &bull; No spam &bull; Unsubscribe anytime</p>' +
      '</div>' +
    '</div>';
}

/* --------------------------------------------------------------------------
   Chalk logo markup — one function, used in header / hero / footer
   -------------------------------------------------------------------------- */

function chalkLogo(size) {
  size = size || "md";
  return (
    '<span class="chalk-logo chalk-logo--' + size + '">' +
      '<img src="/images/logo.png" alt="The Teacher Vault" class="chalk-logo__img" width="320" height="320">' +
    '</span>'
  );
}

/* --------------------------------------------------------------------------
   Header + footer templates

   All hrefs here are root-relative (leading "/") rather than page-relative.
   This is shared markup injected on pages at every folder depth (root,
   quick-notes/, revision-apps/, teacher-apps/, guides/), so a page-relative
   "teacher-tools.html" would resolve incorrectly from inside a subfolder.
   -------------------------------------------------------------------------- */

const NAV_LINKS = [
  {
    label: "Teachers",
    chalk: "yellow",
    children: [
      { href: "/teacher-tools", label: "Teacher Tools", chalk: "yellow" },
      { href: "/curriculum-updates-uk", label: "New Curriculum Updates (UK)", chalk: "mint" },
      { href: "/guides", label: "Guides", chalk: "peach" },
      { href: "/apps?tier=pro", label: "Pro Apps", chalk: "gold" },
      { href: "/pricing", label: "Pricing", chalk: "sunshine" }
    ]
  },
  {
    label: "Students",
    chalk: "blue",
    hub: { href: "/student-apps", label: "All Student Apps" },
    groups: [
      {
        heading: "Primary",
        items: [
          { href: "/early-years", label: "Early Years (Ages 3–5)" },
          { href: "/ks1", label: "KS1 (Years 1–2)" },
          { href: "/ks2", label: "KS2 (SATs)" }
        ]
      },
      {
        heading: "Secondary",
        items: [
          { href: "/student-apps#ks-KS3", label: "KS3" },
          { href: "/student-apps#ks-KS4", label: "KS4 (GCSE)" }
        ]
      },
      {
        heading: "Revision",
        items: [
          { href: "/quick-notes", label: "Quick Notes" }
        ]
      }
    ]
  },
  {
    label: "AI & Coding",
    chalk: "pink",
    hub: { href: "/ai-explorers", label: "AI Code Crew Hub" },
    groups: [
      {
        heading: "Learn About AI",
        items: [
          { href: "/ai-explorers/what-is-ai", label: "What Is AI?" },
          { href: "/ai-explorers/prompt-builder", label: "Prompt Builder" },
          { href: "/ai-explorers/ai-detective", label: "AI Detective" }
        ]
      },
      {
        heading: "Learn To Code",
        items: [
          { href: "/ai-explorers/train-the-robot", label: "Train The Robot" },
          { href: "/ai-explorers/first-web-page", label: "Build Your First Web Page" }
        ]
      },
      {
        heading: "Code Quest (Ages 5-7)",
        items: [
          { href: "/code-quest", label: "Code Quest Hub" },
          { href: "/code-quest/guide-the-robot", label: "Guide the Robot" },
          { href: "/code-quest/create-and-save", label: "Create and Save" }
        ]
      }
    ]
  },
  {
    label: "Printables",
    chalk: "orange",
    children: [
      { href: "/printables", label: "All Printables", chalk: "white" },
      { href: "/printables/early-years", label: "Early Years (Ages 3–5)", chalk: "sunshine" },
      { href: "/printables/ks1", label: "KS1 (Years 1–2)", chalk: "blue" },
      { href: "/printables/ks2", label: "KS2 (Years 3–6)", chalk: "green" },
      { href: "/printables/ks3", label: "KS3 (Years 7–9)", chalk: "lilac" },
      { href: "/printables/gcse", label: "GCSE (Years 10–11)", chalk: "coral" },
      { href: "/printables/ai-coding", label: "AI & Coding", chalk: "pink" },
      { href: "/curriculum-updates-uk", label: "New Curriculum Updates (UK)", chalk: "mint" }
    ]
  },
  { href: "/school-plays", label: "School Plays", chalk: "coral" },
  {
    label: "About",
    chalk: "lilac",
    children: [
      { href: "/", label: "Home", chalk: "white" },
      { href: "/about", label: "About Us", chalk: "lilac" },
      { href: "/faq", label: "FAQ", chalk: "rose" },
      { href: "/contact", label: "Contact", chalk: "mint" }
    ]
  }
];

/* US edition menu (see /region.js). Used instead of NAV_LINKS whenever the
   visitor is in the US edition: on /us/ pages, and on shared pages when they
   chose USA. Grade pages link to sections of the US homepage until each grade
   has its own page. */
const NAV_LINKS_US = [
  {
    label: "Teachers",
    chalk: "yellow",
    children: [
      { href: "/us/teacher-tools/", label: "All Teacher Tools", chalk: "yellow" },
      { href: "/us/report-writer", label: "Report Card Comments", chalk: "gold" },
      { href: "/us/lesson-planner", label: "Lesson Planner", chalk: "peach" },
      { href: "/us/feedback-fixer", label: "Feedback Fixer", chalk: "sunshine" },
      { href: "/us/teacher-tools/random-student-picker", label: "Random Name Picker", chalk: "mint" },
      { href: "/us/guides/", label: "Guides", chalk: "peach" },
      { href: "/us/pricing", label: "Store & Pricing", chalk: "sunshine" }
    ]
  },
  {
    label: "Grades",
    chalk: "blue",
    hub: { href: "/us/student-apps", label: "All Student Apps" },
    groups: [
      {
        heading: "Elementary School",
        items: [
          { href: "/us/kindergarten/", label: "Kindergarten (Ages 5–6)" },
          { href: "/us/grades-1-2/", label: "Grades 1–2 (Ages 6–8)" },
          { href: "/us/grades-3-5/", label: "Grades 3–5 (Ages 8–11)" }
        ]
      },
      {
        heading: "Middle & High School",
        items: [
          { href: "/us/grades-6-8/", label: "Middle School (Grades 6–8)" },
          { href: "/us/high-school/", label: "High School (Grades 9–12)" }
        ]
      }
    ]
  },
  {
    label: "AI & Coding",
    chalk: "pink",
    hub: { href: "/us/ai-explorers/", label: "All AI Activities" },
    groups: [
      {
        heading: "Learn About AI (Grades 4–5)",
        items: [
          { href: "/us/ai-explorers/what-is-ai", label: "What Is AI?" },
          { href: "/us/ai-explorers/prompt-builder", label: "Prompt Builder" },
          { href: "/us/ai-explorers/ai-detective", label: "AI Detective" }
        ]
      },
      {
        heading: "Learn To Code",
        items: [
          { href: "/us/ai-explorers/train-the-robot", label: "Train The Robot" },
          { href: "/us/ai-explorers/first-web-page", label: "Build Your First Web Page" }
        ]
      },
      {
        heading: "Code Quest (Grades K–2)",
        items: [
          { href: "/us/code-quest/", label: "Code Quest Hub" },
          { href: "/us/code-quest/guide-the-robot", label: "Guide the Robot" },
          { href: "/us/code-quest/create-and-save", label: "Create and Save" }
        ]
      }
    ]
  },
  {
    label: "Printables",
    chalk: "orange",
    children: [
      { href: "/us/printables/", label: "All Printables", chalk: "white" },
      { href: "/us/printables/kindergarten", label: "Kindergarten", chalk: "sunshine" },
      { href: "/us/printables/grades-1-2", label: "Grades 1–2", chalk: "blue" },
      { href: "/us/printables/grades-3-5", label: "Grades 3–5", chalk: "green" },
      { href: "/us/printables/grades-6-8", label: "Grades 6–8", chalk: "lilac" },
      { href: "/us/printables/high-school", label: "High School", chalk: "coral" },
      { href: "/us/pricing", label: "Printable Packs", chalk: "pink" },
      { href: "/us/school-plays", label: "School Plays", chalk: "coral" }
    ]
  },
  {
    label: "About",
    chalk: "lilac",
    children: [
      { href: "/us/", label: "Home", chalk: "white" },
      { href: "/about", label: "About Us", chalk: "lilac" },
      { href: "/us/faq", label: "FAQ", chalk: "rose" },
      { href: "/us/free-resources", label: "Free Resources", chalk: "sunshine" },
      { href: "/contact", label: "Contact", chalk: "mint" }
    ]
  }
];

function isUsEdition() {
  return !!(window.TVRegion && window.TVRegion.current === "us");
}
function navLinks() {
  return isUsEdition() ? NAV_LINKS_US : NAV_LINKS;
}

/* Netlify serves clean URLs (/about rather than /about.html), so both sides
   of the "current page" comparison drop any ".html" extension (and any
   trailing slash); "/" and "/index" both mean the home page. The full path is
   compared, so a nested page such as /printables/ks1 highlights its own menu
   item rather than the /ks1 hub that shares its last segment. */
function currentFile() {
  const path = window.location.pathname.replace(/\.html$/, "").replace(/\/+$/, "");
  return (path === "" || path === "/index") ? "/index" : path;
}

/* Strips any #hash (and ".html") from a nav href before comparing to the
   current file, so a dropdown item like "/student-apps#ks-KS3" still lines
   up with currentFile() on that page. */
function navHrefFile(href) {
  const p = href.split("#")[0].replace(/\.html$/, "");
  return (p === "/" || p === "") ? "/index" : p;
}

/* Each menu heading (and each key-stage/section link inside the dropdowns)
   is written in its own chalk colour. The colours live in styles.css as
   .chalk--<name>; every shade passes WCAG AA against the dark menu boards. */
function chalkClass(l, base) {
  const c = l.chalk ? "chalk chalk--" + l.chalk : "";
  return (base && c) ? base + " " + c : (base || c);
}
function classAttr(cls) { return cls ? ' class="' + cls + '"' : ""; }

function renderHeader() {
  const here = currentFile();
  const hereWithQuery = here + window.location.search;
  const isActive = function (href) {
    return href.indexOf("?") > -1 ? href === hereWithQuery : navHrefFile(href) === here;
  };

  /* Groups-based dropdowns (e.g. "AI & Coding") render a prominent hub link
     plus items clustered under small headings. Flat children-based dropdowns
     (e.g. "Key Stages") are untouched by this and use the branch below. */
  const groupsActive = function (l) {
    if (l.hub && isActive(l.hub.href)) return true;
    return l.groups.some(function (g) { return g.items.some(function (c) { return isActive(c.href); }); });
  };
  const desktopGroupsMenu = function (l) {
    const hubLink = l.hub ? '<a role="menuitem" class="main-nav__dropdown-hub" href="' + l.hub.href + '"' + (isActive(l.hub.href) ? ' aria-current="page"' : '') + '>' + l.hub.label + '</a>' : "";
    return hubLink + l.groups.map(function (g) {
      return '<div class="main-nav__dropdown-heading" role="presentation">' + g.heading + '</div>' +
        g.items.map(function (c) {
          return '<a role="menuitem" href="' + c.href + '"' + (isActive(c.href) ? ' aria-current="page"' : '') + '>' + c.label + '</a>';
        }).join("");
    }).join("");
  };
  const mobileGroupsMenu = function (l) {
    const hubLink = l.hub ? '<a class="mobile-nav__dropdown-hub" href="' + l.hub.href + '"' + (isActive(l.hub.href) ? ' aria-current="page"' : '') + '>' + l.hub.label + '</a>' : "";
    return hubLink + l.groups.map(function (g) {
      return '<div class="mobile-nav__dropdown-heading">' + g.heading + '</div>' +
        g.items.map(function (c) {
          return '<a href="' + c.href + '"' + (isActive(c.href) ? ' aria-current="page"' : '') + '>' + c.label + '</a>';
        }).join("");
    }).join("");
  };

  const desktopLinkHtml = function () {
    return navLinks().map(function (l) {
      if (l.groups) {
        const childActive = groupsActive(l);
        return (
          '<div class="main-nav__dropdown">' +
            '<button type="button" class="' + chalkClass(l, 'main-nav__dropdown-toggle' + (childActive ? ' is-active' : '')) + '" aria-haspopup="true" aria-expanded="false">' +
              l.label + '<span class="main-nav__dropdown-caret" aria-hidden="true">&#9662;</span>' +
            '</button>' +
            '<div class="main-nav__dropdown-menu main-nav__dropdown-menu--groups" role="menu">' +
              desktopGroupsMenu(l) +
            '</div>' +
          '</div>'
        );
      }
      if (l.children) {
        const childActive = l.children.some(function (c) { return isActive(c.href); });
        return (
          '<div class="main-nav__dropdown">' +
            '<button type="button" class="' + chalkClass(l, 'main-nav__dropdown-toggle' + (childActive ? ' is-active' : '')) + '" aria-haspopup="true" aria-expanded="false">' +
              l.label + '<span class="main-nav__dropdown-caret" aria-hidden="true">&#9662;</span>' +
            '</button>' +
            '<div class="main-nav__dropdown-menu" role="menu">' +
              l.children.map(function (c) {
                return '<a role="menuitem"' + classAttr(chalkClass(c)) + ' href="' + c.href + '"' + (isActive(c.href) ? ' aria-current="page"' : '') + '>' + c.label + '</a>';
              }).join("") +
            '</div>' +
          '</div>'
        );
      }
      return '<a' + classAttr(chalkClass(l)) + ' href="' + l.href + '"' + (isActive(l.href) ? ' aria-current="page"' : '') + '>' + l.label + '</a>';
    }).join("");
  };

  const mobileLinkHtml = function () {
    return navLinks().map(function (l) {
      if (l.groups) {
        const childActive = groupsActive(l);
        return (
          '<div class="mobile-nav__dropdown">' +
            '<button type="button" class="' + chalkClass(l, 'mobile-nav__dropdown-toggle' + (childActive ? ' is-active' : '')) + '" aria-expanded="false">' +
              l.label + '<span class="mobile-nav__dropdown-caret" aria-hidden="true">&#9662;</span>' +
            '</button>' +
            '<div class="mobile-nav__dropdown-menu mobile-nav__dropdown-menu--groups">' +
              mobileGroupsMenu(l) +
            '</div>' +
          '</div>'
        );
      }
      if (l.children) {
        const childActive = l.children.some(function (c) { return isActive(c.href); });
        return (
          '<div class="mobile-nav__dropdown">' +
            '<button type="button" class="' + chalkClass(l, 'mobile-nav__dropdown-toggle' + (childActive ? ' is-active' : '')) + '" aria-expanded="false">' +
              l.label + '<span class="mobile-nav__dropdown-caret" aria-hidden="true">&#9662;</span>' +
            '</button>' +
            '<div class="mobile-nav__dropdown-menu">' +
              l.children.map(function (c) {
                return '<a' + classAttr(chalkClass(c)) + ' href="' + c.href + '"' + (isActive(c.href) ? ' aria-current="page"' : '') + '>' + c.label + '</a>';
              }).join("") +
            '</div>' +
          '</div>'
        );
      }
      return '<a' + classAttr(chalkClass(l)) + ' href="' + l.href + '"' + (isActive(l.href) ? ' aria-current="page"' : '') + '>' + l.label + '</a>';
    }).join("");
  };

  return (
    '<div class="site-header__inner">' +
      '<a href="' + (window.TVRegion ? window.TVRegion.homeHref : '/') + '" aria-label="The Teacher Vault — home">' + chalkLogo("sm") + '</a>' +
      '<nav class="main-nav" aria-label="Primary">' +
        '<div class="main-nav__links">' + desktopLinkHtml() + '</div>' +
      '</nav>' +
      '<div class="header-cta">' +
        (window.TVRegion ? window.TVRegion.switchHtml() : '') +
        (isUsEdition() ? '<a href="/us/apps" class="btn btn--ghost btn--sm">Browse All</a>' : '<a href="/apps" class="btn btn--ghost btn--sm">Browse All Apps</a>') +
        '<button class="nav-toggle" id="navToggle" aria-expanded="false" aria-controls="mobileNav" aria-label="Open menu">' + ICONS.menu + '</button>' +
      '</div>' +
    '</div>' +
    '<div class="mobile-nav" id="mobileNav">' +
      mobileLinkHtml() +
      (isUsEdition() ? '<a href="/us/apps" class="btn btn--primary btn--sm">Browse All</a>' : '<a href="/apps" class="btn btn--primary btn--sm">Browse All Apps</a>') +
    '</div>'
  );
}

function renderFooter() {
  const year = new Date().getFullYear();
  return (
    '<div class="container">' +
      '<div class="footer-grid">' +
        '<div class="footer-col">' +
          chalkLogo("footer") +
          '<p class="footer-desc">Practical tools for teachers. ' + (isUsEdition() ? 'Free study resources for students.' : 'Free revision resources for students.') + '</p>' +
          '<p class="gumroad-note">Free apps open or download directly from this site. Pro tools are sold through The Teacher Vault store on Gumroad.</p>' +
        '</div>' +
        '<div class="footer-col">' +
          '<h4>Explore</h4>' +
          (isUsEdition() ?
          '<ul>' +
            '<li><a href="/us/teacher-tools/">Teacher Tools</a></li>' +
            '<li><a href="/us/student-apps">Student Apps</a></li>' +
            '<li><a href="/us/ai-explorers/">AI &amp; Coding</a></li>' +
            '<li><a href="/us/code-quest/">Code Quest</a></li>' +
            '<li><a href="/us/printables/">Printables</a></li>' +
            '<li><a href="/us/guides/">Guides</a></li>' +
            '<li><a href="/us/apps">All Resources</a></li>' +
            '<li><a href="/us/pricing">Store</a></li>' +
            '<li><a href="/us/school-plays">School Plays</a></li>' +
            '<li><a href="/us/free-resources">Free Resources</a></li>' +
          '</ul>' :
          '<ul>' +
            '<li><a href="/teacher-tools">Teacher Tools</a></li>' +
            '<li><a href="/student-apps">Student Apps</a></li>' +
            '<li><a href="/ai-explorers">AI &amp; Coding</a></li>' +
            '<li><a href="/early-years">Early Years</a></li>' +
            '<li><a href="/quick-notes">Quick Notes</a></li>' +
            '<li><a href="/guides">Guides</a></li>' +
            '<li><a href="/school-plays">School Plays</a></li>' +
            '<li><a href="/printables">Printables</a></li>' +
            '<li><a href="/apps?tier=free">Free Apps</a></li>' +
            '<li><a href="/apps?tier=pro">Pro Apps</a></li>' +
            '<li><a href="/pricing">Pricing</a></li>' +
          '</ul>') +
        '</div>' +
        '<div class="footer-col">' +
          '<h4>Company</h4>' +
          '<ul>' +
            '<li><a href="/about">About</a></li>' +
            '<li><a href="' + (isUsEdition() ? '/us/faq' : '/faq') + '">FAQ</a></li>' +
            '<li><a href="/contact">Contact</a></li>' +
            '<li><a href="https://www.pinterest.com/theteachervault/" target="_blank" rel="noopener">Pinterest</a></li>' +
            '<li><a href="https://www.facebook.com/profile.php?id=61587245637113" target="_blank" rel="noopener">Facebook</a></li>' +
          '</ul>' +
        '</div>' +
        '<div class="footer-col">' +
          '<h4>Legal</h4>' +
          '<ul>' +
            '<li><a href="/privacy">Privacy</a></li>' +
            '<li><a href="/terms">Terms</a></li>' +
            '<li><a href="/refunds">Refunds</a></li>' +
          '</ul>' +
        '</div>' +
      '</div>' +
      '<div class="footer-bottom">' +
        '<span>&copy; ' + year + ' The Teacher Vault. All rights reserved.</span>' +
        '<span>Built for teachers and students &mdash; not a faceless platform.</span>' +
        (window.TVRegion ? window.TVRegion.footerHtml() : '') +
      '</div>' +
    '</div>'
  );
}

function mountLayout() {
  const headerEl = document.getElementById("site-header");
  const footerEl = document.getElementById("site-footer");
  if (headerEl) headerEl.innerHTML = renderHeader();
  if (footerEl) footerEl.innerHTML = renderFooter();

  const toggle = document.getElementById("navToggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      const open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.innerHTML = open ? ICONS.close : ICONS.menu;
      if (!open) closeAllDropdowns();
    });
  }

  function closeAllDropdowns(except) {
    document.querySelectorAll(".main-nav__dropdown-toggle, .mobile-nav__dropdown-toggle").forEach(function (btn) {
      if (btn === except) return;
      btn.setAttribute("aria-expanded", "false");
      btn.parentElement.classList.remove("is-open");
    });
  }

  if (headerEl) {
    headerEl.addEventListener("click", function (e) {
      const btn = e.target.closest(".main-nav__dropdown-toggle, .mobile-nav__dropdown-toggle");
      if (btn) {
        const isOpen = btn.getAttribute("aria-expanded") === "true";
        closeAllDropdowns(isOpen ? null : btn);
        btn.setAttribute("aria-expanded", isOpen ? "false" : "true");
        btn.parentElement.classList.toggle("is-open", !isOpen);
        return;
      }
      // Selecting an actual dropdown link (including same-page hash links,
      // which don't trigger a full navigation) should still close the menus.
      if (e.target.closest(".main-nav__dropdown-menu a, .mobile-nav__dropdown-menu a")) {
        closeAllDropdowns();
        document.body.classList.remove("nav-open");
        if (toggle) { toggle.setAttribute("aria-expanded", "false"); toggle.innerHTML = ICONS.menu; }
      }
    });
  }

  document.addEventListener("click", function (e) {
    if (headerEl && !headerEl.contains(e.target)) closeAllDropdowns();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      const openDd = document.querySelector(".main-nav__dropdown.is-open, .mobile-nav__dropdown.is-open");
      closeAllDropdowns();
      if (openDd) { const t = openDd.querySelector("button"); if (t) t.focus(); }
    }
  });
  // Keyboard users: close a desktop dropdown once focus tabs out of it.
  if (headerEl) {
    headerEl.addEventListener("focusout", function (e) {
      const dd = e.target.closest(".main-nav__dropdown");
      if (dd && !dd.contains(e.relatedTarget)) {
        dd.classList.remove("is-open");
        const t = dd.querySelector(".main-nav__dropdown-toggle");
        if (t) t.setAttribute("aria-expanded", "false");
      }
    });
  }
}

/* --------------------------------------------------------------------------
   Back to top button
   -------------------------------------------------------------------------- */

function mountBackToTop() {
  const btn = document.createElement("button");
  btn.className = "back-to-top";
  btn.id = "backToTop";
  btn.setAttribute("aria-label", "Back to top");
  btn.innerHTML = ICONS.arrowUp;
  document.body.appendChild(btn);

  window.addEventListener("scroll", function () {
    btn.classList.toggle("visible", window.scrollY > 500);
  });
  btn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* --------------------------------------------------------------------------
   App card rendering — used on home, teacher-tools, revision, apps pages
   -------------------------------------------------------------------------- */

function tierBadge(app) {
  if (app.comingSoon) return '<span class="badge badge--soon">Coming Soon</span>';
  if (app.tier === "pro") return '<span class="badge badge--pro">Pro</span>';
  if (app.tier === "lite") return '<span class="badge badge--lite">Free</span>';
  return '<span class="badge badge--free">Free</span>';
}

function categoryLabel(app) {
  if (app.category === "teacher") return "Teacher Tool";
  if (app.category === "quicknotes") return "Quick Notes";
  if (app.category === "ai") return "AI & Coding";
  return "Student App";
}

function thumbIcon(app) {
  if (app.icon && ICONS[app.icon]) return ICONS[app.icon];
  if (app.category === "teacher") return ICONS.clipboard;
  if (app.category === "ai") return ICONS.bolt;
  return ICONS.book;
}

function thumbMedia(app) {
  if (app.image) {
    return '<img src="' + app.image + '" alt="" loading="lazy" class="app-card__thumb-img">';
  }
  return thumbIcon(app);
}

function ctaFor(app) {
  if (app.comingSoon) {
    return '<span class="btn btn--dark btn--block" aria-disabled="true">Coming Soon</span>';
  }
  if (app.fileUrl && app.fileType === "app") {
    const openLabel = app.category === "teacher" ? "Use Free Tool" : "Open App";
    return '<a class="btn btn--dark btn--block" href="' + app.fileUrl + '" target="_blank" rel="noopener">' + openLabel + ' ' + ICONS.external + '</a>';
  }
  if (app.fileUrl && app.fileType === "poster") {
    return '<a class="btn btn--dark btn--block" href="' + app.fileUrl + '" download>Download Poster ' + ICONS.download + '</a>' +
      '<a class="btn btn--outline-dark btn--block" href="' + app.fileUrl + '" target="_blank" rel="noopener">Open in New Window ' + ICONS.external + '</a>';
  }
  if (app.fileUrl) {
    return '<a class="btn btn--dark btn--block" href="' + app.fileUrl + '" download>Download PDF ' + ICONS.download + '</a>';
  }
  if (!app.gumroadUrl) {
    return '<span class="btn btn--dark btn--block" aria-disabled="true">Coming Soon</span>';
  }
  const label = app.tier === "pro" ? "Get Pro on Gumroad" : "Download Free on Gumroad";
  return '<a class="btn ' + (app.tier === "pro" ? "btn--primary" : "btn--dark") + ' btn--block" href="' + app.gumroadUrl + '" target="_blank" rel="noopener">' + label + ' ' + ICONS.external + '</a>';
}

function proNote(app) {
  if (app.tier === "lite" && app.proVersionId) {
    const pro = getAppById(app.proVersionId);
    if (pro) return '<p class="app-card__pro-note">Pro version available &mdash; <a href="' + (pro.landingUrl || ('/app.html?id=' + pro.id)) + '">' + pro.title + '</a></p>';
  }
  if (app.tier === "pro" && app.liteVersionId) {
    const lite = getAppById(app.liteVersionId);
    if (lite) return '<p class="app-card__pro-note">Free version available &mdash; <a href="' + (lite.landingUrl || ('/app.html?id=' + lite.id)) + '">' + lite.title + '</a></p>';
  }
  return "";
}

function renderAppCard(app) {
  const subjectBadge = (app.subject && app.subject !== "General")
    ? '<span class="badge badge--subject">' + app.subject + '</span>' : "";
  const newBadge = app.isNew ? '<span class="badge badge--new">New</span>' : "";
  const detailsUrl = app.landingUrl || ('/app.html?id=' + app.id);

  return (
    '<article class="app-card" data-id="' + app.id + '" data-category="' + app.category + '" data-tier="' + app.tier + '" data-subject="' + (app.subject || "") + '" data-comingsoon="' + !!app.comingSoon + '">' +
      '<a href="' + detailsUrl + '" class="app-card__thumb' + (!app.image && app.category === "quicknotes" ? " app-card__thumb--board" : "") + '" aria-hidden="true" tabindex="-1">' +
        thumbMedia(app) +
        '<span class="app-card__badges">' + tierBadge(app) + newBadge + '</span>' +
      '</a>' +
      '<div class="app-card__body">' +
        '<span class="app-card__category"><span class="app-card__category-icon" aria-hidden="true">' + thumbIcon(app) + '</span>' + categoryLabel(app) + '</span>' +
        '<h3 class="app-card__title"><a href="' + detailsUrl + '">' + app.title + '</a></h3>' +
        '<p class="app-card__desc">' + app.tagline + '</p>' +
        '<div class="app-card__meta">' + subjectBadge + '</div>' +
        '<div class="app-card__foot">' +
          ctaFor(app) +
          '<a href="' + detailsUrl + '" class="btn btn--outline-dark btn--sm btn--block">View details</a>' +
          proNote(app) +
        '</div>' +
      '</div>' +
    '</article>'
  );
}

function renderCardGrid(container, apps) {
  if (!container) return;
  if (!apps.length) {
    container.innerHTML = '<div class="empty-state"><p>No apps match those filters yet. Try clearing a filter or search term.</p></div>';
    return;
  }
  container.innerHTML = apps.map(renderAppCard).join("");
}

/* --------------------------------------------------------------------------
   Pro tools and plans: one source for the Pro Apps view (/apps?tier=pro)
   and the Pricing page (/pricing). Prices must match Gumroad.
   -------------------------------------------------------------------------- */
const PRO_TOOLS = [
  { title: "Report Writer Pro", details: "/report-writer", freeLabel: "Report Writer (free)", price: "£4.99", url: "https://teachervault.gumroad.com/l/ujpoaet",
    adds: "Expanded subject-specific phrase banks, saved pupil profiles you can reuse across terms, and a faster workflow for writing a full class set of reports." },
  { title: "Lesson Planner Pro", details: "/lesson-planner", freeLabel: "Lesson Planner (free)", price: "£4.99", url: "https://teachervault.gumroad.com/l/dxfme?wanted=true",
    adds: "A scheme-of-work style overview across several lessons, templates saved and organised by topic, and more detailed timing and activity controls for planning a full term." },
  { title: "Mark My Class Pro", details: "/mark-my-class", freeLabel: "Mark My Class (free)", price: "£4.99", url: "https://teachervault.gumroad.com/l/zsinxk",
    adds: "Deeper analysis of pupils' assessment marks, so you can spot class-wide misconceptions and set reteach priorities." },
  { title: "Feedback Fixer Pro", details: "/feedback-fixer", freeLabel: "Feedback Fixer (free)", price: "£2.99", url: "https://teachervault.gumroad.com/l/pbbamu",
    adds: "A Class Manager with saved pupil profiles, batch feedback for a whole class, 8 more subjects, SEND, EAL and high attainer support, more feedback formats and printable class sheets." },
  { title: "Rubric Generator Pro", details: "/rubric-generator", freeLabel: "Rubric Generator (free)", price: "£2.99", url: "https://teachervault.gumroad.com/l/ykorjw",
    adds: "Up to 8 fully editable criteria, custom grade labels, weightings for each criterion, CSV export and saved rubrics you can reload next time." },
  { title: "Task Twist Pro", details: "/app.html?id=task-twist-pro", freeLabel: "Task Twist (free)", price: "£2.99", url: "https://teachervault.gumroad.com/l/pvrqxu",
    adds: "Six differentiation levels, SEND, EAL and greater depth profiles, individual pupil versions, a class differentiation planner, editable success criteria and questioning prompts, printable task cards, a classroom display mode and saved tasks." },
  { title: "KS3 Maths Gap Finder", details: "/ks3-maths-gap-finder", detailsLabel: "See what's inside", addsLabel: "What's inside:", price: "£2.99", url: "https://teachervault.gumroad.com/l/rmbpi",
    adds: "Four printable 10–15 minute start-of-topic checks for Years 7–9 (Number, Algebra, Geometry & Measures, Statistics & Probability), answer keys showing the misconception behind common wrong answers, a class tracker and pupil self-assessment strips." }
];

function proToolCard(t) {
  const isPh = function (v) { return /\[PLACEHOLDER/.test(v); };
  const buy = t.url
    ? '<a class="btn btn--primary btn--block" href="' + t.url + '" target="_blank" rel="noopener">Buy on Gumroad &mdash; ' + t.price + ' ' + ICONS.external + '</a>'
    : '<span class="btn btn--dark btn--block" aria-disabled="true">[PLACEHOLDER: Gumroad link]</span>';
  return (
    '<article class="pro-card pro-offer">' +
      '<span class="badge badge--pro" style="align-self:flex-start;">Pro</span>' +
      '<h3 class="pro-card__title">' + t.title + '</h3>' +
      '<p class="pro-card__price' + (isPh(t.price) ? ' pro-card__price--ph' : '') + '">' + t.price + (isPh(t.price) ? '' : ' <span class="pro-offer__per">one-off</span>') + '</p>' +
      '<p class="pro-offer__adds"><strong>' + (t.addsLabel || 'What Pro adds:') + '</strong> ' + t.adds + '</p>' +
      '<div class="pro-offer__foot">' + buy +
        '<a class="btn btn--ghost btn--sm btn--block" href="' + t.details + '">' + (t.detailsLabel || 'Try the free version first') + '</a>' +
      '</div>' +
    '</article>'
  );
}

function renderProTools(container) {
  if (!container) return;
  container.innerHTML = PRO_TOOLS.map(proToolCard).join("");
}

/* --------------------------------------------------------------------------
   Scroll-triggered chalk underlines + "New" badge pop-in (Phase 4)
   Each element animates once, then is unobserved. Skipped entirely when
   prefers-reduced-motion is set, since the CSS already shows the final
   state instantly in that case.
   -------------------------------------------------------------------------- */

function initScrollReveals() {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const headings = document.querySelectorAll(".section-head h2");
  if (headings.length) {
    const headingObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in-view");
        headingObserver.unobserve(entry.target);
      });
    }, { threshold: 0.4 });
    headings.forEach(function (h) { headingObserver.observe(h); });
  }

  const newBadges = document.querySelectorAll(".badge--new");
  if (newBadges.length) {
    const badgeObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in-view");
        badgeObserver.unobserve(entry.target);
      });
    }, { threshold: 0.3 });
    newBadges.forEach(function (b) { badgeObserver.observe(b); });
  }
}

/* --------------------------------------------------------------------------
   Site-wide print support (chalk-rubber print button)
   -------------------------------------------------------------------------- */

/* Any <button data-print-btn> anywhere on the site prints the page. Safe to
   add alongside a page's own click handler (e.g. legacy id="printBtn"
   listeners already calling window.print() keep working unchanged --
   this just means the button is guaranteed to work even on pages that
   only use the shared markup with no bespoke script of their own). */
function initPrintButtons() {
  document.querySelectorAll("[data-print-btn]").forEach(function (btn) {
    if (btn.dataset.printWired) return;
    btn.dataset.printWired = "1";
    btn.addEventListener("click", function () {
      var targetSel = btn.getAttribute("data-print-target");
      if (targetSel) { tvPrint(targetSel); } else { window.print(); }
    });
  });
}

/* Reusable helper: print just one container on a page that has several
   independent printable resources (e.g. a "Print this activity" button
   next to one of many cards). Temporarily hides every OTHER element
   carrying [data-print-scope] and reveals the chosen target, prints, then
   restores the page exactly as it was -- no page state is lost. Pages with
   only one printable area don't need this; a plain window.print() plus the
   page's own @media print rules is enough. */
function tvPrint(targetSelector) {
  var target = document.querySelector(targetSelector);
  if (!target) { window.print(); return; }
  var scoped = Array.prototype.slice.call(document.querySelectorAll("[data-print-scope]"));
  var previouslyHidden = scoped.map(function (el) { return el.hasAttribute("hidden"); });
  scoped.forEach(function (el) { if (el !== target) el.setAttribute("hidden", ""); });
  target.removeAttribute("hidden");
  window.print();
  window.setTimeout(function () {
    scoped.forEach(function (el, i) {
      if (previouslyHidden[i]) el.setAttribute("hidden", ""); else el.removeAttribute("hidden");
    });
  }, 300);
}
window.tvPrint = tvPrint;

/* Injects a small "TheTeacherVault.com" footer just before printing (see
   .print-footer-injected in styles.css) and removes it immediately after,
   so every page gets an attributed printout without any per-page markup. */
function wireGlobalPrintFooter() {
  var footer;
  window.addEventListener("beforeprint", function () {
    footer = document.createElement("div");
    footer.className = "print-footer-injected";
    footer.textContent = "TheTeacherVault.com";
    document.body.appendChild(footer);
  });
  window.addEventListener("afterprint", function () {
    if (footer && footer.parentNode) footer.parentNode.removeChild(footer);
    footer = null;
  });
}

/* --------------------------------------------------------------------------
   Init
   -------------------------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", function () {
  mountLayout();
  mountBackToTop();
  initScrollReveals();
  initPrintButtons();
  wireGlobalPrintFooter();
});
