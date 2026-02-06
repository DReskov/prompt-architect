import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check } from "lucide-react";

interface PoseSelectorProps {
  selectedPose: string | null;
  onPoseSelect: (pose: string) => void;
}

const POSE_OPTIONS = [
  { id: "standing", label: "Standing", emoji: "🧍" },
  { id: "sitting", label: "Sitting", emoji: "🪑" },
  { id: "lying", label: "Lying", emoji: "🛏️" },
  { id: "walking", label: "Walking", emoji: "🚶" },
  { id: "running", label: "Running", emoji: "🏃" },
  { id: "jumping", label: "Jumping", emoji: "🤸" },
  { id: "dancing", label: "Dancing", emoji: "💃" },
  { id: "posing", label: "Posing", emoji: "✨" },
];

export default function PoseSelector({ selectedPose, onPoseSelect }: PoseSelectorProps) {
  return (
    <div className="space-y-2">
      <label className="text-xs sm:text-sm font-medium">Pose / Position</label>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1 sm:gap-2">
        {POSE_OPTIONS.map((pose) => (
          <Button
            key={pose.id}
            variant={selectedPose === pose.label ? "default" : "outline"}
            className="h-auto flex flex-col items-center gap-0.5 py-1.5 sm:py-2"
            onClick={() => onPoseSelect(pose.label)}
          >
            <span className="text-lg sm:text-2xl">{pose.emoji}</span>
            <span className="text-xs">{pose.label}</span>
            {selectedPose === pose.label && (
              <Check className="h-3 w-3 mt-1" />
            )}
          </Button>
        ))}
      </div>
    </div>
  );
}
