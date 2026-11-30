import { useEffect } from "react";

export default function TitleScreen({ onStart, onSkip }) {
  useEffect(() => {
    const onKey = e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onStart]);

  return (
    <div className="title">
      <div className="title-card panel">
        <h1>Daniel Mardunovich</h1>
        <p className="title-sub">Game developer</p>
        <button className="btn title-start" onClick={onStart} autoFocus>
          ▶ Enter the town
        </button>
        <button className="link-btn" onClick={onSkip}>
          Skip the game, show me the portfolio
        </button>
        <p className="title-help">WASD / arrows or click to walk · E to talk</p>
      </div>
    </div>
  );
}
