import { Support } from "./Support";
import Link from "next/link";
import { PrivacyChoices } from "@/components/PrivacyChoices";
import { SITE_NAME } from "@/lib/seo";
import { SunCross } from "./Icons";

const columns = {
  Discover: [
    ["Take the quiz", "/quiz"],
    ["Saints directory", "/saints"],
    ["Patron saints", "/patron-saint-of"],
    ["Saint of the day", "/saint-of-day"],
    ["Birthday saint finder", "/birthday-saint"],
    ["Feast calendar", "/saint-of-day/archive"],
  ],
  Guides: [
    ["All resources", "/resources"],
    ["Holy days", "/holy-days"],
    ["Confirmation guide", "/confirmation-saint-guide"],
    ["Guided reading", "/resources/reading"],
    ["Teachers & catechists", "/resources/teachers"],
  ],
  About: [
    ["Our story", "/about"],
    ["Editorial approach", "/editorial-policy"],
    ["Privacy", "/privacy"],
    ["App privacy", "/app-privacy"],
  ],
};

export function SiteFooter() {
  return (
    <footer className="site-footer border-t rule">
      <div className="page-width">
        <div className="footer-grid">
          <div>
            <Link href="/" className="wordmark"><SunCross />{SITE_NAME}</Link>
            <p className="mt-4 max-w-xs text-sm text-ink-2">
              Saint Discovery is an independent project, not an official Church publication. AI
              tools assist with research and writing.
            </p>
            <Support compact />
          </div>
          {Object.entries(columns).map(([label, links]) => (
            <nav key={label} aria-label={label}>
              <p className="label text-gold">{label}</p>
              {links.map(([text, href]) => <Link key={href} href={href} prefetch={false}>{text}</Link>)}
            </nav>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t rule py-5 text-sm text-ink-3">
          <p>© 2026 Saint Discovery</p>
          <PrivacyChoices />
        </div>
      </div>
    </footer>
  );
}
