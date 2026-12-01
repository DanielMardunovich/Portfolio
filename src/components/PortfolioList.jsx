import { asset } from "../town/sheets";

const isExternal = url => /^(https?:|mailto:)/.test(url);
const href = url => (isExternal(url) ? url : asset(url));

function Links({ links, onDetails, detailsLabel }) {
  if (!links.length && !onDetails) return null;
  return (
    <div className="dialog-actions">
      {onDetails && (
        <button className="btn btn-primary" onClick={onDetails}>
          {detailsLabel}
        </button>
      )}
      {links.map(link => (
        <a key={link.label} className="btn btn-alt" href={href(link.url)} target="_blank" rel="noreferrer">
          {link.label}
        </a>
      ))}
    </div>
  );
}

/** One row per contact link, deduplicated by URL, with the place's pixel icon. */
function contactRows(places) {
  const seen = new Set();
  const rows = [];
  // Social places first so a shared link (e.g. LinkedIn on the Post Office)
  // is listed under its own name and icon.
  const contacts = places.filter(p => p.group === "contact").sort((a, b) => !a.image - !b.image);
  for (const p of contacts) {
    for (const link of p.links) {
      if (seen.has(link.url)) continue;
      seen.add(link.url);
      const isMail = link.url.startsWith("mailto:");
      rows.push({
        key: link.url,
        name: isMail ? "Email" : p.name,
        detail: isMail
          ? link.url.slice("mailto:".length)
          : link.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
        icon: isMail ? "Icons/GmailPixel.png" : p.image,
        url: link.url,
      });
    }
  }
  // Email first: it's what recruiters usually want.
  return rows.sort((a, b) => (b.name === "Email") - (a.name === "Email"));
}

/** Plain, scannable version of the site for people who don't want to play. */
export default function PortfolioList({ places, onBack, onDetails }) {
  const projects = places.filter(p => p.group === "project");
  const about = places.find(p => p.group === "about");
  const cv = places.find(p => p.group === "cv");
  const contacts = contactRows(places);

  return (
    <main className="list">
      <header className="list-header panel">
        <div>
          <h1>Daniel Mardunovich</h1>
          <p className="title-sub">Game developer</p>
        </div>
        <div className="list-header-actions">
          {cv?.links.map(link => (
            <a key={link.label} className="btn btn-alt" href={href(link.url)} target="_blank" rel="noreferrer">
              {link.label}
            </a>
          ))}
          <button className="btn" onClick={onBack}>
            ▶ Back to the town
          </button>
        </div>
      </header>

      <div className="list-layout">
        <section className="list-projects" aria-label="Projects">
          <div className="list-grid">
            {projects.map(p => {
              const open = p.details ? () => onDetails(p.id) : null;
              const content = (
                <>
                  {p.image && <img className="card-img" src={asset(p.image)} alt="" loading="lazy" />}
                  <span className="card-text">
                    <span className="card-title">{p.name}</span>
                    <span className="card-desc">{p.text}</span>
                  </span>
                </>
              );
              return (
                <article key={p.id} className={`card panel${open ? " is-clickable" : ""}`}>
                  {/* The whole card opens the project page; Play stays a separate link. */}
                  {open ? (
                    <button className="card-main" onClick={open} aria-label={`Open ${p.name} project page`}>
                      {content}
                    </button>
                  ) : (
                    <div className="card-main">{content}</div>
                  )}
                  <div className="card-actions">
                    <Links links={p.links} onDetails={open} detailsLabel="Project page" />
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <aside className="list-side">
          {about && (
            <section className="side-card panel" aria-labelledby="list-about-title">
              <h2 id="list-about-title">About me</h2>
              <div className="side-about">
                {about.image && (
                  <img
                    className={`side-avatar${about.pixelIcon ? " is-pixel" : ""}`}
                    src={asset(about.image)}
                    alt=""
                  />
                )}
                <p>{about.text}</p>
              </div>
              <Links
                links={about.links}
                onDetails={about.details ? () => onDetails(about.id) : null}
                detailsLabel="More about me"
              />
            </section>
          )}

          {contacts.length > 0 && (
            <section className="side-card panel" aria-labelledby="list-contact-title">
              <h2 id="list-contact-title">Contact</h2>
              <ul className="contact-list">
                {contacts.map(c => (
                  <li key={c.key}>
                    <a href={href(c.url)} target="_blank" rel="noreferrer">
                      {c.icon && <img src={asset(c.icon)} alt="" />}
                      <span className="contact-name">{c.name}</span>
                      <span className="contact-detail">{c.detail}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </main>
  );
}
