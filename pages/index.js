import { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { FiArrowRight, FiArrowUpRight, FiGithub, FiLinkedin, FiMail, FiMapPin } from "react-icons/fi";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Reveal from "../components/Reveal";
import { IncidentAlert, PipelineCard, ShiftGame, useShiftGame } from "../components/OnCall";

import { useContent } from "../lib/i18n";

const SITE_URL = "https://ridvangulce.vercel.app";

const INITIAL_SITES = 12;

const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch (e) {
    return url;
  }
};

const socialIcon = (title) => {
  const t = title.toLowerCase();
  if (t.includes("git")) return <FiGithub size={15} />;
  if (t.includes("linked")) return <FiLinkedin size={15} />;
  return <FiMail size={15} />;
};

const toBullets = (bullets) => {
  if (Array.isArray(bullets)) return bullets;
  if (typeof bullets === "string" && bullets.trim()) return bullets.split("\n");
  return [];
};

export default function Home() {
  const { data, t } = useContent();
  const [showAll, setShowAll] = useState(false);
  const game = useShiftGame();
  const sites = showAll ? data.projects : data.projects.slice(0, INITIAL_SITES);

  const { hero, resume } = data;
  const description = data.aboutpara;

  return (
    <div className="relative">
      <Head>
        <title>{`${data.resume_name} | ${data.role}`}</title>
        <meta name="description" content={description} />
        <meta property="og:title" content={`${data.resume_name} | ${data.role}`} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <link rel="icon" href="/images/download-modified.png" />
        <link rel="alternate" hrefLang="en" href={`${SITE_URL}/`} />
        <link rel="alternate" hrefLang="tr" href={`${SITE_URL}/tr`} />
      </Head>

      <div className="backdrop" aria-hidden="true" />

      <div className="page">
        <Header />

        <main>
          {/* Hero */}
          <section className="wrap hero">
            <div>
              <div className="status rise">
                <span className="status-dot" />
                {hero.status}
              </div>
              <h1 className="hero-title rise rise-1">
                {hero.titleLead} <span className="accent">{hero.titleAccent}</span>
              </h1>
              <p className="hero-intro rise rise-2">{hero.intro}</p>
              <div className="hero-cta rise rise-3">
                <a className="btn btn-primary" href="#contact">
                  {t.hero.contact} <FiArrowRight className="arrow" size={16} />
                </a>
                {data.showResume && (
                  <Link href="/resume">
                    <a className="btn btn-ghost">{t.hero.resume}</a>
                  </Link>
                )}
              </div>
              <div className="hero-meta rise rise-4">
                <span className="inline-flex items-center gap-1.5">
                  <FiMapPin size={15} /> {data.location}
                </span>
                {data.socials
                  .filter((s) => !s.link.startsWith("mailto:"))
                  .map((s) => (
                    <a key={s.id} href={s.link} target="_blank" rel="noopener noreferrer">
                      {socialIcon(s.title)} {s.title}
                    </a>
                  ))}
              </div>
            </div>
            <div className="rise rise-3">
              <PipelineCard onPlay={game.play} incident={game.incident} />
            </div>
          </section>

          {/* Stats */}
          <section className="wrap" aria-label={t.stats.label}>
            <Reveal className="stats">
              {data.stats.map((s) => (
                <div className="stat" key={s.label}>
                  <div className="stat-num">{s.number}</div>
                  <div className="stat-label">{s.label}</div>
                  <div className="stat-desc">{s.description}</div>
                </div>
              ))}
            </Reveal>
          </section>

          {/* Focus */}
          <section className="wrap section" id="focus">
            <Reveal className="section-head">
              <span className="eyebrow">{t.focus.eyebrow}</span>
              <h2 className="section-title">{t.focus.title}</h2>
              <p className="section-lede">{data.focusLede || data.aboutpara}</p>
            </Reveal>
            <Reveal className="focus-grid">
              {data.services.map((s, i) => (
                <article className="focus-card" key={s.id}>
                  <span className="focus-idx">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{s.title}</h3>
                  <p>{s.description}</p>
                </article>
              ))}
            </Reveal>
          </section>

          {/* Experience */}
          <section className="wrap section" id="experience">
            <Reveal className="section-head">
              <span className="eyebrow">{t.experience.eyebrow}</span>
              <h2 className="section-title">{t.experience.title}</h2>
            </Reveal>
            <div className="xp">
              {resume.experiences.map((x, i) => (
                <Reveal className="xp-row" key={x.id}>
                  <div>
                    <div className="xp-when">{x.dates}</div>
                    {i === 0 && /present|günümüz/i.test(x.dates) && (
                      <span className="xp-current">{t.experience.current}</span>
                    )}
                  </div>
                  <div>
                    <h3 className="xp-role">{x.position}</h3>
                    <div className="xp-org">
                      {[x.company, x.location, x.type].filter(Boolean).join(" · ")}
                    </div>
                    <ul className="xp-list">
                      {toBullets(x.bullets).map((b, j) => (
                        <li key={j}>{b}</li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>

          {/* Work */}
          <section className="wrap section" id="work">
            <Reveal className="section-head">
              <span className="eyebrow">{t.work.eyebrow}</span>
              <h2 className="section-title">{t.work.title}</h2>
            </Reveal>
            <div className="feat-grid">
              {data.featured.map((f, i) => (
                <Reveal as="article" className="feat" key={f.id} delay={i * 80}>
                  <div className="feat-body">
                    <h3>{f.title}</h3>
                    <p>{f.summary}</p>
                    <div className="tags">
                      {f.stack.map((t) => (
                        <span className="tag" key={t}>
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="feat-links">
                      {f.links.map((l) => (
                        <a
                          key={l.url}
                          className="text-link"
                          href={l.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {l.label} <FiArrowUpRight size={14} />
                        </a>
                      ))}
                    </div>
                  </div>
                  {f.snippet && (
                    <div className="snippet">
                      <div className="snippet-title">{f.snippetTitle}</div>
                      <pre>
                        <code>{f.snippet}</code>
                      </pre>
                    </div>
                  )}
                </Reveal>
              ))}
            </div>

            <Reveal className="section-head" style={{ marginTop: 72 }}>
              <h2 className="section-title">{t.work.sitesTitle}</h2>
              <p className="section-lede">{t.work.sitesLede}</p>
            </Reveal>
            <Reveal as="ul" className="sites">
              {sites.map((p, i) => (
                <li key={p.id}>
                  <a className="site-row" href={p.url} target="_blank" rel="noopener noreferrer">
                    <span className="site-idx">{String(i + 1).padStart(2, "0")}</span>
                    <span className="site-name">{p.title}</span>
                    <span className="site-host">{hostOf(p.url)}</span>
                    <FiArrowUpRight className="site-go" size={18} />
                    {p.imageSrc && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img className="site-peek" src={p.imageSrc} alt="" loading="lazy" />
                    )}
                  </a>
                </li>
              ))}
            </Reveal>
            {data.projects.length > INITIAL_SITES && (
              <div className="work-more">
                <button
                  type="button"
                  className="btn btn-ghost"
                  aria-expanded={showAll}
                  onClick={() => setShowAll((v) => !v)}
                >
                  {showAll ? t.work.showFewer : t.work.showAll(data.projects.length)}
                </button>
              </div>
            )}
          </section>

          {/* Stack */}
          <section className="wrap section" id="stack">
            <Reveal className="section-head">
              <span className="eyebrow">{t.stack.eyebrow}</span>
              <h2 className="section-title">{t.stack.title}</h2>
            </Reveal>
            <Reveal className="stack">
              {data.skills.map((g) => (
                <div className="stack-row" key={g.group}>
                  <div className="stack-group">{g.group}</div>
                  <div className="stack-items">
                    {g.items.map((it) => (
                      <span className="pill" key={it}>
                        {it}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </Reveal>
            <Reveal className="duo">
              <div className="card">
                <div className="card-label">{t.stack.education}</div>
                <h3>{resume.education.universityPara}</h3>
                <p>{resume.education.universityName}</p>
                <p className="mono" style={{ fontSize: 13, marginTop: 6 }}>
                  {resume.education.universityDate}
                </p>
              </div>
              <div className="card">
                <div className="card-label">{t.stack.languages}</div>
                <div style={{ marginTop: 8 }}>
                  {resume.spoken.map((l) => (
                    <div className="lang-row" key={l.name}>
                      <span>{l.name}</span>
                      <span>{l.level}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </section>

          {/* Contact */}
          <section className="wrap" id="contact">
            <Reveal className="contact">
              <span className="eyebrow">{t.contact.eyebrow}</span>
              <h2 className="contact-title">{t.contact.title}</h2>
              <div>
                <a className="contact-mail" href={`mailto:${data.email}`}>
                  {data.email}
                </a>
              </div>
              <div className="contact-actions">
                {data.socials
                  .filter((s) => !s.link.startsWith("mailto:"))
                  .map((s) => (
                    <a
                      key={s.id}
                      className="btn btn-ghost"
                      href={s.link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {socialIcon(s.title)} {s.title}
                    </a>
                  ))}
                {data.showResume && (
                  <Link href="/resume">
                    <a className="btn btn-ghost">{t.contact.resume}</a>
                  </Link>
                )}
              </div>
            </Reveal>
          </section>
        </main>

        <Footer />
      </div>

      {game.alert && <IncidentAlert onAccept={game.play} onDismiss={game.dismiss} />}
      {game.open && <ShiftGame onClose={game.close} onSolved={game.solved} />}

      {/* This button should not go into production */}
      {process.env.NODE_ENV === "development" && (
        <Link href="/edit">
          <a className="btn btn-ghost btn-sm dev-edit" style={{ background: "var(--surface)" }}>
            Edit data
          </a>
        </Link>
      )}
    </div>
  );
}
