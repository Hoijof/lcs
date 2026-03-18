"use client";

import dynamic from "next/dynamic";

const GameShell = dynamic(
  () => import("@/ui/screens/GameShell").then((m) => m.GameShell),
  { ssr: false },
);

export default function GamePage() {
  return <GameShell />;
}
