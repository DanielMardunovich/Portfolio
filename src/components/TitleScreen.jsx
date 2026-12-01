import { useEffect } from "react";
import { asset } from "../town/sheets";

const isFile = url => !/^(https?:|mailto:)/.test(url);

/** Quick links for recruiters, taken from places.js so they stay in sync. */
function quickLinks(places) {
  const byId = id => places.find(p => p.id === id);
  return [
    ...(byId("cv")?.links ?? []),
    ...(byId("linkedin")?.links ?? []),
    ...(byId("contact")?.links ?? []).filter(l => l.url.startsWith("mailto:")),
  ];
}

export default function TitleScreen({ places, onStart, onSkip }) {
  useEffect(() => {
    const onKey = e => {
      if (e.key === "Enter" && e.target === document.body) {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onStart]);

  return (
    <div className="title">
      <div className="title-layout">
        <header className="title-card panel">
          <h1>Daniel Mardunovich</h1>
          <p className="title-sub">Game developer</p>
        </header>

        <div className="title-choices">
          <section className="title-choice panel" aria-labelledby="choice-play">
            <p className="title-kicker">Play</p>
            <h2 id="choice-play">Explore the town</h2>
            <p>Walk around, talk to the townsfolk and visit buildings to discover my projects.</p>
            <button className="btn title-btn" onClick={onStart} autoFocus>
              ▶ Enter the town
            </button>
            <p className="title-help">WASD / arrows or click to walk · E to talk</p>
          </section>

          <section className="title-choice panel" aria-labelledby="choice-skip">
            <p className="title-kicker">Short on time?</p>
            <h2 id="choice-skip">Skip the game</h2>
            <p>See all my projects, about me and contact info on one page.</p>
            <button className="btn btn-primary title-btn" onClick={onSkip}>
              View portfolio →
            </button>
            <div className="title-links">
              {quickLinks(places).map(link => (
                <a
                  key={link.label}
                  className="btn btn-alt"
                  href={isFile(link.url) ? asset(link.url) : link.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
