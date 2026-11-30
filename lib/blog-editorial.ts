// On-page SEO for published posts whose body lives in the CMS.
// Titles, excerpts, and FAQ answers here are the visible copy. The FAQPage
// schema is built from the same strings.

export type BlogFaq = { question: string; answer: string };
export type BlogLink = { href: string; label: string };
export type HeadingNote = { href: string; label: string; before: string; after: string };
export type BlogAnswer = { heading: string; text: string };

// One string for the visible answer block and the matching FAQ answer.
const ADVENT_CANDLE_ORDER = "Light one new candle each Sunday: purple the first week, purple the second, pink on the Third Sunday of Advent (Gaudete Sunday), and purple the fourth. Relight the earlier candles as well. The Book of Blessings calls these colors violet and rose, assigns the rose candle to the Third Sunday, and does not require the names hope, peace, joy, and love. Any violet candle may be lit first. Four violet candles, or four white ones, are also allowed. In 2026 Gaudete Sunday is December 13.";

const WREATH = "/blog/how-to-use-advent-wreath-catholic-guide";
const NOVENA = "/blog/st-andrew-christmas-novena-how-to-pray";
const ANTIPHONS = "/blog/what-are-o-antiphons-advent-prayers";
const ALL_SOULS = "/blog/what-is-all-souls-day";
const ALL_SAINTS = "/blog/what-is-all-saints-day-2026";
const CEMETERY = "/blog/november-cemetery-indulgence-catholic-guide";

type Editorial = {
  title?: string;
  excerpt?: string;
  answer?: BlogAnswer;
  faqs?: BlogFaq[];
  related?: BlogLink[];
  afterHeading?: Record<string, HeadingNote>;
};

const EDITORIAL: Record<string, Editorial> = {
  "how-to-use-advent-wreath-catholic-guide": {
    title: "How to Light an Advent Wreath: Colors & Order",
    excerpt: "Light purple, purple, then pink on Gaudete Sunday (the 3rd), then purple. How to light each week, plus a home blessing.",
    answer: { heading: "Which candle each week", text: ADVENT_CANDLE_ORDER },
    faqs: [
      {
        question: "How do you set up an Advent wreath?",
        answer: "Set four candles in a circle of evergreen where the household prays. The Book of Blessings describes the customary wreath as three violet candles and one rose candle, and it also allows four violet candles or four white ones. Bless it once, on the evening before the First Sunday of Advent or on that Sunday. In 2026 Advent begins on Sunday, November 29.",
      },
      {
        question: "Where should the candles be placed on an Advent wreath?",
        answer: "The liturgical books do not assign a fixed place to each candle. Put the rose candle, if you use one, where you will light it on the Third Sunday of Advent, and set the wreath on a stable surface with the flames clear of dry greenery. Never leave the candles burning unattended.",
      },
      {
        question: "What order do you light Advent candles?",
        answer: ADVENT_CANDLE_ORDER,
      },
    ],
    related: [
      { href: NOVENA, label: "St. Andrew Christmas Novena" },
      { href: ANTIPHONS, label: "What are the O Antiphons?" },
    ],
    afterHeading: {
      "practical-questions": {
        href: NOVENA,
        label: "St. Andrew Christmas Novena",
        before: "For the prayer that starts on November 30, read the ",
        after: ".",
      },
    },
  },
  "st-andrew-christmas-novena-how-to-pray": {
    title: "St. Andrew Christmas Novena: Starts November 30",
    excerpt: "The St. Andrew Christmas Novena starts November 30 and is prayed through Christmas Eve. Read the prayer, how often to say it, and what to do if you miss a day.",
    faqs: [
      {
        question: "When does the St. Andrew Christmas Novena start?",
        answer: "It starts on November 30, the feast of St. Andrew, and is prayed through December 24, Christmas Eve. In 2026 that is Monday, November 30 through Thursday, December 24.",
      },
      {
        question: "How do you pray the St. Andrew Novena?",
        answer: "Pray one short Christmas prayer, customarily fifteen times a day, from November 30 through Christmas Eve. Fifteen is a devotion, not a guarantee that a request will be granted. If you miss a day, begin again the next morning.",
      },
      {
        question: "Is the St. Andrew Christmas Novena the same as the O Antiphons?",
        answer: "No. The St. Andrew Christmas Novena is a private prayer from November 30 through December 24. The O Antiphons are the Church's Evening Prayer texts for December 17 through December 23. You can pray either one, or both.",
      },
    ],
    related: [
      { href: WREATH, label: "How to set up an Advent wreath" },
      { href: ANTIPHONS, label: "What are the O Antiphons?" },
    ],
    afterHeading: {
      "how-does-it-fit-with-the-rest-of-advent": {
        href: ANTIPHONS,
        label: "What are the O Antiphons?",
        before: "The December 17–23 Evening Prayer texts are explained in ",
        after: ".",
      },
    },
  },
  "what-are-o-antiphons-advent-prayers": {
    related: [
      { href: WREATH, label: "How to set up an Advent wreath" },
      { href: NOVENA, label: "St. Andrew Christmas Novena" },
    ],
  },
  "what-is-all-saints-day-2026": {
    related: [
      { href: ALL_SOULS, label: "What is All Souls' Day?" },
      { href: CEMETERY, label: "November cemetery indulgence" },
    ],
    afterHeading: {
      "how-is-all-saints-different-from-all-souls": {
        href: ALL_SOULS,
        label: "What is All Souls' Day?",
        before: "For the 2027 date, whether the day is a holy day of obligation, and how to pray, read ",
        after: ".",
      },
    },
  },
  "november-cemetery-indulgence-catholic-guide": {
    related: [
      { href: ALL_SOULS, label: "What is All Souls' Day?" },
      { href: ALL_SAINTS, label: "All Saints' Day 2026" },
    ],
  },
  "saint-andrew-x-shaped-cross-meaning": {
    title: "St. Andrew's Cross: Why It Is X-Shaped",
    excerpt: "Later tradition, not the Gospels, gives Andrew an X-shaped cross, or saltire. His Roman Catholic feast is November 30.",
    faqs: [
      {
        question: "Why is Saint Andrew shown with an X-shaped cross?",
        answer: "Saint Andrew is often shown beside an X-shaped cross, called a saltire or Saint Andrew's cross. The image recalls a later Christian tradition that the apostle was crucified. The shape of the cross is not an eyewitness detail from the Gospels.",
      },
      {
        question: "Did the Gospels describe an X-shaped cross?",
        answer: "No. The shape of the cross is not an eyewitness detail from the Gospels. Pope Benedict XVI described a later tradition that Andrew was crucified at Patras in Greece and associated him with a diagonal cross.",
      },
      {
        question: "When is Saint Andrew's feast?",
        answer: "The Roman Catholic feast of Saint Andrew the Apostle is November 30.",
      },
    ],
    related: [{ href: "/saints/andrew", label: "Saint Andrew's biography" }],
  },
  "seven-corporal-works-of-mercy-examples": {
    title: "Seven Corporal Works of Mercy, with Examples",
    excerpt: "The seven: feed the hungry, give drink to the thirsty, clothe the naked, shelter the homeless, visit the sick, visit the imprisoned, and bury the dead.",
    faqs: [
      {
        question: "What are the seven corporal works of mercy?",
        answer: "They are feeding the hungry, giving drink to the thirsty, clothing those who need clothing, sheltering people without a home, visiting the sick, visiting the imprisoned, and burying the dead.",
      },
      {
        question: "How do corporal works differ from spiritual works?",
        answer: "Corporal works respond to bodily needs; spiritual works include teaching, counsel, forgiveness, comfort, patience, and prayer.",
      },
      {
        question: "Where does the list of seven come from?",
        answer: "In Matthew 25:31–46, Jesus identifies himself with people experiencing hunger, thirst, exclusion, lack of clothing, sickness, and imprisonment. The traditional sevenfold list also includes burial of the dead. Tobit 1:16–18 describes Tobit's care for his people's dead.",
      },
    ],
    related: [
      { href: "/blog/seven-spiritual-works-of-mercy-practical-examples", label: "The seven spiritual works of mercy" },
      { href: "/saints/vincent-de-paul", label: "Saint Vincent de Paul" },
    ],
  },
};

export const SEASONAL_GUIDES: BlogLink[] = [
  { href: ALL_SOULS, label: "What is All Souls' Day?" },
  { href: WREATH, label: "How to set up an Advent wreath" },
  { href: NOVENA, label: "St. Andrew Christmas Novena" },
  { href: ANTIPHONS, label: "What are the O Antiphons?" },
];

export function applyBlogEditorial<T extends { slug: string; title: string; excerpt: string }>(content: T): T {
  const editorial = EDITORIAL[content.slug];
  if (!editorial) return content;
  return {
    ...content,
    title: editorial.title ?? content.title,
    excerpt: editorial.excerpt ?? content.excerpt,
  };
}

export function blogEditorialFaqs(slug: string): BlogFaq[] {
  return EDITORIAL[slug]?.faqs ?? [];
}

export function blogEditorialAnswer(slug: string): BlogAnswer | null {
  return EDITORIAL[slug]?.answer ?? null;
}

export function blogEditorialRelated(slug: string): BlogLink[] {
  return EDITORIAL[slug]?.related ?? [];
}

export function blogEditorialAfterHeading(slug: string, headingId: string): HeadingNote | null {
  return EDITORIAL[slug]?.afterHeading?.[headingId] ?? null;
}
