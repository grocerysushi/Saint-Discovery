import type { JSONContent } from "@tiptap/core";
import type { BlogContent } from "./blog";

// November 2, 2027 is a Tuesday. Checked against the civil calendar; the unit
// test recomputes the weekday so this sentence cannot drift.
export const allSoulsPost = {
  slug: "what-is-all-souls-day",
  title: "What Is All Souls' Day? Tuesday, November 2, 2027",
  excerpt: "All Souls' Day is Tuesday, November 2, 2027. It is not a holy day of obligation. See how it differs from All Saints and how Catholics pray for the dead.",
  category: "Living the seasons",
  author: "Saint Discovery",
  publishedAt: "2026-11-30T12:00:00.000Z",
};

const whenAnswer = "All Souls' Day in 2027 is Tuesday, November 2.";
const obligationAnswer = "No. All Souls' Day is not a holy day of obligation.";
const differenceAnswer = "All Saints honors the people who are with God in heaven. All Souls is prayer for the faithful departed who are still being purified.";

export const ALL_SOULS_FAQS = [
  { question: "When is All Souls' Day in 2027?", answer: whenAnswer },
  { question: "Is All Souls' Day a holy day of obligation?", answer: obligationAnswer },
  { question: "How is All Souls different from All Saints?", answer: differenceAnswer },
];

const text = (value: string): JSONContent => ({ type: "text", text: value });
const link = (value: string, href: string): JSONContent => ({ type: "text", text: value, marks: [{ type: "link", attrs: { href } }] });
const paragraph = (...content: JSONContent[]): JSONContent => ({ type: "paragraph", content });
const heading = (value: string): JSONContent => ({ type: "heading", attrs: { level: 2 }, content: [text(value)] });
const item = (...content: JSONContent[]): JSONContent => ({ type: "listItem", content: [paragraph(...content)] });

const CANON = "https://www.vatican.va/archive/cod-iuris-canonici/eng/documents/cic_lib4-cann1244-1253_en.html";
const USCCB_HOLY_DAYS = "https://www.usccb.org/beliefs-and-teachings/what-we-believe/canon-law/complementary-norms/canon-1246";
const CATECHISM = "https://www.vatican.va/content/catechism/en/part_one/section_two/chapter_three/article_9/paragraph_5_the_communion_of_saints.html";
const ENCYCLOPEDIA = "https://www.newadvent.org/cathen/01315b.htm";

export const allSoulsContent: BlogContent = {
  title: allSoulsPost.title,
  slug: allSoulsPost.slug,
  excerpt: allSoulsPost.excerpt,
  author: allSoulsPost.author,
  category: allSoulsPost.category,
  cover: "",
  coverAlt: "",
  coverCredit: "",
  ads: false,
  body: {
    type: "doc",
    content: [
      paragraph(text("All Souls' Day is the Church's Commemoration of All the Faithful Departed. In 2027 it falls on Tuesday, November 2. Catholics pray for people who have died and commend them to God's mercy. The day sits beside All Saints, and it is not the same celebration.")),
      heading("When is All Souls' Day in 2027?"),
      paragraph(text(whenAnswer)),
      paragraph(text("In the Roman calendar the commemoration is November 2, the day after the Solemnity of All Saints. The date is not moved to another day of the week. When November 2 is a Sunday, the commemoration is still kept on November 2.")),
      paragraph(text("In 2026 it fell on Monday, November 2. That date has passed. This page keeps the next date, and the parts of the day that do not change from year to year. All Saints' Day in 2027 is Monday, November 1. Our "), link("guide to All Saints' Day 2026", "/blog/what-is-all-saints-day-2026"), text(" explains that year's Sunday solemnity. The difference between the two days is the same in 2027.")),
      heading("Is All Souls' Day a holy day of obligation?"),
      paragraph(text(obligationAnswer)),
      paragraph(text("Canon 1246 names the holy days of obligation in the Latin Church, besides Sunday. The Commemoration of All the Faithful Departed is not on that list. The "), link("Code of Canon Law", CANON), text(" leaves conferences of bishops some room to suppress or transfer days. It does not add November 2.")),
      paragraph(text("In the Latin Rite dioceses of the United States, the bishops' decree keeps All Saints, November 1, as a holy day of obligation. It does not add All Souls. When November 1 falls on a Saturday or a Monday, the precept to attend Mass on All Saints is abrogated. The "), link("USCCB text of that decree", USCCB_HOLY_DAYS), text(" is the rule to read. In 2027 All Saints falls on Monday, so the All Saints obligation is lifted in those dioceses. Sunday, October 31, 2027, is still a Sunday of obligation. None of that turns November 2 into a holy day of obligation.")),
      paragraph(text("Parishes still schedule Mass on All Souls. Going is a fitting way to pray for the dead. The Church does not require it the way it requires Sunday Mass.")),
      heading("How is All Souls different from All Saints?"),
      paragraph(text(differenceAnswer)),
      paragraph(text("All Saints is a solemnity. All Souls is a commemoration. Our "), link("guide to solemnities, feasts, and memorials", "/blog/solemnity-feast-memorial-catholic-calendar"), text(" explains those ranks. The practical difference is whose prayer the day is for. On November 1 the Church thanks God for the saints in heaven, known and unknown. On November 2 the Church prays for the faithful departed who are still being purified.")),
      paragraph(text("The "), link("Catechism's teaching on the communion of saints", CATECHISM), text(", including paragraph 958, describes that prayer as an ancient practice of the Church. The Eucharist, and the prayers of the living, commend the dead to God's mercy. Worship belongs to God. Praying for someone does not mean we know that person's eternal state. We entrust the person to God.")),
      heading("How do Catholics keep the day?"),
      paragraph(text("The liturgy uses the prayers of the Masses for the Dead. Many parishes invite people to write down names. A household can do the same without a program: read the names slowly, then pray.")),
      paragraph(text("A traditional prayer of the Roman Rite is short enough to say from memory.")),
      { type: "blockquote", content: [paragraph(text("Eternal rest grant unto them, O Lord, and let perpetual light shine upon them. May they rest in peace. Amen."))] },
      paragraph(text("From November 1 through November 8, the Church offers a plenary indulgence, applicable only to the souls in purgatory, for a devout cemetery visit with prayer for the dead. The usual conditions apply, including sacramental confession, Holy Communion, prayer for the pope's intentions, and detachment from sin. That grant is distinct from the separate All Souls grant for visiting a church or oratory and praying the Our Father and the Creed. Our "), link("November cemetery guide", "/blog/november-cemetery-indulgence-catholic-guide"), text(" walks through the practical steps. Use it before you plan the visit. The visit is not a substitute for the conditions.")),
      paragraph(text("For prayer beyond these two days, including a Mass intention and what the Church does and does not claim, read "), link("how to pray for someone who has died", "/blog/how-to-pray-for-someone-who-has-died"), text(".")),
      heading("Where did the November 2 commemoration come from?"),
      paragraph(text("Christians prayed for the dead long before one date was on every Latin calendar. The November 2 observance that spread through the Western Church owes a great deal to St. Odilo of Cluny. As abbot, he directed the monasteries under Cluny's authority to keep a yearly commemoration of all the faithful departed. That practice helped shape the later widespread celebration of All Souls' Day.")),
      paragraph(text("His life is on our page for "), link("St. Odilo of Cluny", "/saints/odilo-of-cluny"), text(". The "), link("Catholic Encyclopedia article on All Souls' Day", ENCYCLOPEDIA), text(" records the same spread: from Cluny's monasteries to other religious houses, and then to dioceses. The encyclopedia is a century old, so we use it for that history and not for later liturgical rules.")),
      heading("A simple way to pray"),
      paragraph(text("You do not need an elaborate plan. On November 2, or on the evening of All Saints if that is when the household is together:")),
      {
        type: "orderedList",
        content: [
          item(text("Name the people you want to pray for, including someone whose full name you no longer know.")),
          item(text("Pray the Eternal Rest prayer, or pray in your own words.")),
          item(text("If you can, go to Mass and ask that those people be remembered.")),
          item(text("If a cemetery visit is realistic between November 1 and November 8, use the cemetery guide so the visit is unhurried.")),
        ],
      },
      paragraph(text("Then leave the result with God. Prayer for the dead is an act of hope. It is not a measure of how much you loved someone, and it is not a verdict on where that person is.")),
      heading("Sources"),
      {
        type: "bulletList",
        content: [
          item(link("Code of Canon Law, canon 1246", CANON), text(". The Latin Church's holy days of obligation. All Souls is not among them.")),
          item(link("USCCB: Canon 1246, §2, holy days of obligation", USCCB_HOLY_DAYS), text(". The United States list, including All Saints and the Saturday or Monday exception.")),
          item(link("Catechism of the Catholic Church, the communion of saints", CATECHISM), text(". Paragraph 958 is the Church's description of prayer for the dead.")),
          item(link("Catholic Encyclopedia: All Souls' Day", ENCYCLOPEDIA), text(". How the November 2 commemoration spread from Cluny. Not a source for later rubrics.")),
          item(link("St. Odilo of Cluny", "/saints/odilo-of-cluny"), text(". The reviewed biography on this site.")),
        ],
      },
    ],
  },
};
