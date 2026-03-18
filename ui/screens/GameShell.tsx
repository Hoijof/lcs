"use client";

import { useState } from "react";
import { TitleScreen } from "@/ui/screens/TitleScreen";
import {
  FounderQuestions,
  type FounderData,
} from "@/ui/screens/FounderQuestions";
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
    store.getState().setGameFlag(result.gameFlag);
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

  // Base mode stub — replaced in P4
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-green-400 font-mono">
      <h1 className="text-2xl text-white mb-4">Base Mode</h1>
      <p className="text-green-600">Full implementation coming in P4.</p>
    </div>
  );
}
