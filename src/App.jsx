import { useCallback, useRef, useState } from "react";
import Dialog from "./components/Dialog";
import Hud from "./components/Hud";
import PortfolioList from "./components/PortfolioList";
import TitleScreen from "./components/TitleScreen";
import TownGame from "./components/TownGame";
import { PLACES } from "./content/places";

export default function App() {
  const [screen, setScreen] = useState("title"); // "title" | "town" | "list"
  const [openId, setOpenId] = useState(null);
  const townRef = useRef(null);

  const openPlace = PLACES.find(p => p.id === openId) ?? null;
  const closeDialog = useCallback(() => setOpenId(null), []);
  const start = useCallback(() => setScreen("town"), []);
  const skip = useCallback(() => {
    setOpenId(null);
    setScreen("list");
  }, []);

  const select = id => {
    setOpenId(null);
    townRef.current?.travelTo(id);
  };

  if (screen === "list") return <PortfolioList places={PLACES} onBack={start} />;

  return (
    <>
      <TownGame ref={townRef} places={PLACES} paused={screen !== "town" || !!openPlace} onOpen={setOpenId} />
      {screen === "title" && <TitleScreen onStart={start} onSkip={skip} />}
      {screen === "town" && <Hud places={PLACES} onSelect={select} onSkip={skip} />}
      {openPlace && <Dialog place={openPlace} onClose={closeDialog} />}
    </>
  );
}
