"use client";

import { useState, useEffect, useCallback } from "react";

interface NameStepProps {
  onNext: (data: { givenName: string; surname: string }) => void;
  onBack: () => void;
  initial?: { givenName: string; surname: string };
}

const MALE_NAMES = [
  "Ryan",
  "Sergio",
  "Bill",
  "James",
  "Marty",
  "Angel",
  "Pat",
  "Toshiro",
  "Yan-ping",
  "Tetsuo",
  "Akira",
  "Jimmy",
  "Carlos",
  "William",
  "Manuel",
  "Douglas",
  "Steven",
  "Howard",
  "Donald",
  "Barry",
  "Thomas",
  "Derek",
  "Gary",
  "Archie",
  "Ned",
  "Randy",
  "Taylor",
  "Kim",
  "Roger",
  "Raymond",
  "Harvey",
  "Robert",
  "Michael",
  "Aaron",
  "George",
  "Noel",
  "Lex",
  "Chuck",
  "Charlie",
  "Charles",
  "Malcolm",
  "Martin",
  "Sean",
  "Raven",
  "Wolf",
  "Miguel",
  "Pablo",
  "Paul",
  "Jesus",
  "Ali",
  "Bruce",
  "Dick",
  "Phillip",
  "Kirk",
  "Kurt",
  "John",
  "Alexander",
  "David",
  "Beau",
  "Christopher",
  "Matthew",
  "Joseph",
  "Daniel",
  "Kennedy",
  "Jonathan",
  "Adam",
  "Justin",
];

const LAST_NAMES = [
  "King",
  "Lewis",
  "Black",
  "White",
  "Ames",
  "Warner",
  "Simpson",
  "Parker",
  "Suave",
  "Mifune",
  "Gu",
  "Bolger",
  "Ross",
  "Ramirez",
  "Johnson",
  "Buchanan",
  "Adamson",
  "Hendrix",
  "Rojo",
  "Villa",
  "Fields",
  "Templeton",
  "Ivanson",
  "Blitzer",
  "Muhammed",
  "Stone",
  "Cho",
  "Childress",
  "Africa",
  "Balgos",
  "Baird",
  "Bailey",
  "Diaz",
  "Decker",
  "Ericson",
  "Loeb",
  "Meffert",
  "McLeod",
  "Tucker",
  "Tanner",
  "Lipman",
  "Little",
  "Logsdon",
  "Krasow",
  "Krieger",
  "Smith",
  "Venus",
  "Straley",
  "Purcell",
  "Storm",
  "Patterson",
  "Pelton",
  "Ng",
  "Franklin",
  "Washington",
  "Jefferson",
  "Strossen",
  "Hannemann",
  "Hammond",
  "Logan",
  "Sawyer",
  "Santiago",
  "Simon",
  "Davis",
  "Reagan",
  "Bush",
  "Bradshaw",
  "Roy",
  "Colt",
];

function randomFrom(arr: string[]) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function NameStep({ onNext, onBack, initial }: NameStepProps) {
  const [givenName, setGivenName] = useState(
    initial?.givenName ?? randomFrom(MALE_NAMES),
  );
  const [surname, setSurname] = useState(
    initial?.surname ?? randomFrom(LAST_NAMES),
  );

  const randomizeFirst = useCallback(() => {
    setGivenName(randomFrom(MALE_NAMES));
  }, []);

  const randomizeLast = useCallback(() => {
    setSurname(randomFrom(LAST_NAMES));
  }, []);

  const handleSubmit = useCallback(() => {
    if (!givenName.trim()) return;
    onNext({ givenName: givenName.trim(), surname: surname.trim() });
  }, [givenName, surname, onNext]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement) return;
      switch (e.key.toLowerCase()) {
        case "a":
          randomizeFirst();
          break;
        case "b":
          randomizeLast();
          break;
        case "escape":
          onBack();
          break;
        default:
          handleSubmit();
          break;
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [randomizeFirst, randomizeLast, handleSubmit, onBack]);

  return (
    <div>
      <div style={{ textAlign: "center", marginBottom: "16px" }}>
        The Founder of the Liberal Crime Squad
      </div>
      <br />
      <div className="answer-option" onClick={randomizeFirst}>
        {"FIRST NAME: "}
        <span>{givenName}</span>
        <span className="option-gray">
          (Press A to have your parents reconsider)
        </span>
      </div>
      <br />
      <div className="answer-option" onClick={randomizeLast}>
        {"LAST NAME: "}
        <span>{surname}</span>
        <span className="option-gray">
          (Press B to be born to a different family)
        </span>
      </div>
      <br />
      <br />
      <div style={{ textAlign: "center", color: "gray" }}>
        Press any other key to continue...
      </div>
    </div>
  );
}
