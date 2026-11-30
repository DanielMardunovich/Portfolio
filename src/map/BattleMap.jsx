import { useCallback, useEffect, useRef, useState } from "react";
import { useGame } from "../game/gameContext";
import { createInitialUnits } from "../game/initialUnits";
import { PHASES, TURN } from "../game/phases";
import { drawFrame, screenToTile } from "./render";
import { TILE_SIZE } from "./tiles";
import { generateMap } from "./wfc";

import "../styles/battleMap.css";

const MAP_WIDTH = 30;
const MAP_HEIGHT = 20;

const asset = path => `${import.meta.env.BASE_URL}${path}`;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** How many tiles fit on screen, capped to the map size. */
function getViewSize() {
  return {
    tilesX: Math.min(Math.ceil(window.innerWidth / TILE_SIZE), MAP_WIDTH),
    tilesY: Math.min(Math.ceil(window.innerHeight / TILE_SIZE), MAP_HEIGHT),
  };
}

/** Sizes the canvas to the view and scales it up to cover the window. */
function fitCanvas(canvas, view) {
  canvas.width = view.tilesX * TILE_SIZE;
  canvas.height = view.tilesY * TILE_SIZE;

  const scale = Math.max(window.innerWidth / canvas.width, window.innerHeight / canvas.height);
  canvas.style.left = "50%";
  canvas.style.top = "50%";
  canvas.style.transformOrigin = "center";
  canvas.style.transform = `translate(-50%, -50%) scale(${scale})`;
}

export default function BattleMap() {
  const { phase, setPhase, setTurn, friendlyUnits, setFriendlyUnits, enemyUnits, setEnemyUnits } =
    useGame();

  const [map, setMap] = useState(null);
  const canvasRef = useRef(null);
  const imagesRef = useRef(null);
  const cameraRef = useRef({ x: 0, y: 0 });
  const viewRef = useRef(getViewSize());
  const cursorRef = useRef({ x: 0, y: 0 });
  const selectedUnitRef = useRef(null);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !map || !imagesRef.current) return;

    drawFrame(canvas.getContext("2d"), {
      images: imagesRef.current,
      map,
      units: [...friendlyUnits, ...enemyUnits],
      cursor: cursorRef.current,
      selected: selectedUnitRef.current,
      cam: cameraRef.current,
      view: viewRef.current,
    });
  }, [map, friendlyUnits, enemyUnits]);

  // Load sprite sheets and generate the map when the intro starts.
  useEffect(() => {
    if (phase !== PHASES.MAP_INTRO) return;

    let cancelled = false;
    let timer;

    Promise.all([loadImage(asset("TileMap/tilemap.png")), loadImage(asset("Units/units.png"))])
      .then(([tileset, units]) => {
        if (cancelled) return;
        imagesRef.current = { tileset, units };
        setMap(generateMap(MAP_WIDTH, MAP_HEIGHT));
        timer = setTimeout(() => setPhase(PHASES.MAP_IDLE), 300);
      })
      .catch(err => console.error("Failed to load map sprites", err));

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [phase, setPhase]);

  // Place units once the map is shown.
  useEffect(() => {
    if (phase !== PHASES.MAP_IDLE) return;

    const { friendly, enemy } = createInitialUnits();
    setTurn(TURN.PLAYER);
    setFriendlyUnits(friendly);
    setEnemyUnits(enemy);
  }, [phase, setTurn, setFriendlyUnits, setEnemyUnits]);

  // Cursor tracking and unit selection.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const onMove = e => {
      cursorRef.current = screenToTile(e, canvas, cameraRef.current);
      redraw();
    };

    const onClick = e => {
      const tile = screenToTile(e, canvas, cameraRef.current);
      selectedUnitRef.current = friendlyUnits.find(u => u.x === tile.x && u.y === tile.y) ?? null;
      redraw();
    };

    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("click", onClick);
    return () => {
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("click", onClick);
    };
  }, [friendlyUnits, redraw]);

  // Fit to the window and redraw whenever the window or the scene changes.
  useEffect(() => {
    const onResize = () => {
      viewRef.current = getViewSize();
      fitCanvas(canvasRef.current, viewRef.current);
      redraw();
    };

    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [redraw]);

  return <canvas ref={canvasRef} className={`battle-map ${phase}`} />;
}
