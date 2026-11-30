import { useMemo, useState } from "react";
import { GameContext } from "./gameContext";
import { PHASES, TURN } from "./phases";

export function GameProvider({ children }) {
  const [phase, setPhase] = useState(PHASES.TITLE);
  const [turn, setTurn] = useState(TURN.PLAYER);
  const [friendlyUnits, setFriendlyUnits] = useState([]);
  const [enemyUnits, setEnemyUnits] = useState([]);

  const value = useMemo(
    () => ({
      phase,
      setPhase,
      turn,
      setTurn,
      friendlyUnits,
      setFriendlyUnits,
      enemyUnits,
      setEnemyUnits,
    }),
    [phase, turn, friendlyUnits, enemyUnits]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}
