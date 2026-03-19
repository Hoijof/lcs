"use client";

import { MenuOption } from "@/ui/common/MenuOption";

interface MenuBarProps {
  onActivate: () => void;
  onWait: () => void;
  onTravel: () => void;
  onStatusMessage: (message: string) => void;
}

export function MenuBar({
  onActivate,
  onWait,
  onTravel,
  onStatusMessage,
}: MenuBarProps) {
  return (
    <div className="flex flex-wrap gap-4 p-2 bg-black border-t border-green-800">
      <MenuOption hotkey="A" label="Activate" onClick={onActivate} />
      <MenuOption
        hotkey="E"
        label="Equip"
        onClick={() => onStatusMessage("Equipment coming soon.")}
      />
      <MenuOption hotkey="T" label="Travel" onClick={onTravel} />
      <MenuOption
        hotkey="B"
        label="Base"
        onClick={() => onStatusMessage("Base management coming soon.")}
      />
      <MenuOption
        hotkey="V"
        label="Agenda"
        onClick={() => onStatusMessage("Agenda view coming soon.")}
      />
      <MenuOption hotkey="W" label="Wait" onClick={onWait} />
      <MenuOption
        hotkey="X"
        label="Save"
        onClick={() => onStatusMessage("Save system coming soon.")}
        disabled
      />
    </div>
  );
}
