import { useTheme } from "next-themes";
import Link from "next/link";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { FiMenu, FiMoon, FiSun, FiX } from "react-icons/fi";
import { rememberLocale, useContent } from "../../lib/i18n";

const SECTIONS = ["focus", "experience", "work", "stack"];

// handleWorkScroll / handleAboutScroll / isBlog are accepted for the older
// pages that still pass them; navigation now uses plain anchors.
const Header = () => {
  const router = useRouter();
  const { data, t, locale } = useContent();
  const other = locale === "tr" ? "en" : "tr";
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [stuck, setStuck] = useState(false);
  const [open, setOpen] = useState(false);

  const onHome = router.pathname === "/";
  const href = (id) => (onHome ? `#${id}` : `${locale === "tr" ? "/tr" : ""}/#${id}`);

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setStuck(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isDark = resolvedTheme === "dark";

  return (
    <header className={`nav ${stuck || open ? "is-stuck" : ""}`}>
      <div className="wrap nav-inner">
        <Link href="/">
          <a className="brand" aria-label={`${data.resume_name}, ${t.header.home}`}>
            <span className="brand-mark">{data.name}</span>
            <span>{data.resume_name}</span>
          </a>
        </Link>

        <nav className="nav-links" aria-label="Primary">
          {SECTIONS.map((id) => (
            <a key={id} className="nav-link" href={href(id)}>
              {t.nav[id]}
            </a>
          ))}
          {data.showBlog && (
            <Link href="/blog">
              <a className="nav-link">{t.nav.blog}</a>
            </Link>
          )}
          {data.showResume && (
            <Link href="/resume">
              <a className="nav-link">{t.nav.resume}</a>
            </Link>
          )}
        </nav>

        <div className="nav-actions">
          <Link href={router.asPath} locale={other} scroll={false}>
            <a
              className="icon-btn lang-btn"
              lang={other}
              aria-label={t.header.switchLang}
              title={t.header.switchLang}
              onClick={() => rememberLocale(other)}
            >
              {t.header.otherLang}
            </a>
          </Link>
          {data.darkMode && (
            <button
              type="button"
              className="icon-btn"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label={mounted && isDark ? t.header.toLight : t.header.toDark}
            >
              {mounted && isDark ? <FiSun size={17} /> : <FiMoon size={17} />}
            </button>
          )}
          <a className="btn btn-primary btn-sm nav-contact" href={href("contact")}>
            {t.nav.contact}
          </a>
          <button
            type="button"
            className="icon-btn menu-btn"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? t.header.closeMenu : t.header.openMenu}
          >
            {open ? <FiX size={18} /> : <FiMenu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="mobile-menu" aria-label="Mobile">
          {SECTIONS.map((id) => (
            <a key={id} href={href(id)} onClick={() => setOpen(false)}>
              {t.nav[id]}
            </a>
          ))}
          {data.showBlog && (
            <Link href="/blog">
              <a onClick={() => setOpen(false)}>{t.nav.blog}</a>
            </Link>
          )}
          {data.showResume && (
            <Link href="/resume">
              <a onClick={() => setOpen(false)}>{t.nav.resume}</a>
            </Link>
          )}
          <a href={href("contact")} onClick={() => setOpen(false)}>
            {t.nav.contact}
          </a>
        </nav>
      )}
    </header>
  );
};

export default Header;
