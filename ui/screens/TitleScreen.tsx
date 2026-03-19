"use client";

import { useEffect } from "react";

interface TitleScreenProps {
  onNewGame: () => void;
}

export function TitleScreen({ onNewGame }: TitleScreenProps) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        return;
      }
      onNewGame();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onNewGame]);

  return (
    <div
      className="game-screen"
      style={{ cursor: "pointer" }}
      onClick={onNewGame}
    >
      <br />
      <div>Liberal Crime Squad</div>
      <div>Inspired by the 1983 version of Oubliette</div>
      <br />
      <br />
      <br />
      <br />
      <br />
      <div>v3.9 Copyright (C) 2002-4, Tarn Adams</div>
      <div>A Bay 12 Games Production</div>
      <div>www.bay12games.com</div>
      <br />
      <div>v4.07.0 Maintained by the Open Source Community</div>
      <div>sourceforge.net/projects/lcsgame</div>
      <br />
      <div>Web Remake - Liberal Crime Squad</div>
      <br />
      <div>
        Press ESC now to quit. Quitting later causes your progress to be saved.
      </div>
      <br />
      <div>Press any other key to pursue your Liberal Agenda!</div>
    </div>
  );
}
