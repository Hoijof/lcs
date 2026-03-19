"use client";

interface HeaderProps {
  slogan: string;
  money: number;
  dateString: string;
}

export function Header({ slogan, money, dateString }: HeaderProps) {
  return (
    <header className="bg-black text-white font-mono px-4 py-2 border-b border-green-800">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-white">LIBERAL CRIME SQUAD</h1>
          <p className="text-sm text-green-400">{slogan}</p>
        </div>
        <div className="text-right">
          <p className="text-yellow-400">${money}</p>
          <p className="text-sm text-white">{dateString}</p>
        </div>
      </div>
    </header>
  );
}
