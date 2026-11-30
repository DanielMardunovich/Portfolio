import { useEffect, useRef } from "react";
import { asset } from "../town/sheets";

const CLOSE_KEYS = new Set(["Escape", "e", "E"]);

/** Speech box shown when talking to an NPC or entering a building. */
export default function Dialog({ place, onClose, onDetails }) {
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = e => {
      if (CLOSE_KEYS.has(e.key)) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const isBuilding = place.kind === "building";

  return (
    <div className="dialog panel" role="dialog" aria-modal="false" aria-labelledby="dialog-title">
      {place.image && <img className={`dialog-img${place.pixelIcon ? " is-pixel" : ""}`} src={asset(place.image)} alt="" />}
      <div className="dialog-body">
        <p className="dialog-kicker">
          {isBuilding ? "Building" : "NPC"} · {place.tagline}
        </p>
        <h2 id="dialog-title">{place.name}</h2>
        <p className="dialog-text">{isBuilding ? place.text : `“${place.text}”`}</p>
        <div className="dialog-actions">
          {place.details && (
            <button className="btn btn-primary" onClick={onDetails}>
              {place.group === "about" ? "More about me" : "Open project page"}
            </button>
          )}
          {place.links.map(link => (
            <a key={link.label} className="btn" href={link.url} target="_blank" rel="noreferrer">
              {link.label}
            </a>
          ))}
          <button ref={closeRef} className="btn btn-alt" onClick={onClose}>
            Close <kbd>Esc</kbd>
          </button>
        </div>
      </div>
    </div>
  );
}
