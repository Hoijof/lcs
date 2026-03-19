"use client";

import { Activity } from "@/engine/types/enums";

interface ActivityOption {
  activity: Activity;
  label: string;
}

const MVP_ACTIVITIES: ActivityOption[] = [
  { activity: Activity.NONE, label: "Lay Low" },
  { activity: Activity.COMMUNITY_SERVICE, label: "Community Service" },
  { activity: Activity.DONATIONS, label: "Donations" },
];

interface ActivityModalProps {
  memberName: string;
  currentActivity: Activity;
  onSelect: (activity: Activity) => void;
  onClose: () => void;
}

export function ActivityModal({
  memberName,
  currentActivity,
  onSelect,
  onClose,
}: ActivityModalProps) {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/80 z-50">
      <div className="border border-green-400 bg-black p-6 font-mono flex flex-col gap-4 min-w-64">
        <h2 className="text-green-400 text-lg font-bold">{memberName}</h2>
        <p className="text-gray-400 text-sm">Assign activity</p>
        <div className="flex flex-col gap-2">
          {MVP_ACTIVITIES.map(({ activity, label }) => {
            const isActive = activity === currentActivity;
            return (
              <button
                key={activity}
                type="button"
                onClick={() => onSelect(activity)}
                className={`px-4 py-2 border text-left transition-colors ${
                  isActive
                    ? "bg-green-900 border-green-400 text-green-400"
                    : "border-gray-600 text-gray-400 hover:border-green-400 hover:text-green-400"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 border border-gray-600 text-gray-400 hover:text-white hover:border-white transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
}
