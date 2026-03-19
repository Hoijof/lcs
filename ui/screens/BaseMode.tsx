"use client";

import { useCallback, useEffect, useState } from "react";
import {
  selectActiveSquad,
  selectDateString,
  selectHomeBase,
  selectLCS,
  selectSquadMembers,
} from "@/engine/core/gameSelectors";
import type { Activity } from "@/engine/types/enums";
import { useGameStore } from "@/lib/store";
import { ActivityModal } from "@/ui/screens/base/ActivityModal";
import { Header } from "@/ui/screens/base/Header";
import { MenuBar } from "@/ui/screens/base/MenuBar";
import { SquadPanel } from "@/ui/screens/base/SquadPanel";
import { StatusBar } from "@/ui/screens/base/StatusBar";

export function BaseMode() {
  const lcs = useGameStore(selectLCS);
  const squad = useGameStore(selectActiveSquad);
  const members = useGameStore(selectSquadMembers);
  const dateString = useGameStore(selectDateString);
  const homeBase = useGameStore(selectHomeBase);
  const advanceDay = useGameStore((s) => s.advanceDay);
  const setMemberActivity = useGameStore((s) => s.setMemberActivity);
  // Subscribe to tick so ECS mutations trigger re-renders
  useGameStore((s) => s.tick);

  const [statusMessage, setStatusMessage] = useState("Ready.");
  const [activityModalGuid, setActivityModalGuid] = useState<number | null>(
    null,
  );

  const handleWait = useCallback(() => {
    advanceDay();
    setStatusMessage("A day passes...");
  }, [advanceDay]);

  const handleActivate = useCallback(() => {
    if (members.length > 0) {
      setActivityModalGuid(members[0].guid);
    }
  }, [members]);

  const handleTravel = useCallback(() => {
    setStatusMessage("Travel/Site Mode coming in P5.");
  }, []);

  const handleActivitySelect = useCallback(
    (activity: Activity) => {
      if (activityModalGuid === null) return;
      setMemberActivity(activityModalGuid, activity);
      setActivityModalGuid(null);
      setStatusMessage("Activity assigned.");
    },
    [activityModalGuid, setMemberActivity],
  );

  const handleMemberClick = useCallback((guid: number) => {
    setActivityModalGuid(guid);
  }, []);

  // Keyboard handler
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (activityModalGuid !== null) return;
      switch (e.key.toLowerCase()) {
        case "w":
          handleWait();
          break;
        case "a":
          handleActivate();
          break;
        case "t":
          handleTravel();
          break;
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleWait, handleActivate, handleTravel, activityModalGuid]);

  if (!lcs) {
    return (
      <div className="min-h-screen bg-black text-red-400 font-mono p-4">
        Error: Game not initialized.
      </div>
    );
  }

  const activeMember =
    activityModalGuid !== null
      ? members.find((m) => m.guid === activityModalGuid)
      : null;

  return (
    <div className="min-h-screen bg-black text-green-400 font-mono p-4 flex flex-col">
      <Header slogan={lcs.slogan} money={lcs.money} dateString={dateString} />
      <MenuBar
        onActivate={handleActivate}
        onWait={handleWait}
        onTravel={handleTravel}
        onStatusMessage={setStatusMessage}
      />
      <SquadPanel
        squadName={squad?.name ?? "No Squad"}
        members={members}
        onMemberClick={handleMemberClick}
      />
      {homeBase && (
        <p className="text-green-600 text-sm mt-2">Location: {homeBase}</p>
      )}
      <StatusBar message={statusMessage} />
      {activityModalGuid !== null && activeMember && (
        <ActivityModal
          memberName={activeMember.name}
          currentActivity={activeMember.activity}
          onSelect={handleActivitySelect}
          onClose={() => setActivityModalGuid(null)}
        />
      )}
    </div>
  );
}
