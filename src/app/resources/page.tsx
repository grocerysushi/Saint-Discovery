import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import materials from "@/data/educator-resources.json";
import { QUIZ_QUESTIONS } from "@/lib/quiz";
import { thumbnailFor } from "@/lib/plate";
import { collectionJsonLd, serializeJsonLd, socialMetadata } from "@/lib/seo";

const title = "Free Catholic Saint Resources";
const description = "Discover your saint, browse feast days, compare saints’ lives and download free Confirmation lessons and printable worksheets.";
const path = "/resources";

export const metadata: Metadata = {
  title, description,
  ...socialMetadata({ title, description, path, image: "/images/sacred-art.webp", imageAlt: "Saint Francis of Assisi by El Greco" }),
};

const portraits = [
  { slug: "augustine-of-hippo", name: "Augustine of Hippo", artist: "Philippe de Champaigne" },
  { slug: "cecilia", name: "Cecilia", artist: "Guercino" },
  { slug: "francis-of-assisi", name: "Francis of Assisi", artist: "El Greco" },
];

const groups = [
  { title: "Find a saint", items: [
    ["/quiz", "Saint quiz", "Choose a preference, then answer " + QUIZ_QUESTIONS.length + " questions.", "list"],
    ["/birthday-saint", "Birthday saint finder", "Meet a saint celebrated on or near your birthday.", "calendar"],
    ["/patron-saint-of", "Patron saints", "Search by cause, occupation or need.", "heart"],
    ["/saints", "Saints directory", "Browse biographies by name or feast month.", "book"],
  ] },
  { title: "Read and reflect", items: [
    ["/saint-of-day", "Saint of the day", "Spend a few minutes with today’s story.", "sun"],
    ["/saint-of-day/archive", "Feast calendar", "Look up commemorations throughout the year.", "calendar"],
    ["/holy-days", "Holy days and solemnities", "Explore important dates in the Church year.", "cross"],
    ["/resources/reading", "Guided reading", "Compare two saints through questions and sources.", "book"],
  ] },
] as const;

const printables = [
  [materials.worksheet, "worksheet"], [materials.lesson, "lesson"],
  [materials.sponsorGuide, "sponsor-guide"], [materials.sourceActivity, "source-activity"],
] as const;

export default function ResourcesPage() {
  return (
    <main id="main" className="resource-hub">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(collectionJsonLd({ name: title, path, description })) }} />
      <header>
        <div className="page-width">
          <div>
            <p className="label text-gold">Free resources</p>
            <h1 className="display-xl">Explore the <em>saints</em></h1>
            <p className="text-xl text-ink-2">Find a patron, follow the feast calendar or prepare a Confirmation lesson. Everything is free, with no sign-up.</p>
            <a className="story-link mt-4" href="#teaching">Jump to teaching materials <Icon name="chevron" size={16} /></a>
          </div>
          <div className="resource-art">
            {portraits.map(person => (
              <Link key={person.slug} href={"/saints/" + person.slug} prefetch={false}
                aria-label={"Read about " + person.name} title={person.name + " · " + person.artist + " · Public domain"}>
                {/* eslint-disable-next-line @next/next/no-img-element -- local thumbnails */}
                <img src={thumbnailFor(person).src} alt={person.name + " by " + person.artist} />
              </Link>
            ))}
          </div>
        </div>
      </header>
      <div className="resource-groups page-width">
        {groups.map(group => (
          <section className="explore" key={group.title}>
            <div className="section-heading"><h2>{group.title}</h2></div>
            {group.items.map(([href, name, note, icon]) => (
              <Link key={href} href={href} prefetch={false}>
                <span className="explore-icon"><Icon name={icon} size={22} /></span>
                <div><h3>{name}</h3><p>{note}</p></div>
                <Icon name="arrow" size={18} />
              </Link>
            ))}
          </section>
        ))}
      </div>
      <section id="teaching" className="bg-night-2 border-t rule">
        <div className="page-width resource-groups">
          <div>
            <p className="label text-gold">For families, teachers and catechists</p>
            <h2 className="display-md mt-4">Teaching materials</h2>
            <p className="mt-4 text-ink-2">Start a 45-minute classroom session or use a printable activity at home. Select a title to read it online.</p>
            <Link className="action mt-6" href="/resources/teachers">Open the teaching guide <Icon name="arrow" size={18} /></Link>
            <Link className="story-link mt-2" href="/confirmation-saint-guide">Choosing a Confirmation saint</Link>
          </div>
          <ul>
            {printables.map(([item, anchor]) => (
              <li key={anchor}>
                <Link href={"/resources/teachers#" + anchor}>{item.title}</Link>
                <a className="story-link" href={"/downloads/educators/" + item.filename} download
                  aria-label={"Download " + item.title + " as a PDF"}>PDF <Icon name="download" size={16} /></a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
