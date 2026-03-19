"use client";

import { useState, useRef, useEffect } from "react";

const DEFAULT_SLOGAN = "We need a slogan!";

interface SloganStepProps {
  onNext: (data: { slogan: string }) => void;
  onBack: () => void;
}

export function SloganStep({ onNext, onBack }: SloganStepProps) {
  const [slogan, setSlogan] = useState(DEFAULT_SLOGAN);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onNext({ slogan: slogan.trim() || DEFAULT_SLOGAN });
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ textAlign: "center", marginBottom: "16px" }}>
        FREE SPEECH: the Liberal Slogan
      </div>
      <br />
      <div>
        {"SLOGAN: "}
        <input
          ref={inputRef}
          type="text"
          value={slogan}
          onChange={(e) => setSlogan(e.target.value)}
          className="game-input"
          style={{ width: "400px" }}
          maxLength={80}
        />
      </div>
      <br />
      <br />
      <div style={{ textAlign: "center", color: "gray" }}>
        Press ENTER to start the game...
      </div>
      <div
        style={{
          textAlign: "center",
          color: "gray",
          marginTop: "8px",
          cursor: "pointer",
        }}
        onClick={onBack}
      >
        Press ESC to go back
      </div>
    </form>
  );
}
