import { useEffect, useRef, useState } from "react";

/** Always-visible menu so recruiters can jump straight to anything. */
export default function Hud({ places, onSelect, onSkip }) {
  const [projectsOpen, setProjectsOpen] = useState(false);
  const menuRef = useRef(null);

  const projects = places.filter(p => p.group === "project");
  const first = group => places.find(p => p.group === group);

  useEffect(() => {
    if (!projectsOpen) return;
    const close = e => {
      if (!menuRef.current?.contains(e.target)) setProjectsOpen(false);
    };
    const onKey = e => e.key === "Escape" && setProjectsOpen(false);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [projectsOpen]);

  const go = id => {
    setProjectsOpen(false);
    onSelect(id);
  };

  return (
    <nav className="hud panel" aria-label="Portfolio">
      <div className="hud-menu" ref={menuRef}>
        <button
          className={`hud-btn${projectsOpen ? " is-active" : ""}`}
          aria-expanded={projectsOpen}
          aria-haspopup="true"
          onClick={() => setProjectsOpen(o => !o)}
        >
          Projects ▾
        </button>
        {projectsOpen && (
          <ul className="hud-dropdown panel">
            {projects.map(p => (
              <li key={p.id}>
                <button className="hud-btn" onClick={() => go(p.id)}>
                  {p.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {["about", "contact", "cv"].map(group => {
        const place = first(group);
        if (!place) return null;
        return (
          <button key={group} className="hud-btn" onClick={() => go(place.id)}>
            {{ about: "About", contact: "Contact", cv: "CV" }[group]}
          </button>
        );
      })}
      <button className="hud-btn hud-skip" onClick={onSkip}>
        Skip<span className="hud-skip-long"> game</span> →
      </button>
    </nav>
  );
}
