"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { GUIDES, GuidesMenu } from "./GuidesMenu";
import { SavedSaints } from "./SavedSaints";
import { Icon, SunCross } from "./Icons";

const links = [
  { href: "/saints", label: "Saints directory" },
  { href: "/patron-saint-of", label: "Patron saints" },
  { href: "/saint-of-day", label: "Saint of the day" },
];

const shortcuts = [
  { label: "Home", href: "/", icon: "home" },
  { label: "Quiz", href: "/quiz", icon: "list" },
  { label: "Today", href: "/saint-of-day", icon: "sun" },
  { label: "Explore", href: "/resources", icon: "compass" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const saved = useRef<HTMLDialogElement>(null);
  const menu = useRef<HTMLDialogElement>(null);

  function navLink({ href, label }: typeof links[number]) {
    const active = pathname === href ||
      (href !== "/resources" && href !== "/saint-of-day" && pathname.startsWith(href + "/"));
    return (
      <Link key={href} href={href} aria-current={active ? "page" : undefined}
        prefetch={false} onClick={() => menu.current?.close()}>
        {label}
      </Link>
    );
  }

  return (
    <>
      <header className="site-header">
        <div className="masthead">
          <Link href="/" className="wordmark">
            <SunCross />Saint Discovery
          </Link>
          <nav className="desktop-links" aria-label="Primary">
            {links.map(navLink)}
            <GuidesMenu />
          </nav>
          <div className="header-actions">
            <SavedSaints dialog={saved} />
            <Link className="action" href="/quiz">Take the quiz <Icon name="arrow" size={17} /></Link>
            <button className="icon-action menu-trigger" onClick={() => menu.current?.showModal()}
              aria-label="Open menu" aria-haspopup="dialog">
              <Icon name="menu" size={24} />
            </button>
          </div>
          <dialog ref={menu} aria-label="Site menu" className="mobile-menu">
            <div className="flex items-center justify-between">
              <span className="wordmark"><SunCross />Saint Discovery</span>
              <button className="icon-action" aria-label="Close menu" onClick={() => menu.current?.close()}>
                <Icon name="close" size={24} />
              </button>
            </div>
            <nav aria-label="Mobile">
              {links.map(navLink)}
              <p className="label mt-6 mb-2 text-gold">Guides</p>
              {GUIDES.map(navLink)}
              {navLink({ href: "/about", label: "About Saint Discovery" })}
            </nav>
            <Link className="action" href="/quiz" onClick={() => menu.current?.close()}>Take the quiz <Icon name="arrow" /></Link>
          </dialog>
        </div>
      </header>
      <nav className="bottom-nav" aria-label="Quick navigation">
        {shortcuts.map(({ label, href, icon }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href + "/"));
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined} prefetch={false}>
              <Icon name={icon} size={21} />{label}
            </Link>
          );
        })}
        <button type="button" aria-haspopup="dialog" onClick={() => saved.current?.showModal()}>
          <Icon name="bookmark" size={21} />Saved
        </button>
      </nav>
    </>
  );
}
