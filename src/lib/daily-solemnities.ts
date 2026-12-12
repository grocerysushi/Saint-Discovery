import liturgicalCalendar from "@/lib/data/liturgical-calendar.json";
import { symbolicSaintArtwork } from "@/lib/saint-artwork";
import { plateFor } from "@/lib/plate";
import type { PlateArtwork } from "@/components/Plate";

export interface SolemnitySource {
  title: string;
  url: string;
}

export interface SolemnityFaq {
  question: string;
  answer: string;
}

export interface SolemnityReflection {
  question: string;
  action: string;
  prayer: string;
}

export type SolemnityDateRule =
  | { type: "fixed"; month: number; day: number; traditionalDate: string }
  | {
      type: "movable";
      rule: "us-epiphany" | "us-ascension" | "us-corpus-christi";
      traditionalDate: string;
    };

export interface DailySolemnity {
  slug: string;
  eventKey: string;
  title: string;
  shortTitle: string;
  dateRule: SolemnityDateRule;
  summary: string;
  usStatus: string;
  usObligationDetail: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  biography: string[];
  faqs: SolemnityFaq[];
  reflection: SolemnityReflection;
  sources: SolemnitySource[];
  relatedSaintSlugs: string[];
  artworkSaintSlug?: string;
  artwork?: PlateArtwork;
  reviewedOn: string;
}

interface LiturgicalDayEntry {
  celebration: string;
  eventKey: string;
}

const LITURGICAL_DAYS = liturgicalCalendar.days as Record<string, LiturgicalDayEntry>;

const USCCB_CANON_1246: SolemnitySource = {
  title: "USCCB: Complementary Norms on Holy Days of Obligation (Canon 1246)",
  url: "https://www.usccb.org/beliefs-and-teachings/what-we-believe/canon-law/complementary-norms/canon-1246",
};

const USCCB_CALENDAR: SolemnitySource = {
  title: "USCCB: Liturgical Calendar for the Dioceses of the United States",
  url: "https://www.usccb.org/committees/divine-worship/liturgical-calendar",
};

export const DAILY_SOLEMNITIES: DailySolemnity[] = [
  {
    slug: "mary-mother-of-god",
    eventKey: "MaryMotherOfGod",
    title: "Solemnity of Mary, Mother of God",
    shortTitle: "Mary, Mother of God",
    dateRule: {
      type: "fixed",
      month: 0,
      day: 1,
      traditionalDate: "January 1",
    },
    summary: "Mary’s divine motherhood of Jesus Christ.",
    usStatus: "Observed (lifted if on Sat/Mon)",
    usObligationDetail:
      "A Holy Day of Obligation in the United States, though the obligation to attend Mass is lifted whenever January 1 falls on a Saturday or a Monday.",
    seoTitle: "Solemnity of Mary, Mother of God: Jan 1 Guide",
    seoDescription:
      "Celebrate the Solemnity of Mary, Mother of God on January 1. Learn its meaning, history, U.S. Holy Day of Obligation rules, and prayer.",
    keywords: [
      "solemnity of mary mother of god",
      "january 1 catholic holy day",
      "mary mother of god catholic feast day",
      "is january 1 a holy day of obligation",
    ],
    biography: [
      "On January 1, the octave day of Christmas, the Catholic Church celebrates the Solemnity of Mary, the Holy Mother of God. The feast honors Mary’s unique vocation as Theotokos — God-bearer — a title solemnly affirmed at the Council of Ephesus in 431 to protect the truth that Jesus Christ is one divine person, truly God and truly man.",
      "Placing this solemnity at the opening of the civil year connects the mystery of the Incarnation to daily Christian life. In the Gospel proclaimed on this day, the shepherds hasten to Bethlehem and find Mary, Joseph, and the infant lying in the manger, while Mary keeps and ponders all these things in her heart.",
      "Since 1968, January 1 has also been observed by the Church as the World Day of Peace, inviting Catholics to begin the new year under the blessing of Christ the Prince of Peace and the maternal intercession of Mary.",
    ],
    faqs: [
      {
        question: "When is the Solemnity of Mary, Mother of God celebrated?",
        answer:
          "It is celebrated every year on January 1, the eighth day (octave) of Christmas. In 2026 it falls on Thursday, January 1, and in 2027 on Friday, January 1.",
      },
      {
        question: "Is January 1 a Holy Day of Obligation in the United States?",
        answer:
          "Yes, unless January 1 falls on a Saturday or a Monday, in which case the U.S. bishops lift the precept to attend Mass while keeping the solemnity itself.",
      },
      {
        question: "What does calling Mary 'Mother of God' mean?",
        answer:
          "It affirms that the child Mary conceived and bore is Jesus Christ, the eternal Son of God. Because mothers bear persons rather than isolated natures, Mary is truly the Mother of God — not the source of God’s divinity, but the mother of the divine Person who took flesh from her.",
      },
    ],
    reflection: {
      question:
        "At the start of a new year, what quiet blessing or unresolved hope do you need to place in God’s hands rather than trying to control on your own?",
      action:
        "Begin or end today with a brief prayer for peace in your home and for someone whose year is starting with uncertainty.",
      prayer:
        "God of all time, through the motherhood of Mary you entered human history in Jesus Christ. Bless this new year with peace, steady faith, and a heart attentive to your word. Amen.",
    },
    sources: [
      {
        title: "Vatican News: Solemnity of Mary, the Holy Mother of God",
        url: "https://www.vaticannews.va/en/liturgical-holidays/solemnity-of-mary--the-holy-mother-of-god.html",
      },
      USCCB_CANON_1246,
    ],
    relatedSaintSlugs: [],
    artwork: {
      src: "/images/holy-days/mary-mother-of-god.webp",
      srcSet: "/images/holy-days/mary-mother-of-god-768.webp 768w, /images/holy-days/mary-mother-of-god.webp 1280w",
      width: 1280,
      height: 1697,
      alt: "The Virgin and Child Embracing by Sassoferrato (1660–1685), National Gallery, London",
      credit: "Sassoferrato, The Virgin and Child Embracing (1660–1685)",
      license: "Public domain",
      source: "https://commons.wikimedia.org/wiki/File:The_Virgin_and_Child_Embracing,_1660-85,_Sassoferrato.jpg",
      generated: false,
      symbolic: false,
    },
    reviewedOn: "2026-12-08",
  },
  {
    slug: "epiphany-of-the-lord",
    eventKey: "Epiphany",
    title: "Epiphany of the Lord",
    shortTitle: "Epiphany of the Lord",
    dateRule: {
      type: "movable",
      rule: "us-epiphany",
      traditionalDate: "January 6",
    },
    summary: "The manifestation of Jesus to the Gentiles (the Magi).",
    usStatus: "Transferred to Sunday (between Jan 2–8)",
    usObligationDetail:
      "Traditionally observed on January 6, Epiphany is transferred in the United States to the Sunday falling between January 2 and January 8.",
    seoTitle: "Epiphany of the Lord: Meaning, U.S. Dates & Guide",
    seoDescription:
      "Learn what the Epiphany of the Lord celebrates, why it moves to Sunday between Jan 2–8 in the U.S. (Jan 4, 2026; Jan 3, 2027), and its sources.",
    keywords: [
      "epiphany of the lord",
      "when is epiphany catholic",
      "epiphany catholic meaning",
      "three kings day catholic solemnity",
    ],
    biography: [
      "The Solemnity of the Epiphany of the Lord celebrates the revelation of Jesus Christ as Savior to all nations, recalled in Matthew’s account of the Magi who followed a star from the East to worship the newborn King in Bethlehem.",
      "The word epiphany comes from the Greek for manifestation or appearing. In Christian tradition, the Magi’s gifts of gold, frankincense, and myrrh signify Christ’s kingship, priesthood, and sacrificial death, showing that the Messiah promised to Israel came to gather every people into God’s light.",
      "In the Roman Rite in the United States, Epiphany is transferred from January 6 to the Sunday occurring between January 2 and January 8 so that the whole parish community can gather on the Lord’s Day to celebrate Christ’s manifestation.",
    ],
    faqs: [
      {
        question: "When is the Epiphany of the Lord celebrated in the United States?",
        answer:
          "In the U.S., Epiphany is transferred to the Sunday between January 2 and January 8. It is celebrated on Sunday, January 4, 2026, and Sunday, January 3, 2027 (its traditional date is January 6).",
      },
      {
        question: "Is Epiphany a Holy Day of Obligation in the United States?",
        answer:
          "Because Epiphany is transferred to a Sunday in the United States, Catholics fulfill their obligation through regular Sunday Mass.",
      },
      {
        question: "What does the Epiphany of the Lord celebrate?",
        answer:
          "It celebrates the manifestation of Jesus Christ to the Gentiles, represented by the Magi from the East who sought him out, paid him homage, and offered gold, frankincense, and myrrh.",
      },
    ],
    reflection: {
      question:
        "Where have you sensed a quiet prompt to seek Christ more deliberately, even when the full path ahead is not yet clear?",
      action:
        "Offer one concrete gift of time, hospitality, or generosity today to someone outside your usual circle.",
      prayer:
        "Lord Jesus, light of all nations, guide our steps as you guided the Magi. Give us courage to seek you faithfully and generosity to share your light with everyone we meet. Amen.",
    },
    sources: [
      {
        title: "Catechism of the Catholic Church: The Epiphany (CCC 528)",
        url: "https://www.vatican.va/archive/ENG0015/__P1L.HTM",
      },
      USCCB_CALENDAR,
    ],
    relatedSaintSlugs: [],
    artwork: {
      src: "/images/holy-days/epiphany-of-the-lord.webp",
      srcSet: "/images/holy-days/epiphany-of-the-lord-768.webp 768w, /images/holy-days/epiphany-of-the-lord.webp 1200w",
      width: 1200,
      height: 896,
      alt: "AI-generated illustration of the Epiphany of the Lord showing the Magi presenting gifts to the Virgin Mary and Christ Child; artistic interpretation",
      credit: "Saint Discovery",
      license: "AI-generated illustration",
      source: "/editorial-policy",
      generated: true,
      symbolic: false,
    },
    reviewedOn: "2026-12-08",
  },
  {
    slug: "saint-joseph",
    eventKey: "StJoseph",
    title: "Saint Joseph, Spouse of the Blessed Virgin Mary",
    shortTitle: "Saint Joseph",
    dateRule: {
      type: "fixed",
      month: 2,
      day: 19,
      traditionalDate: "March 19",
    },
    summary: "St. Joseph’s role as husband of Mary and foster father of Jesus.",
    usStatus: "Not a Holy Day of Obligation in the U.S.",
    usObligationDetail:
      "Celebrated as a Solemnity on March 19 (transferred if it falls on a Sunday of Lent or in Holy Week), it is not a Holy Day of Obligation in the United States.",
    seoTitle: "Solemnity of St. Joseph (March 19): Meaning & Guide",
    seoDescription:
      "Explore the Solemnity of Saint Joseph, Spouse of the Blessed Virgin Mary on March 19 — its biblical roots, U.S. observance status, and reflection.",
    keywords: [
      "solemnity of saint joseph",
      "st joseph feast day march 19",
      "is st joseph day a holy day of obligation",
      "saint joseph spouse of mary",
    ],
    biography: [
      "On March 19, the Catholic Church celebrates the Solemnity of Saint Joseph, Spouse of the Blessed Virgin Mary. Scripture describes Joseph as a righteous man of the house of David who trusted God’s word in dreams, took Mary into his home, protected the Child Jesus from Herod, and raised him in Nazareth.",
      "Though no spoken words of Joseph are recorded in the Gospels, his fidelity speaks through prompt obedience, silent labor, and protective care. Placed within the season of Lent, his solemnity offers a luminous pause honoring quiet courage and everyday holiness.",
      "In 1870, Pope Pius IX proclaimed Saint Joseph Patron of the Universal Church, recognizing that the guardian who cared for the Holy Family continues to watch over the Church today.",
    ],
    faqs: [
      {
        question: "When is the Solemnity of Saint Joseph celebrated?",
        answer:
          "It is celebrated every year on March 19 (unless transferred when March 19 falls on a Sunday of Lent or during Holy Week). In 2026 it is Thursday, March 19, and in 2027 it is Friday, March 19.",
      },
      {
        question: "Is Saint Joseph’s Day a Holy Day of Obligation in the United States?",
        answer:
          "No. While it is one of the ten universal holy days listed in canon law and remains a major Solemnity, it is not a Holy Day of Obligation in the United States.",
      },
      {
        question: "Why is Saint Joseph honored as Patron of the Universal Church?",
        answer:
          "Because God entrusted the care of Jesus and Mary to him on earth, the Church invokes his intercession as a faithful guardian of families, workers, and the whole Christian community.",
      },
    ],
    reflection: {
      question:
        "What quiet responsibility in your family, work, or parish is asking for steady faithfulness even if no one notices it?",
      action:
        "Carry out one ordinary duty today with undivided care and offer it quietly for the people who rely on you.",
      prayer:
        "God our Father, you entrusted Jesus and Mary to the faithful care of Saint Joseph. Teach us to listen promptly to your word and serve those around us with steady, humble love. Amen.",
    },
    sources: [
      {
        title: "Vatican News: Solemnity of Saint Joseph",
        url: "https://www.vaticannews.va/en/liturgical-holidays/solemnity-of-saint-joseph--the-spouse-of-the-blessed-virgin-mary.html",
      },
      {
        title: "Pope Francis: Apostolic Letter Patris Corde",
        url: "https://www.vatican.va/content/francesco/en/apost_letters/documents/papa-francesco-lettera-ap_20201208_patris-corde.html",
      },
      USCCB_CANON_1246,
    ],
    relatedSaintSlugs: ["joseph"],
    artworkSaintSlug: "joseph",
    reviewedOn: "2026-12-08",
  },
  {
    slug: "ascension-of-jesus",
    eventKey: "Ascension",
    title: "Ascension of Jesus",
    shortTitle: "Ascension of the Lord",
    dateRule: {
      type: "movable",
      rule: "us-ascension",
      traditionalDate: "40 days after Easter (Thursday)",
    },
    summary: "Jesus’s bodily ascension into Heaven.",
    usStatus: "Observed (or transferred to Sunday in most U.S. dioceses)",
    usObligationDetail:
      "Observed on the Thursday of the Sixth Week of Easter in a handful of U.S. ecclesiastical provinces (Boston, Hartford, New York, Omaha, and Philadelphia) and transferred to the Seventh Sunday of Easter in most U.S. dioceses.",
    seoTitle: "Ascension of Jesus: Meaning, U.S. Dates & Guide",
    seoDescription:
      "Learn what the Ascension of the Lord celebrates, when Ascension Sunday falls in the U.S. (May 17, 2026; May 9, 2027), and U.S. obligation rules.",
    keywords: [
      "ascension of jesus catholic",
      "ascension of the lord",
      "when is ascension sunday",
      "is ascension a holy day of obligation",
    ],
    biography: [
      "The Solemnity of the Ascension of the Lord celebrates Jesus Christ’s bodily entry into heavenly glory forty days after his Resurrection, as recounted at the end of Luke’s Gospel and the opening chapter of the Acts of the Apostles.",
      "Before he is lifted up from their sight, the risen Christ commissions his disciples to be his witnesses to the ends of the earth and promises the coming of the Holy Spirit. The Ascension is not an abandonment of humanity; rather, Christ carries human nature into the presence of the Father and prepares a place for all who follow him.",
      "In the United States, most ecclesiastical provinces transfer the Ascension from Thursday to the Seventh Sunday of Easter so more of the faithful can celebrate the solemnity together, while several provinces retain the traditional Thursday observance.",
    ],
    faqs: [
      {
        question: "When is the Ascension of Jesus celebrated in the United States?",
        answer:
          "In most U.S. dioceses, Ascension is transferred to the Seventh Sunday of Easter: Sunday, May 17, 2026, and Sunday, May 9, 2027. In ecclesiastical provinces that keep Thursday, it is observed on May 14, 2026, and May 6, 2027.",
      },
      {
        question: "Is the Ascension a Holy Day of Obligation in the United States?",
        answer:
          "Yes. In provinces that keep Ascension Thursday, Mass attendance is obligatory on Thursday; in dioceses where it is transferred to Sunday, the obligation is fulfilled at Sunday Mass.",
      },
      {
        question: "What does the Ascension of Jesus signify for Christians?",
        answer:
          "It marks Christ’s exaltation at the right hand of the Father and the beginning of the Church’s mission to proclaim the Gospel in the power of the Holy Spirit until he comes again.",
      },
    ],
    reflection: {
      question:
        "Where is Christ sending you to be a patient, honest witness to hope right where you live and work?",
      action:
        "Encourage someone who feels discouraged today, and pray for the Holy Spirit’s guidance in your daily work.",
      prayer:
        "Risen and ascended Lord, you have gone before us to prepare a place with the Father. Fill us with your Spirit so that we may live as faithful witnesses to your love in the world. Amen.",
    },
    sources: [
      {
        title: "Catechism of the Catholic Church: Christ Ascended into Heaven (CCC 659–667)",
        url: "https://www.vatican.va/archive/ENG0015/__P1T.HTM",
      },
      USCCB_CANON_1246,
    ],
    relatedSaintSlugs: [],
    artwork: {
      src: "/images/holy-days/ascension-of-jesus.webp",
      srcSet: "/images/holy-days/ascension-of-jesus-768.webp 768w, /images/holy-days/ascension-of-jesus.webp 1280w",
      width: 1280,
      height: 1737,
      alt: "The Ascension by Rembrandt van Rijn (1636), Alte Pinakothek, Munich",
      credit: "Rembrandt van Rijn, The Ascension (1636)",
      license: "Public domain",
      source: "https://commons.wikimedia.org/wiki/File:Rembrandt_The_Ascension_1636_Oil_on_canvas_Alte_Pinakothek_Munich_Germany.jpg",
      generated: false,
      symbolic: false,
    },
    reviewedOn: "2026-12-08",
  },
  {
    slug: "corpus-christi",
    eventKey: "CorpusChristi",
    title: "Corpus Christi (Most Holy Body and Blood of Christ)",
    shortTitle: "Corpus Christi",
    dateRule: {
      type: "movable",
      rule: "us-corpus-christi",
      traditionalDate: "Thursday after Trinity Sunday (60 days after Easter)",
    },
    summary: "The Real Presence of Jesus in the Eucharist.",
    usStatus: "Transferred to the following Sunday",
    usObligationDetail:
      "Traditionally observed on the Thursday after Trinity Sunday, Corpus Christi is transferred in the United States to the following Sunday.",
    seoTitle: "Corpus Christi: Meaning, U.S. Dates & Eucharist Guide",
    seoDescription:
      "Discover the Solemnity of Corpus Christi (Most Holy Body and Blood of Christ): U.S. dates (June 7, 2026; May 30, 2027), history, and sources.",
    keywords: [
      "corpus christi catholic",
      "most holy body and blood of christ",
      "when is corpus christi",
      "corpus christi meaning catholic",
    ],
    biography: [
      "The Solemnity of the Most Holy Body and Blood of Christ — widely known by its Latin name, Corpus Christi — honors the Real Presence of Jesus Christ, body, blood, soul, and divinity, in the sacrament of the Eucharist.",
      "Promoted in the thirteenth century through the devotion of Saint Juliana of Liège and extended to the universal Church by Pope Urban IV in 1264, the solemnity inspired Saint Thomas Aquinas’s celebrated Eucharistic hymns, including Pange Lingua and Tantum Ergo.",
      "Because Holy Thursday is intertwined with the solemnity of the Passion, Corpus Christi gives the Church a joyful day dedicated to thanksgiving for the Eucharist, often marked by adoration and Eucharistic processions. In the United States, it is celebrated on the Sunday following Trinity Sunday.",
    ],
    faqs: [
      {
        question: "When is Corpus Christi celebrated in the United States?",
        answer:
          "In the U.S., Corpus Christi is transferred from the Thursday after Trinity Sunday to the following Sunday. It falls on Sunday, June 7, 2026, and Sunday, May 30, 2027.",
      },
      {
        question: "Is Corpus Christi a Holy Day of Obligation in the United States?",
        answer:
          "In the United States, Corpus Christi is transferred to a Sunday, so Catholics observe it as part of their regular Sunday Mass obligation.",
      },
      {
        question: "What does Corpus Christi celebrate?",
        answer:
          "It celebrates the gift of the Eucharist and the Catholic belief in the Real Presence of Jesus Christ under the appearances of consecrated bread and wine.",
      },
    ],
    reflection: {
      question:
        "How can gratitude for Christ’s self-giving love in the Eucharist shape the way you treat the people around your table and in your neighborhood?",
      action:
        "Spend a few quiet minutes in prayer or Eucharistic adoration today, thanking God for a concrete grace you have received.",
      prayer:
        "Lord Jesus Christ, in the Eucharist you give yourself to us as living bread. Deepen our reverence for your presence and make our lives a sign of your charity in the world. Amen.",
    },
    sources: [
      {
        title: "Catechism of the Catholic Church: The Sacrament of the Eucharist (CCC 1322–1419)",
        url: "https://www.vatican.va/archive/ENG0015/__P3W.HTM",
      },
      USCCB_CALENDAR,
    ],
    relatedSaintSlugs: [],
    artwork: {
      src: "/images/holy-days/corpus-christi.webp",
      srcSet: "/images/holy-days/corpus-christi-768.webp 768w, /images/holy-days/corpus-christi.webp 1200w",
      width: 1200,
      height: 896,
      alt: "AI-generated illustration of Corpus Christi showing a golden monstrance holding the Eucharist on a candlelit altar; artistic interpretation",
      credit: "Saint Discovery",
      license: "AI-generated illustration",
      source: "/editorial-policy",
      generated: true,
      symbolic: false,
    },
    reviewedOn: "2026-12-08",
  },
  {
    slug: "saints-peter-and-paul",
    eventKey: "StsPeterPaulAp",
    title: "Saints Peter and Paul, Apostles",
    shortTitle: "Saints Peter and Paul",
    dateRule: {
      type: "fixed",
      month: 5,
      day: 29,
      traditionalDate: "June 29",
    },
    summary: "The martyrdom and foundational roles of St. Peter and St. Paul.",
    usStatus: "Not a Holy Day of Obligation in the U.S.",
    usObligationDetail:
      "Celebrated as a Solemnity on June 29 each year, it is not a Holy Day of Obligation in the United States.",
    seoTitle: "Saints Peter and Paul (June 29): Meaning & Guide",
    seoDescription:
      "Celebrate the Solemnity of Saints Peter and Paul, Apostles on June 29. Explore their martyrdom in Rome, roles in the Church, and U.S. status.",
    keywords: [
      "saints peter and paul feast day",
      "june 29 catholic solemnity",
      "is saints peter and paul a holy day of obligation",
      "solemnity of saints peter and paul",
    ],
    biography: [
      "On June 29, the Church honors together the two great pillars of the early Church: Saint Peter, the Galilean fisherman to whom Jesus entrusted the keys of the kingdom, and Saint Paul, the Pharisee turned Apostle to the Gentiles.",
      "Though very different in temperament and background, both apostles proclaimed the same Gospel, bore witness to Christ in Rome, and shed their blood there during the persecution under Nero in the first century. Ancient Christian liturgy united them on one solemnity as a sign of unity in diversity within the Church.",
      "Today, the Church still commemorates their shared witness on June 29, when the Pope traditionally blesses the pallium for newly appointed metropolitan archbishops as a symbol of communion with the See of Peter.",
    ],
    faqs: [
      {
        question: "When is the Solemnity of Saints Peter and Paul celebrated?",
        answer:
          "It is celebrated every year on June 29. In 2026 it falls on Monday, June 29, and in 2027 on Tuesday, June 29.",
      },
      {
        question: "Is Saints Peter and Paul a Holy Day of Obligation in the United States?",
        answer:
          "No. Although it is one of the ten universal holy days in the Code of Canon Law and is observed as a Solemnity, it is not a Holy Day of Obligation in the United States.",
      },
      {
        question: "Why are Saint Peter and Saint Paul celebrated on the same day?",
        answer:
          "From the early centuries of Christianity, Rome honored both apostles together on June 29 as the twin foundations of the Church’s apostolic witness and mission to Jews and Gentiles alike.",
      },
    ],
    reflection: {
      question:
        "Peter and Paul both knew human weakness before becoming bold witnesses. Where might God be inviting you to grow past an earlier failure?",
      action:
        "Pray for unity among Christians and for the pastors and teachers serving your local parish.",
      prayer:
        "God of mercy, you strengthened Saints Peter and Paul to proclaim the Gospel with courage despite human frailty. Keep your Church united in truth and bold in charity. Amen.",
    },
    sources: [
      {
        title: "Vatican News: Solemnity of Saints Peter and Paul",
        url: "https://www.vaticannews.va/en/saints/06/29.html",
      },
      USCCB_CANON_1246,
    ],
    relatedSaintSlugs: ["peter", "paul-the-apostle"],
    artwork: {
      src: "/images/holy-days/saints-peter-and-paul.webp",
      srcSet: "/images/holy-days/saints-peter-and-paul-768.webp 768w, /images/holy-days/saints-peter-and-paul.webp 1280w",
      width: 1280,
      height: 1645,
      alt: "Saint Peter and Saint Paul by El Greco (c. 1590)",
      credit: "El Greco, Saint Peter and Saint Paul (c. 1590)",
      license: "Public domain",
      source: "https://commons.wikimedia.org/wiki/File:El_Greco_-_Saint_Peter_and_Saint_Paul_-_Google_Art_Project.jpg",
      generated: false,
      symbolic: false,
    },
    reviewedOn: "2026-12-08",
  },
  {
    slug: "assumption-of-mary",
    eventKey: "Assumption",
    title: "Assumption of the Blessed Virgin Mary",
    shortTitle: "Assumption of Mary",
    dateRule: {
      type: "fixed",
      month: 7,
      day: 15,
      traditionalDate: "August 15",
    },
    summary: "Mary being assumed body and soul into heavenly glory.",
    usStatus: "Observed (lifted if on Sat/Mon)",
    usObligationDetail:
      "A Holy Day of Obligation in the United States, though the obligation to attend Mass is lifted whenever August 15 falls on a Saturday or a Monday.",
    seoTitle: "Assumption of Mary (August 15): Meaning & U.S. Rules",
    seoDescription:
      "Learn about the Assumption of the Blessed Virgin Mary on August 15, including its Catholic teaching, 2026–2027 U.S. obligation status, and sources.",
    keywords: [
      "assumption of the blessed virgin mary",
      "august 15 catholic holy day",
      "is august 15 a holy day of obligation",
      "assumption of mary meaning",
    ],
    biography: [
      "On August 15, Catholics celebrate the Solemnity of the Assumption of the Blessed Virgin Mary, honoring the Church’s teaching that at the end of her earthly life, Mary was taken up body and soul into heavenly glory.",
      "Rooted in ancient Christian liturgy — celebrated in the East as the Dormition of the Mother of God — the dogma of the Assumption was solemnly defined by Pope Pius XII in 1950 in the apostolic constitution Munificentissimus Deus.",
      "The Assumption is not a privilege that separates Mary from the rest of the Church; rather, it is a sign of sure hope for every believer, anticipating the resurrection of the body and eternal communion with God promised to all who follow Christ.",
    ],
    faqs: [
      {
        question: "When is the Assumption of the Blessed Virgin Mary celebrated?",
        answer:
          "It is celebrated every year on August 15. In 2026 August 15 falls on a Saturday, and in 2027 August 15 falls on a Sunday.",
      },
      {
        question: "Is August 15 a Holy Day of Obligation in the United States?",
        answer:
          "Yes, except when August 15 falls on a Saturday or a Monday (such as Saturday, August 15, 2026), when the U.S. bishops lift the Mass obligation while keeping the solemnity. When it falls on Sunday (as in 2027), normal Sunday Mass applies.",
      },
      {
        question: "What is the difference between the Ascension and the Assumption?",
        answer:
          "Jesus ascended into heaven by his own divine power; Mary was assumed into heaven by the power and grace of God.",
      },
    ],
    reflection: {
      question:
        "How does Christian hope in eternal life change the way you view your present burdens or sorrows?",
      action:
        "Read Mary’s Magnificat (Luke 1:46–55) slowly today and name three concrete reasons for gratitude.",
      prayer:
        "Almighty God, you raised the Virgin Mary body and soul to the glory of heaven. Fix our hearts on the hope of eternal life and teach us to magnify your goodness in all things. Amen.",
    },
    sources: [
      {
        title: "Pope Pius XII: Munificentissimus Deus (1950)",
        url: "https://www.vatican.va/content/pius-xii/en/apost_constitutions/documents/hf_p-xii_apc_19501101_munificentissimus-deus.html",
      },
      USCCB_CANON_1246,
    ],
    relatedSaintSlugs: [],
    artwork: {
      src: "/images/holy-days/assumption-of-mary.webp",
      srcSet: "/images/holy-days/assumption-of-mary-768.webp 768w, /images/holy-days/assumption-of-mary.webp 1280w",
      width: 1280,
      height: 1912,
      alt: "The Assumption of the Virgin Mary by Peter Paul Rubens",
      credit: "Peter Paul Rubens, The Assumption of the Virgin Mary",
      license: "Public domain",
      source: "https://commons.wikimedia.org/wiki/File:Peter_Paul_Rubens_-_The_Assumption_of_the_Virgin_Mary_-_Google_Art_Project.jpg",
      generated: false,
      symbolic: false,
    },
    reviewedOn: "2026-12-08",
  },
  {
    slug: "all-saints-day",
    eventKey: "AllSaints",
    title: "All Saints’ Day",
    shortTitle: "All Saints’ Day",
    dateRule: {
      type: "fixed",
      month: 10,
      day: 1,
      traditionalDate: "November 1",
    },
    summary: "All saints in Heaven, known and unknown.",
    usStatus: "Observed (lifted if on Sat/Mon)",
    usObligationDetail:
      "A Holy Day of Obligation in the United States, though the obligation to attend Mass is lifted whenever November 1 falls on a Saturday or a Monday.",
    seoTitle: "All Saints’ Day (November 1): Meaning & U.S. Guide",
    seoDescription:
      "Discover what All Saints’ Day celebrates on November 1, its history in the Catholic Church, U.S. Holy Day of Obligation rules, and prayer.",
    keywords: [
      "all saints day catholic",
      "november 1 catholic holy day",
      "is all saints day a holy day of obligation",
      "what is all saints day",
    ],
    biography: [
      "On November 1, the Catholic Church celebrates the Solemnity of All Saints, honoring not only canonized saints named on the calendar, but the countless ordinary men and women of every nation and era who now share in the vision of God.",
      "The feast grew from early commemorations of all martyrs and took its November 1 date in the Western Church during the eighth and ninth centuries. Its liturgy pairs the Book of Revelation’s vision of a great multitude standing before the Lamb with Jesus’s Beatitudes in Matthew 5.",
      "All Saints’ Day reminds believers that holiness is not reserved for a rare few. Every Christian is called to the communion of saints, supported by the prayers of those who have gone before us in faith.",
    ],
    faqs: [
      {
        question: "When is All Saints’ Day celebrated?",
        answer:
          "All Saints’ Day is celebrated every year on November 1. In 2026 it falls on Sunday, November 1, and in 2027 it falls on Monday, November 1.",
      },
      {
        question: "Is All Saints’ Day a Holy Day of Obligation in the United States?",
        answer:
          "Yes, unless November 1 falls on a Saturday or a Monday (such as Monday, November 1, 2027), when the U.S. bishops lift the precept to attend Mass. When it falls on Sunday (as in 2026), regular Sunday Mass applies.",
      },
      {
        question: "How is All Saints’ Day different from All Souls’ Day?",
        answer:
          "All Saints’ Day (November 1) rejoices in all the faithful already united with God in heaven, while All Souls’ Day (November 2) prays for all the faithful departed who are being purified on their way to heaven.",
      },
    ],
    reflection: {
      question:
        "Who is an ordinary person in your own life whose quiet faith, kindness, or endurance showed you what holiness looks like?",
      action:
        "Thank God for the people who handed the faith on to you, and read one saint’s biography to learn from their example.",
      prayer:
        "God of all holiness, we thank you for the great cloud of witnesses — known and unknown — who rejoice in your presence. Give us grace to walk faithfully in the Beatitudes today. Amen.",
    },
    sources: [
      USCCB_CANON_1246,
      {
        title: "Catechism of the Catholic Church: The Communion of Saints (CCC 946–962)",
        url: "https://www.vatican.va/archive/ENG0015/__P2B.HTM",
      },
    ],
    relatedSaintSlugs: [],
    artwork: {
      src: "/images/holy-days/all-saints-day.webp",
      srcSet: "/images/holy-days/all-saints-day-768.webp 768w, /images/holy-days/all-saints-day.webp 1280w",
      width: 1280,
      height: 1400,
      alt: "Adoration of the Trinity (Landauer Altar) by Albrecht Dürer (1511), depicting the communion of saints",
      credit: "Albrecht Dürer, Adoration of the Trinity (1511)",
      license: "Public domain",
      source: "https://commons.wikimedia.org/wiki/File:Albrecht_D%C3%BCrer_-_Adoration_of_the_Trinity_(Landauer_Altar)_-_Google_Art_Project.jpg",
      generated: false,
      symbolic: false,
    },
    reviewedOn: "2026-12-08",
  },
  {
    slug: "immaculate-conception",
    eventKey: "ImmaculateConception",
    title: "Immaculate Conception of the Blessed Virgin Mary",
    shortTitle: "Immaculate Conception",
    dateRule: {
      type: "fixed",
      month: 11,
      day: 8,
      traditionalDate: "December 8",
    },
    summary: "Mary being conceived without original sin.",
    usStatus: "Observed (always obligatory)",
    usObligationDetail:
      "A Holy Day of Obligation in the United States — the Patronal Feast Day of the United States — and remains obligatory even when it falls on a Saturday or Monday (transferred to Monday, December 9 if December 8 is a Sunday of Advent).",
    seoTitle: "Immaculate Conception (Dec 8): Meaning & U.S. Guide",
    seoDescription:
      "Learn what the Immaculate Conception celebrates on December 8, why it is always a U.S. Holy Day of Obligation, and its biblical and Church sources.",
    keywords: [
      "immaculate conception catholic",
      "december 8 holy day of obligation",
      "what is the immaculate conception",
      "patronal feast day of the united states",
    ],
    biography: [
      "On December 8, the Catholic Church celebrates the Solemnity of the Immaculate Conception of the Blessed Virgin Mary. This dogma, solemnly defined by Pope Pius IX in 1854 in Ineffabilis Deus, teaches that from the first moment of her conception in the womb of Saint Anne, Mary was preserved free from all stain of original sin by a singular grace of God, in view of the saving merits of Jesus Christ.",
      "People often confuse the Immaculate Conception with the virginal conception of Jesus; December 8 specifically honors Mary’s own conception, nine months before the Nativity of Mary on September 8. It prepares the way for Christmas by showing how God prepared a pure dwelling place for his Son.",
      "Under the title of the Immaculate Conception, Mary is the Patroness of the United States. For that reason, the solemnity remains a Holy Day of Obligation in the U.S. even when December 8 falls on a Saturday or a Monday.",
    ],
    faqs: [
      {
        question: "When is the Feast of the Immaculate Conception celebrated?",
        answer:
          "It is celebrated on December 8 (or transferred to Monday, December 9 if December 8 falls on a Sunday of Advent). In 2026 it is Tuesday, December 8, and in 2027 it is Wednesday, December 8.",
      },
      {
        question: "Is December 8 always a Holy Day of Obligation in the United States?",
        answer:
          "Yes. Because the Immaculate Conception is the Patronal Feast Day of the United States, the obligation to attend Mass is never lifted when it falls on a Saturday or a Monday.",
      },
      {
        question: "Does the Immaculate Conception refer to Jesus’s conception or Mary’s?",
        answer:
          "It refers to Mary’s own conception by her parents (traditionally named Joachim and Anne) without original sin. The conception of Jesus in Mary’s womb is celebrated at the Annunciation on March 25.",
      },
    ],
    reflection: {
      question:
        "Mary answered God’s call with a simple 'let it be done to me according to your word.' Where is God inviting your trust today?",
      action:
        "Pause during Advent today to pray a Hail Mary slowly for your country, your parish, and anyone carrying a hidden burden.",
      prayer:
        "Father of mercies, you preserved the Blessed Virgin Mary from all sin to prepare a worthy dwelling for your Son. Renew our hearts in grace this Advent so we may welcome Christ with joy. Amen.",
    },
    sources: [
      {
        title: "Catechism of the Catholic Church: The Immaculate Conception (CCC 490–494)",
        url: "https://www.vatican.va/archive/ENG0015/__P1K.HTM",
      },
      USCCB_CANON_1246,
    ],
    relatedSaintSlugs: [],
    artwork: {
      src: "/images/holy-days/immaculate-conception.webp",
      srcSet: null,
      width: 708,
      height: 888,
      alt: "AI-generated illustration of the Immaculate Conception showing the Virgin Mary standing on a crescent moon with a halo of twelve stars; artistic interpretation",
      credit: "Saint Discovery",
      license: "AI-generated illustration",
      source: "/editorial-policy",
      generated: true,
      symbolic: false,
    },
    reviewedOn: "2026-12-08",
  },
  {
    slug: "nativity-of-the-lord",
    eventKey: "Christmas",
    title: "Nativity of the Lord (Christmas)",
    shortTitle: "Christmas",
    dateRule: {
      type: "fixed",
      month: 11,
      day: 25,
      traditionalDate: "December 25",
    },
    summary: "The birth of Jesus Christ.",
    usStatus: "Observed (always obligatory)",
    usObligationDetail:
      "Always a Holy Day of Obligation in the United States regardless of the day of the week on which December 25 falls.",
    seoTitle: "Nativity of the Lord (Christmas): Dec 25 Guide",
    seoDescription:
      "Celebrate the Solemnity of the Nativity of the Lord (Christmas) on December 25: the meaning of the Incarnation, U.S. Mass obligation, and prayer.",
    keywords: [
      "nativity of the lord catholic",
      "christmas catholic solemnity",
      "december 25 holy day of obligation",
      "meaning of christmas catholic church",
    ],
    biography: [
      "On December 25, the Church celebrates the Solemnity of the Nativity of the Lord — Christmas — rejoicing in the birth of Jesus Christ in Bethlehem. In the mystery of the Incarnation, the eternal Word of God becomes flesh and dwells among humanity in poverty and humility.",
      "From the earliest centuries in Rome, the Christmas liturgy has unfolded across four distinct Masses — Vigil, Midnight (Night), Dawn, and Day — tracing the fulfillment of the prophets, the shepherds’ song of praise, and Saint John’s proclamation that the true light has come into the world.",
      "In Catholic tradition, Christmas is not a single afternoon but the opening of the Christmas season, inviting believers to adore Christ present in the manger and to bring his peace and mercy to the poor and forgotten.",
    ],
    faqs: [
      {
        question: "When is the Solemnity of the Nativity of the Lord celebrated?",
        answer:
          "Christmas is celebrated every year on December 25, beginning with Vigil Masses on the evening of December 24. In 2026 it falls on Friday, December 25, and in 2027 on Saturday, December 25.",
      },
      {
        question: "Is Christmas always a Holy Day of Obligation in the United States?",
        answer:
          "Yes. Christmas is always a Holy Day of Obligation in the United States, even when December 25 falls on a Saturday or a Monday.",
      },
      {
        question: "What does the Nativity of the Lord celebrate?",
        answer:
          "It celebrates the Incarnation and birth of Jesus Christ, the Son of God, born of the Virgin Mary in Bethlehem for the salvation of the world.",
      },
    ],
    reflection: {
      question:
        "God chose to enter the world in quietness and humility rather than spectacle. How can you make room for that peace in your home today?",
      action:
        "Reach out to someone who may be spending Christmas alone or missing a loved one, and share a sincere word of warmth.",
      prayer:
        "Lord Jesus Christ, eternal Word made flesh, we adore you in the humility of Bethlehem. Fill our homes with your peace and teach us to share your love with the whole world. Amen.",
    },
    sources: [
      {
        title: "Catechism of the Catholic Church: The Mystery of Christmas (CCC 525–526)",
        url: "https://www.vatican.va/archive/ENG0015/__P1L.HTM",
      },
      USCCB_CANON_1246,
    ],
    relatedSaintSlugs: [],
    artwork: {
      src: "/images/holy-days/nativity-of-the-lord.webp",
      srcSet: "/images/holy-days/nativity-of-the-lord-768.webp 768w, /images/holy-days/nativity-of-the-lord.webp 1280w",
      width: 1280,
      height: 1051,
      alt: "Adoration of the Shepherds by Gerard van Honthorst (1622), Wallraf-Richartz Museum",
      credit: "Gerard van Honthorst, Adoration of the Shepherds (1622)",
      license: "Public domain",
      source: "https://commons.wikimedia.org/wiki/File:Gerard_van_Honthorst_-_Adoration_of_the_Shepherds_(1622).jpg",
      generated: false,
      symbolic: false,
    },
    reviewedOn: "2026-12-08",
  },
];

const BY_SLUG = new Map(DAILY_SOLEMNITIES.map((item) => [item.slug, item]));
const BY_EVENT_KEY = new Map(DAILY_SOLEMNITIES.map((item) => [item.eventKey, item]));
const FIXED_BY_KEY = new Map(
  DAILY_SOLEMNITIES.filter(
    (item): item is DailySolemnity & { dateRule: Extract<SolemnityDateRule, { type: "fixed" }> } =>
      item.dateRule.type === "fixed",
  ).map((item) => [item.dateRule.month * 100 + item.dateRule.day, item]),
);

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function isoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

function addDaysUtc(year: number, monthIndex: number, day: number, offsetDays: number): string {
  const date = new Date(Date.UTC(year, monthIndex, day + offsetDays));
  return isoDate(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

/** Gregorian Easter Sunday via the Meeus/Jones/Butcher algorithm (month is 0-indexed). */
export function gregorianEasterSunday(year: number): { month: number; day: number } {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { month, day };
}

function usEpiphanyDate(year: number): string {
  for (let day = 2; day <= 8; day += 1) {
    if (new Date(Date.UTC(year, 0, day)).getUTCDay() === 0) return isoDate(year, 0, day);
  }
  return isoDate(year, 0, 6);
}

/**
 * Returns the U.S. civil date (YYYY-MM-DD) when a solemnity occurs in a given year.
 * Covered years read liturgical-calendar.json directly (respecting Sunday transfers);
 * later years compute the Gregorian U.S. dates mathematically.
 */
export function solemnityDateForYear(solemnity: DailySolemnity, year: number): string {
  if (solemnity.dateRule.type === "fixed") {
    const candidate = isoDate(year, solemnity.dateRule.month, solemnity.dateRule.day);
    const direct = LITURGICAL_DAYS[candidate];
    if (direct?.eventKey === solemnity.eventKey) return candidate;
    if (direct) {
      for (const delta of [1, -1, 2]) {
        const shifted = addDaysUtc(year, solemnity.dateRule.month, solemnity.dateRule.day, delta);
        if (LITURGICAL_DAYS[shifted]?.eventKey === solemnity.eventKey) return shifted;
      }
    }
    return candidate;
  }

  if (solemnity.dateRule.rule === "us-epiphany") {
    for (let day = 2; day <= 8; day += 1) {
      const candidate = isoDate(year, 0, day);
      if (LITURGICAL_DAYS[candidate]?.eventKey === solemnity.eventKey) return candidate;
    }
    return usEpiphanyDate(year);
  }

  const easter = gregorianEasterSunday(year);
  const offset = solemnity.dateRule.rule === "us-ascension" ? 42 : 63;
  return addDaysUtc(year, easter.month, easter.day, offset);
}

export function formatCivilDateLong(civilDate: string): string {
  const [year, month, day] = civilDate.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12)).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** The U.S. liturgical observance can differ from the directory reading. */
export function calendarCelebration(year: number, month: number, day: number) {
  return LITURGICAL_DAYS[isoDate(year, month, day)]?.celebration ?? null;
}

export function getSolemnityBySlug(slug: string): DailySolemnity | undefined {
  return BY_SLUG.get(slug);
}

/**
 * Resolves a fixed-date solemnity for an evergreen calendar day (month is 0-indexed).
 * Movable U.S. feasts (Epiphany, Ascension, Corpus Christi) return null here because
 * their dates change every year.
 */
export function fixedSolemnityForDay(month: number, day: number): DailySolemnity | null {
  return FIXED_BY_KEY.get(month * 100 + day) ?? null;
}

/**
 * Resolves a solemnity that replaces the Saint of the Day on an exact civil date
 * (year, 0-indexed month, day) in the U.S. Roman Rite liturgical calendar.
 */
export function solemnityForCivilDate(
  year: number,
  month: number,
  day: number,
): DailySolemnity | null {
  const iso = isoDate(year, month, day);
  const entry = LITURGICAL_DAYS[iso];
  if (entry) {
    return BY_EVENT_KEY.get(entry.eventKey) ?? null;
  }
  for (const solemnity of DAILY_SOLEMNITIES) {
    if (solemnityDateForYear(solemnity, year) === iso) return solemnity;
  }
  return null;
}

/**
 * Resolves plate artwork for a solemnity: prefers dedicated solemnity artwork
 * (public-domain masterpieces or disclosed AI illustrations), then linked saint
 * artwork (e.g., Guido Reni's St. Joseph), falling back to symbolic artwork only
 * if neither is present.
 */
export function solemnityPlate(solemnity: DailySolemnity): PlateArtwork {
  if (solemnity.artwork) {
    return solemnity.artwork;
  }
  if (solemnity.artworkSaintSlug) {
    return plateFor({ slug: solemnity.artworkSaintSlug, name: solemnity.shortTitle });
  }
  const symbolic = symbolicSaintArtwork(solemnity.title);
  return {
    src: symbolic.src,
    srcSet: null,
    width: null,
    height: null,
    alt: symbolic.alt,
    credit: symbolic.credit,
    license: symbolic.license,
    source: symbolic.source,
    generated: false,
    symbolic: true,
  };
}
