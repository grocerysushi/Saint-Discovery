"use client";

import { Icon } from "./Icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

export const GUIDES = [
  {
    href: "/resources",
    label: "All resources",
    description: "Explore free tools and teaching materials.",
  },
  {
    href: "/birthday-saint",
    label: "Birthday saint finder",
    description: "Meet a saint celebrated on your birthday.",
  },
  {
    href: "/saint-of-day/archive",
    label: "Feast calendar",
    description: "Look up a saint by month and day.",
  },
  {
    href: "/holy-days",
    label: "Holy days & solemnities",
    description: "The 10 universal holy days, 2026–2027 U.S. dates and obligation rules.",
  },
  {
    href: "/resources/reading",
    label: "Guided reading",
    description: "Compare two lives and explore their sources.",
  },
  {
    href: "/confirmation-saint-guide",
    label: "Confirmation guide",
    description: "Choose a saint to walk with you.",
  },
  {
    href: "/resources/teachers",
    label: "Teachers & catechists",
    description: "Free worksheets and lesson resources.",
  },
];

// The panel is 22rem wide, or the viewport minus the page gutter on a phone.
const PANEL_WIDTH = 352;

export function GuidesMenu() {
  const [open, setOpen] = useState(false);
  const [offset, setOffset] = useState(0);
  const panelId = useId();
  const wrapper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const [route, setRoute] = useState(pathname);
  const active = GUIDES.some((guide) => pathname === guide.href || pathname.startsWith(guide.href + "/"));

  // A new route closes the panel, so it never hangs open over the next page.
  if (route !== pathname) {
    setRoute(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      // Tabbing out of the panel closes it. Focus events are unreliable when the
      // window is not focused, so read where focus actually landed on the next tick.
      window.setTimeout(() => {
        if (!wrapper.current?.contains(document.activeElement)) setOpen(false);
      }, 0);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  // Align the panel to the trigger, then keep it inside the viewport so a
  // narrow screen never gains a horizontal scrollbar.
  const toggle = () => {
    const rect = wrapper.current?.getBoundingClientRect();
    if (rect) {
      const width = Math.min(PANEL_WIDTH, window.innerWidth - 40);
      const rightAligned = rect.right - width;
      const clamped = Math.max(8, Math.min(rightAligned, window.innerWidth - width - 8));
      setOffset(clamped - rect.left);
    }
    setOpen((value) => !value);
  };

  return (
    <div ref={wrapper} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
        className={
          "guide-toggle flex items-center gap-1 transition-colors " +
          (active ? "text-gold" : "text-ink-2 hover:text-gold")
        }
      >
        Guides
        <span
          aria-hidden="true"
          className={"transition-transform " + (open ? "rotate-180" : "")}
        >
          <Icon name="chevron" size={15} />
        </span>
      </button>

      {open ? (
        <div
          id={panelId}
          style={{ left: offset }}
          className="absolute top-full z-50 mt-3 max-h-[calc(100dvh-6rem)] overflow-auto rounded-xl w-[min(22rem,calc(100vw-2.5rem))] border rule bg-night p-2 shadow-2xl"
        >
          <p className="label px-4 pt-3 pb-2 text-ink-3">Guides</p>
          <ul>
            {GUIDES.map((guide) => (
              <li key={guide.href}>
                <Link
                  href={guide.href}
                  prefetch={false}
                  aria-current={pathname === guide.href ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className="block border-t rule px-4 py-4 transition-colors hover:bg-night-2"
                >
                  <strong className="font-ui block text-sm text-ink">{guide.label}</strong>
                  <span className="mt-1 block text-sm leading-relaxed text-ink-2">
                    {guide.description}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
