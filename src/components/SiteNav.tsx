import { ChevronDown, Github, Menu, Star, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  GITHUB_URL,
  STUDIO_START_URL,
  siteNav,
  type NavItem,
  type NavLink,
} from "../config/nav";
import { formatStarCount, useGitHubStars } from "../hooks/useGitHubStars";
import { useCurrentPath, useHref, useLocale } from "../i18n/LocaleContext";
import { studioCtaUrl, studioNavTag } from "../lib/studio-cta";
import { UI } from "../i18n/ui";
import { GUIDE_PATH, GuideCard } from "../modules/whitepaper/guide.mjs";
import LanguageSwitcher from "./LanguageSwitcher";

function extAttrs(external?: boolean) {
  return external
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};
}

function DropdownLinks({ links }: { links: NavLink[] }) {
  const l = useHref();
  return <>{links.map((child) => {
    const content = <>
      <span className="nav-dd__item-title">{child.label}</span>
      {child.description && <span className="nav-dd__item-desc">{child.description}</span>}
    </>;
    return child.href ? (
      <a key={child.label} className="nav-dd__item" href={child.external ? child.href : l(child.href)} {...extAttrs(child.external)} role="menuitem">{content}</a>
    ) : (
      <span key={child.label} className="nav-dd__item nav-dd__item--pending" aria-disabled="true">{content}</span>
    );
  })}</>;
}

function MobileLinks({ links }: { links: NavLink[] }) {
  const l = useHref();
  return <>{links.map((child) => child.href ? (
    <a key={child.label} href={child.external ? child.href : l(child.href)} {...extAttrs(child.external)} style={{ display: "block", padding: "10px 0", fontSize: 16, color: "var(--ink-dim)" }}>{child.label}</a>
  ) : (
    <span key={child.label} aria-disabled="true" style={{ display: "block", padding: "10px 0", fontSize: 16, color: "var(--ink-muted)" }}>{child.label} · {child.description}</span>
  ))}</>;
}

function NavEntry({ item }: { item: NavItem }) {
  const [open, setOpen] = useState(false);
  const l = useHref();
  const locale = useLocale();
  if (!item.children && !item.groups) {
    return (
      <a className="nav-link" href={item.href ? l(item.href) : undefined} {...extAttrs(item.external)}>
        {item.label}
      </a>
    );
  }
  // Visibility is driven by CSS (:hover / :focus-within); we only mirror that
  // into aria-expanded so assistive tech knows the menu's open/closed state.
  return (
    <div
      className="nav-dd"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false); }}
    >
      <button className="nav-link" type="button" aria-haspopup="menu" aria-expanded={open}>
        {item.label}
        <ChevronDown size={15} />
      </button>
      <div className={`nav-dd__menu${item.groups ? " nav-dd__menu--grouped" : item.featuredGuide ? " nav-dd__menu--resources" : ""}${item.groups?.length === 3 ? " nav-dd__menu--three-col" : ""}`} role="menu">
        {item.groups ? item.groups.map((group) => (
          <div key={group.label} className="nav-dd__group" role="group" aria-label={group.label}>
            <div className="nav-dd__group-label">{group.label}</div>
            <DropdownLinks links={group.links} />
          </div>
        )) : item.featuredGuide ? <>
          <div><DropdownLinks links={item.children ?? []} /></div>
          <GuideCard locale={locale} href={l(GUIDE_PATH)} placement="menu" />
        </> : <DropdownLinks links={item.children ?? []} />}
        {item.footerLinks && <div className="nav-dd__footer-links"><DropdownLinks links={item.footerLinks} /></div>}
      </div>
    </div>
  );
}

export default function SiteNav({ logoSrc = "/logo_dark.svg", controls }: { logoSrc?: string; controls?: ReactNode }) {
  const stars = useGitHubStars();
  const [open, setOpen] = useState(false);
  const locale = useLocale();
  const l = useHref();
  const t = UI[locale].nav;
  const studioHref = studioCtaUrl(STUDIO_START_URL, studioNavTag(useCurrentPath(), "header"), locale);

  return (
    <header className="site-nav">
      <div className="site-nav__inner">
        <a className="site-nav__logo" href={l("/")} aria-label="Datus">
          <img src={logoSrc} alt="Datus" />
        </a>

        <nav className="site-nav__links" aria-label="Primary">
          {siteNav(locale).map((item) => (
            <NavEntry key={item.label} item={item} />
          ))}
        </nav>

        <div className="site-nav__spacer" />

        {controls}

        <LanguageSwitcher />

        <a
          className="nav-ghost-btn"
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Github size={15} />
          <span className="star">
            <Star size={13} fill="currentColor" />
          </span>
          {formatStarCount(stars)}
        </a>

        <a className="btn btn-ghost btn-sm nav-studio-btn" href={studioHref}>
          {UI[locale].common.tryStudio}
        </a>

        <a className="btn btn-primary btn-sm nav-demo-btn" href={l("/book-a-demo/")}>{UI[locale].common.bookDemo}</a>

        <button
          className="site-nav__burger"
          type="button"
          aria-label={t.menu}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && <MobileMenu onClose={() => setOpen(false)} />}
    </header>
  );
}

function MobileMenu({ onClose }: { onClose: () => void }) {
  const locale = useLocale();
  const l = useHref();
  const t = UI[locale].nav;
  const studioHref = studioCtaUrl(STUDIO_START_URL, studioNavTag(useCurrentPath(), "mobile_menu"), locale);
  return (
    <div
      className="site-nav__mobile"
      style={{
        position: "fixed",
        inset: `var(--nav-h) 0 0 0`,
        zIndex: 49,
        background: "rgba(7,11,31,0.97)",
        backdropFilter: "blur(10px)",
        padding: "20px 24px 40px",
        overflowY: "auto",
      }}
      onClick={onClose}
    >
      <div style={{ display: "grid", gap: 6 }}>
        <a className="btn btn-primary btn-lg mobile-demo-btn" href={l("/book-a-demo/")}>{UI[locale].common.bookDemo}</a>
        {siteNav(locale).map((item) =>
          item.children || item.groups ? (
            <div key={item.label} style={{ padding: "10px 0" }}>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 12,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  color: "var(--ink-faint)",
                  marginBottom: 8,
                }}
              >
                {item.label}
              </div>
              {item.groups ? item.groups.map((group) => (
                <div className="mobile-nav__group" key={group.label}>
                  <div className="nav-dd__group-label">{group.label}</div>
                  <MobileLinks links={group.links} />
                </div>
              )) : <MobileLinks links={item.children ?? []} />}
              {item.footerLinks && <div className="mobile-nav__footer"><MobileLinks links={item.footerLinks} /></div>}
              {item.featuredGuide && <GuideCard locale={locale} href={l(GUIDE_PATH)} placement="mobile" />}
            </div>
          ) : (
            <a
              key={item.label}
              href={item.external || !item.href ? item.href : l(item.href)}
              {...extAttrs(item.external)}
              style={{
                padding: "14px 0",
                fontSize: 18,
                fontWeight: 600,
                borderBottom: "1px solid var(--line)",
              }}
            >
              {item.label}
            </a>
          ),
        )}
        <a
          className="btn btn-primary btn-lg"
          href={studioHref}
          style={{ marginTop: 18 }}
        >
          {UI[locale].common.tryStudio}
        </a>
        <LanguageSwitcher className="nav-lang nav-lang--mobile" />
      </div>
    </div>
  );
}
