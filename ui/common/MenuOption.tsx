"use client";

interface MenuOptionProps {
  hotkey: string;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

export function MenuOption({
  hotkey,
  label,
  onClick,
  disabled,
}: MenuOptionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex items-center gap-2 font-mono text-left disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <span className="text-yellow-400">{hotkey}</span>
      <span className="text-green-400">{label}</span>
    </button>
  );
}
