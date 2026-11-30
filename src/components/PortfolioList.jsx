import { GROUP_LABELS } from "../content/places";
import { asset } from "../town/sheets";

const ORDER = ["project", "about", "contact", "cv"];

/** Plain, scannable version of the site for people who don't want to play. */
export default function PortfolioList({ places, onBack, onDetails }) {
  return (
    <main className="list">
      <header className="list-header">
        <div>
          <h1>Daniel Mardunovich</h1>
          <p className="title-sub">Game developer</p>
        </div>
        <button className="btn" onClick={onBack}>
          ▶ Back to the town
        </button>
      </header>

      {ORDER.map(group => {
        const items = places.filter(p => p.group === group);
        if (!items.length) return null;
        return (
          <section key={group} className="list-section">
            <h2>{GROUP_LABELS[group]}</h2>
            <div className={`list-grid${group === "project" ? " is-projects" : ""}`}>
              {items.map(p => (
                <article key={p.id} className="card panel">
                  {p.image && <img className={`card-img${p.pixelIcon ? " is-pixel" : ""}`} src={asset(p.image)} alt="" loading="lazy" />}
                  <div className="card-body">
                    <h3>{p.name}</h3>
                    <p>{p.text}</p>
                    {(p.links.length > 0 || p.details) && (
                      <div className="dialog-actions">
                        {p.details && (
                          <button className="btn btn-primary" onClick={() => onDetails(p.id)}>
                            {p.group === "about" ? "More about me" : "Open project page"}
                          </button>
                        )}
                        {p.links.map(link => (
                          <a key={link.label} className="btn" href={link.url} target="_blank" rel="noreferrer">
                            {link.label}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}
