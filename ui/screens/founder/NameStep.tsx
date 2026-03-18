"use client";

import { useState } from "react";

interface NameStepProps {
  onNext: (data: { givenName: string; surname: string }) => void;
  onBack: () => void;
  initial?: { givenName: string; surname: string };
}

export function NameStep({ onNext, onBack, initial }: NameStepProps) {
  const [givenName, setGivenName] = useState(initial?.givenName ?? "");
  const [surname, setSurname] = useState(initial?.surname ?? "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!givenName.trim()) return;
    onNext({ givenName: givenName.trim(), surname: surname.trim() });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <h2 className="text-xl text-white">What is your name?</h2>
      <div className="flex flex-col gap-2">
        <label htmlFor="givenName" className="text-green-400">
          First Name
        </label>
        <input
          id="givenName"
          type="text"
          value={givenName}
          onChange={(e) => setGivenName(e.target.value)}
          className="bg-black border border-green-400 text-green-400 px-3 py-2 font-mono focus:outline-none focus:border-white"
          maxLength={30}
        />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="surname" className="text-green-400">
          Last Name
        </label>
        <input
          id="surname"
          type="text"
          value={surname}
          onChange={(e) => setSurname(e.target.value)}
          className="bg-black border border-green-400 text-green-400 px-3 py-2 font-mono focus:outline-none focus:border-white"
          maxLength={30}
        />
      </div>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-2 border border-gray-600 text-gray-400 hover:text-white hover:border-white transition-colors font-mono"
        >
          Back
        </button>
        <button
          type="submit"
          className="px-6 py-2 border border-green-400 text-green-400 hover:bg-green-400 hover:text-black transition-colors font-mono"
        >
          Next
        </button>
      </div>
    </form>
  );
}
