import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { PLAYER_SPRITE } from "../content/places";
import { createEngine } from "../town/engine";
import { loadSheets } from "../town/sheets";
import { buildTown } from "../town/townMap";

const TOWN = buildTown();

/**
 * The playable town canvas plus the floating name labels.
 * Parent controls `paused` and gets `travelTo(id)` through `ref`.
 */
export default function TownGame({ ref, places, paused, onOpen }) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const labelRefs = useRef(new Map());
  const pausedRef = useRef(paused);
  const onOpenRef = useRef(onOpen);
  const [nearId, setNearId] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    onOpenRef.current = onOpen;
  }, [onOpen]);

  useImperativeHandle(ref, () => ({ travelTo: id => engineRef.current?.travelTo(id) }), []);

  useEffect(() => {
    let cancelled = false;

    const images = places.filter(p => p.spriteImage).map(p => p.spriteImage);
    if (typeof PLAYER_SPRITE === "string") images.push(PLAYER_SPRITE);
    loadSheets(images)
      .then(sheets => {
        if (cancelled) return;
        const engine = createEngine({
          canvas: canvasRef.current,
          map: TOWN,
          sheets,
          places,
          playerSprite: PLAYER_SPRITE,
          onOpen: place => onOpenRef.current(place.id),
          onNearChange: place => setNearId(place?.id ?? null),
          onFrame: ({ camera, scale, places: resolved }) => {
            for (const p of resolved) {
              const el = labelRefs.current.get(p.id);
              if (!el) continue;
              const x = (p.anchor.x - camera.x) * scale;
              const y = (p.anchor.y - camera.y) * scale;
              el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
            }
          },
        });
        engine.setPaused(pausedRef.current);
        engineRef.current = engine;
      })
      .catch(err => !cancelled && setError(err.message));

    return () => {
      cancelled = true;
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, [places]);

  useEffect(() => {
    pausedRef.current = paused;
    engineRef.current?.setPaused(paused);
  }, [paused]);

  return (
    <div className="town" aria-label="Interactive town map">
      <canvas ref={canvasRef} className="town-canvas" />
      {places.map(p => (
        <div
          key={p.id}
          ref={el => {
            if (el) labelRefs.current.set(p.id, el);
            else labelRefs.current.delete(p.id);
          }}
          className={`town-label${p.id === nearId ? " is-near" : ""}`}
          aria-hidden="true"
        >
          {p.name}
          {p.id === nearId && !paused && <kbd>E</kbd>}
        </div>
      ))}
      {error && <p className="town-error">Couldn't load the town: {error}</p>}
    </div>
  );
}
