import { Icon } from "./Icons";

export const supportUrl = "https://ko-fi.com/saintquiz";

export function Support({ compact = false }: { compact?: boolean }) {
  const link = (
    <a className={compact ? "story-link mt-3" : "action"}
      href={supportUrl} target="_blank" rel="noopener noreferrer">
      {compact && <Icon name="heart" size={16} />}
      {compact ? "Support us on Ko-fi" : "Give once or monthly"}
      <span className="sr-only"> (opens Ko-fi in a new tab)</span>
    </a>
  );
  if (compact) return link;
  return (
    <section className="support-band" id="support" aria-labelledby="support-title">
      <div className="page-width">
        <div>
          <p className="label text-gold"><Icon name="heart" size={17} /> Voluntary support</p>
          <h2 className="display-md" id="support-title">Help keep Saint Discovery free</h2>
          <p className="text-ink-2">If a saint’s story meant something to you, a tip helps cover hosting and research.
            Every story, quiz and resource stays free for everyone.</p>
        </div>
        <div className="support-options">
          {link}
          <p>Choose your amount and frequency on Ko-fi.</p>
        </div>
      </div>
    </section>
  );
}
