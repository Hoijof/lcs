"use client";

import { Activity } from "@/engine/types/enums";

export interface SquadMemberView {
  guid: number;
  name: string;
  activity: Activity;
  status: string;
}

const ACTIVITY_LABELS: Record<number, string> = {
  [Activity.NONE]: "Lay Low",
  [Activity.COMMUNITY_SERVICE]: "Community Service",
  [Activity.DONATIONS]: "Donations",
};

function getActivityLabel(activity: Activity): string {
  return ACTIVITY_LABELS[activity] ?? "Unknown";
}

interface SquadPanelProps {
  squadName: string;
  members: SquadMemberView[];
  onMemberClick: (guid: number) => void;
}

export function SquadPanel({
  squadName,
  members,
  onMemberClick,
}: SquadPanelProps) {
  return (
    <div className="flex flex-col gap-2 border border-green-400 p-3 font-mono">
      <h2 className="text-green-400 font-bold">{squadName}</h2>
      <ul className="flex flex-col gap-1">
        {members.map((member) => (
          <li
            key={member.guid}
            className="flex justify-between items-center cursor-pointer hover:bg-green-900 px-2 py-1"
            onClick={() => onMemberClick(member.guid)}
          >
            <span className="text-white">{member.name}</span>
            <span className="text-green-400 text-sm">
              {getActivityLabel(member.activity)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
