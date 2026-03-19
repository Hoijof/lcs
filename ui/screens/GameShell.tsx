"use client";

import { useState } from "react";
import { TitleScreen } from "@/ui/screens/TitleScreen";
import {
  FounderQuestions,
  type FounderData,
} from "@/ui/screens/FounderQuestions";
import { BaseMode } from "@/ui/screens/BaseMode";
import { initializeGame } from "@/engine/factories/founderFactory";
import { resetGameStore } from "@/lib/store";

type Screen = "title" | "founder" | "base";

export function GameShell() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("title");

  function handleNewGame() {
    setCurrentScreen("founder");
  }

  function handleFounderComplete(data: FounderData) {
    const result = initializeGame({ ...data, seed: Date.now() });
    const store = resetGameStore(result.seed);
    store.getState().initGame(result);
    setCurrentScreen("base");
  }

  function handleCancel() {
    setCurrentScreen("title");
  }

  if (currentScreen === "title") {
    return <TitleScreen onNewGame={handleNewGame} />;
  }

  if (currentScreen === "founder") {
    return (
      <FounderQuestions
        onComplete={handleFounderComplete}
        onCancel={handleCancel}
      />
    );
  }

  return <BaseMode />;
}
