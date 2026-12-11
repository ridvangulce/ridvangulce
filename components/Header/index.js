import { useTheme } from "next-themes";
import Link from "next/link";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { FiMenu, FiMoon, FiSun, FiX } from "react-icons/fi";
// Local Data
import data from "../../data/portfolio.json";

const SECTIONS = [
  { id: "focus", label: "Focus" },
  { id: "experience", label: "Experience" },
  { id: "work", label: "Work" },
  { id: "stack", label: "Stack" },
];

// handleWorkScroll / handleAboutScroll / isBlog are accepted for the older
// pages that still pass them; navigation now uses plain anchors.
const Header = () => {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [stuck, setStuck] = useState(false);
  const [open, setOpen] = useState(false);

  const onHome = router.pathname === "/";
  const href = (id) => (onHome ? `#${id}` : `/#${id}`);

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
          <a className="brand" aria-label={`${data.resume_name}, home`}>
            <span className="brand-mark">{data.name}</span>
            <span>{data.resume_name}</span>
          </a>
        </Link>

        <nav className="nav-links" aria-label="Primary">
          {SECTIONS.map((s) => (
            <a key={s.id} className="nav-link" href={href(s.id)}>
              {s.label}
            </a>
          ))}
          {data.showBlog && (
            <Link href="/blog">
              <a className="nav-link">Blog</a>
            </Link>
          )}
          {data.showResume && (
            <Link href="/resume">
              <a className="nav-link">Resume</a>
            </Link>
          )}
        </nav>

        <div className="nav-actions">
          {data.darkMode && (
            <button
              type="button"
              className="icon-btn"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label={mounted && isDark ? "Switch to light theme" : "Switch to dark theme"}
            >
              {mounted && isDark ? <FiSun size={17} /> : <FiMoon size={17} />}
            </button>
          )}
          <a className="btn btn-primary btn-sm" href={href("contact")}>
            Contact
          </a>
          <button
            type="button"
            className="icon-btn menu-btn"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <FiX size={18} /> : <FiMenu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="mobile-menu" aria-label="Mobile">
          {SECTIONS.map((s) => (
            <a key={s.id} href={href(s.id)} onClick={() => setOpen(false)}>
              {s.label}
            </a>
          ))}
          {data.showBlog && (
            <Link href="/blog">
              <a onClick={() => setOpen(false)}>Blog</a>
            </Link>
          )}
          {data.showResume && (
            <Link href="/resume">
              <a onClick={() => setOpen(false)}>Resume</a>
            </Link>
          )}
        </nav>
      )}
    </header>
  );
};

export default Header;
