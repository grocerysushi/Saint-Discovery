import type { ReactNode } from "react";

// A plain download link. The old site recorded a click here; this app has no
// analytics, so there is nothing to record and nothing to consent to.
export default function EducatorDownload({
  filename,
  children,
}: {
  filename: string;
  children: ReactNode;
}) {
  return (
    <a
      href={"/downloads/educators/" + filename}
      download
      className="label mt-3 inline-block bg-gold px-6 py-4 text-night transition-colors hover:bg-gold-deep"
    >
      {children} <span aria-hidden="true">↓</span>
    </a>
  );
}
