"use client";

interface StatusBarProps {
  message: string;
}

export function StatusBar({ message }: StatusBarProps) {
  return (
    <div className="p-2 bg-black border-t border-green-800 font-mono text-green-400">
      <span>{`> ${message || "Ready."}`}</span>
    </div>
  );
}
