import { Badge } from "./ui/badge";
import { PhotoSession } from "../types";
import { STATUS_CONFIG } from "../constants";
import { ImageWithFallback } from "./figma/ImageWithFallback";

interface QueueCardProps {
  session: PhotoSession;
  isSelected: boolean;
  onClick: () => void;
}

export function QueueCard({ session, isSelected, onClick }: QueueCardProps) {
  const statusInfo = STATUS_CONFIG[session.status || "pending"];
  // Use sessionId if available, otherwise generate from ID
  const displayId = session.sessionId || `ORD-${session.id}`;

  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded-lg border-2 transition-all hover:bg-zinc-100 ${
        isSelected
          ? "border-teal-500 bg-teal-50 shadow-lg shadow-teal-500/20"
          : "border-zinc-200 bg-white"
      }`}
    >
      <div className="p-3">
        <div className="flex gap-3">
          {/* Photo Preview */}
          <div className="shrink-0">
            <div className="w-16 h-20 rounded overflow-hidden bg-zinc-200">
              <ImageWithFallback
                src={session.photoPreview || session.photo_url || ""}
                alt={displayId}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Session Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <span className="text-zinc-900 tracking-wide">
                {displayId}
              </span>
              {(session.quantity ?? 0) > 0 && (
                <span className="text-teal-600 shrink-0">
                  ×{session.quantity}
                </span>
              )}
            </div>

            <Badge
              variant="outline"
              className={`${statusInfo.className} border text-xs`}
            >
              {statusInfo.label}
            </Badge>
          </div>
        </div>
      </div>
    </button>
  );
}