import { useCallback, useRef, useState } from "react";
import Dialog from "./components/Dialog";
import Hud from "./components/Hud";
import InfoPanel from "./components/InfoPanel";
import PortfolioList from "./components/PortfolioList";
import TitleScreen from "./components/TitleScreen";
import TownGame from "./components/TownGame";
import { PLACES } from "./content/places";

export default function App() {
  const [screen, setScreen] = useState("title"); // "title" | "town" | "list"
  const [openId, setOpenId] = useState(null);
  const [detailsId, setDetailsId] = useState(null);
  const townRef = useRef(null);

  const openPlace = PLACES.find(p => p.id === openId) ?? null;
  const detailsPlace = PLACES.find(p => p.id === detailsId) ?? null;
  const closeDialog = useCallback(() => setOpenId(null), []);
  const closeDetails = useCallback(() => setDetailsId(null), []);
  const showDetails = useCallback(id => {
    setOpenId(null);
    setDetailsId(id);
  }, []);
  const start = useCallback(() => setScreen("town"), []);
  const skip = useCallback(() => {
    setOpenId(null);
    setScreen("list");
  }, []);

  const select = id => {
    setOpenId(null);
    townRef.current?.travelTo(id);
  };

  // Your full project pages (moved from the SelfMadeWFC branch).
  const infoPanel = detailsPlace && (
    <InfoPanel key={detailsPlace.id} project={detailsPlace.details} isOpen onClose={closeDetails} />
  );

  if (screen === "list") {
    return (
      <>
        <PortfolioList places={PLACES} onBack={start} onDetails={showDetails} />
        {infoPanel}
      </>
    );
  }

  return (
    <>
      <TownGame
        ref={townRef}
        places={PLACES}
        paused={screen !== "town" || !!openPlace || !!detailsPlace}
        onOpen={setOpenId}
      />
      {screen === "title" && <TitleScreen places={PLACES} onStart={start} onSkip={skip} />}
      {screen === "town" && <Hud places={PLACES} onSelect={select} onSkip={skip} />}
      {openPlace && <Dialog place={openPlace} onClose={closeDialog} onDetails={() => showDetails(openPlace.id)} />}
      {infoPanel}
    </>
  );
}
