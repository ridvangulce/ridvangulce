import React, { useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { FiPrinter } from "react-icons/fi";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useContent } from "../lib/i18n";

const toBullets = (bullets) => {
  if (Array.isArray(bullets)) return bullets;
  if (typeof bullets === "string" && bullets.trim()) return bullets.split("\n");
  return [];
};

const Resume = () => {
  const router = useRouter();
  const { data, t, locale } = useContent();
  const { resume, showResume, resume_name } = data;

  useEffect(() => {
    if (!showResume) {
      router.push("/");
    }
  }, [router, showResume]);

  const links = data.socials.filter((s) => !s.link.startsWith("mailto:"));

  return (
    <div className="relative">
      <Head>
        <title>{`${resume_name} | ${t.resume.title}`}</title>
        <meta name="description" content={resume.description} />
        <link rel="icon" href="/images/download-modified.png" />
      </Head>
      <div className="backdrop" aria-hidden="true" />
      <div className="page">
        <Header />
        <main className="wrap">
          <div className="cv-toolbar">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => window.print()}>
              <FiPrinter size={15} /> {t.resume.print}
            </button>
          </div>

          <article className="cv" style={{ marginTop: 16 }}>
            <h1 className="cv-name">{resume_name}</h1>
            <p className="cv-tag">{resume.tagline}</p>
            <div className="cv-contact">
              <span>{data.location}</span>
              <a href={`mailto:${data.email}`}>{data.email}</a>
              {links.map((s) => (
                <a key={s.id} href={s.link} target="_blank" rel="noopener noreferrer">
                  {s.link.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                </a>
              ))}
            </div>

            <section className="cv-section">
              <h2 className="cv-h">{t.resume.summary}</h2>
              <p className="cv-p">{resume.description}</p>
            </section>

            <section className="cv-section">
              <h2 className="cv-h">{t.resume.skills}</h2>
              <div className="stack">
                {data.skills.map((g) => (
                  <div className="stack-row" key={g.group}>
                    <div className="stack-group">{g.group}</div>
                    <div className="cv-p" style={{ marginTop: 0 }}>
                      {g.items.join(", ")}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="cv-section">
              <h2 className="cv-h">{t.resume.experience}</h2>
              <div className="xp">
                {resume.experiences.map((x) => (
                  <div className="xp-row" key={x.id}>
                    <div className="xp-when">{x.dates}</div>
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
                  </div>
                ))}
              </div>
            </section>

            <section className="cv-section">
              <h2 className="cv-h">{t.resume.projects}</h2>
              <div className="xp">
                {data.featured.map((f) => (
                  <div className="xp-row" key={f.id}>
                    <div className="xp-when">{f.stack.join(", ")}</div>
                    <div>
                      <h3 className="xp-role">{f.title}</h3>
                      <p className="cv-p" style={{ marginTop: 6 }}>
                        {f.summary}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="cv-section">
              <h2 className="cv-h">{t.resume.education}</h2>
              <div className="xp">
                <div className="xp-row">
                  <div className="xp-when">{resume.education.universityDate}</div>
                  <div>
                    <h3 className="xp-role">{resume.education.universityPara}</h3>
                    <div className="xp-org">{resume.education.universityName}</div>
                  </div>
                </div>
                <div className="xp-row">
                  <div className="xp-when">{t.resume.languages}</div>
                  <div className="cv-p" style={{ marginTop: 0 }}>
                    {resume.spoken.map((l) => `${l.name} (${l.level.toLocaleLowerCase(locale)})`).join(", ")}
                  </div>
                </div>
              </div>
            </section>
          </article>
        </main>
        <Footer />
      </div>

      {process.env.NODE_ENV === "development" && (
        <Link href="/edit">
          <a className="btn btn-ghost btn-sm dev-edit" style={{ background: "var(--surface)" }}>
            Edit resume
          </a>
        </Link>
      )}
    </div>
  );
};

export default Resume;
