"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/traceleaf-client";
import { absoluteUrl } from "@/lib/seo";
import { drawCard, type CardSaint } from "./card-art";

export function ResultCard({ saint, onDownload, children }: {
  saint: CardSaint; onDownload: () => void; children: React.ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [card, setCard] = useState<{ file: File; href: string } | null>(null);
  const [failed, setFailed] = useState(false);
  const [status, setStatus] = useState("");
  const [manual, setManual] = useState(false);
  const url = absoluteUrl("/quiz/results/" + encodeURIComponent(saint.slug));

  useEffect(() => {
    if (!canvas.current) return;
    let active = true;
    let href: string | undefined;
    // Prepare the image before the tap so sharing retains user activation.
    drawCard(canvas.current, saint).then(file => {
      if (!active) return;
      href = URL.createObjectURL(file);
      setCard({ file, href });
    }).catch(() => {
      if (active) setFailed(true);
    });
    return () => {
      active = false;
      if (href) URL.revokeObjectURL(href);
    };
  }, [saint]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      track("result_link_copy");
      setManual(false);
      setStatus("Result link copied.");
    } catch {
      setManual(true);
      setStatus("Select and copy this public link.");
    }
  }

  const files = card ? [card.file] : [];
  const canShareImage = card && navigator.canShare?.({ files });
  async function share() {
    setStatus("");
    try {
      await navigator.share({
        title: "My saint match",
        text: "I matched with " + saint.name + ". Who will you meet?",
        url,
        ...(canShareImage ? { files } : {}),
      });
      track("result_share");
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setStatus("Sharing is unavailable. Try copying the link.");
    }
  }

  return (
    <section id="share" className="share-section border-t rule" aria-labelledby="share-title">
      <div className="page-width">
        {!failed && (
          <canvas ref={canvas} width={1080} height={1350} role="img"
            aria-label={"My saint match · " + saint.name} />
        )}
        <div>
          <h2 className="display-md" id="share-title">Share your match</h2>
          <p className="mt-3 text-ink-2">Invite a friend to meet {saint.name}. Your quiz answers and spiritual profile stay private.</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {card && typeof navigator.share === "function" && (
              <button className="action" onClick={share}>{canShareImage ? "Share card" : "Share link"}</button>
            )}
            {card && (
              <a className={typeof navigator.share === "function" ? "save-button" : "action"}
                href={card.href} download={card.file.name} onClick={() => { track("result_card_download"); onDownload(); }}>Download card</a>
            )}
            <button className="story-link" onClick={copy}>Copy result link</button>
          </div>
          {failed && <p>Card unavailable. You can still share the link.</p>}
          <p role="status" className="text-sm text-ink-2">{status}</p>
          {manual && <input className="mt-2 w-full border rule p-2" aria-label="Public result link"
            readOnly value={url} onFocus={e => e.currentTarget.select()} />}
          {children}
        </div>
      </div>
    </section>
  );
}
