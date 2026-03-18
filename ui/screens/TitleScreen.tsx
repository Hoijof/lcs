"use client";

interface TitleScreenProps {
  onNewGame: () => void;
}

export function TitleScreen({ onNewGame }: TitleScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-green-400 font-mono">
      <h1 className="text-4xl font-bold mb-2 text-white">
        Liberal Crime Squad
      </h1>
      <p className="text-sm mb-12 text-green-600">
        A Political Strategy Game
      </p>
      <div className="flex flex-col gap-4">
        <button
          type="button"
          onClick={onNewGame}
          className="px-8 py-3 border border-green-400 text-green-400 hover:bg-green-400 hover:text-black transition-colors font-mono text-lg"
        >
          New Game
        </button>
        <button
          type="button"
          disabled
          className="px-8 py-3 border border-gray-700 text-gray-700 font-mono text-lg cursor-not-allowed"
        >
          Load Game
        </button>
      </div>
    </div>
  );
}
