import { Alert } from "@/types";
import StatusBadge from "@/components/StatusBadge";

interface AlertCardProps {
  alert: Alert;
}

export default function AlertCard({ alert }: AlertCardProps) {
  const time = new Date(alert.timestamp).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  return (
    <div className="bg-white border border-[#e5e7eb] rounded-lg p-4 space-y-3">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <StatusBadge status={alert.severity} />
          <span className="text-sm font-medium text-[#1a4480]">
            {alert.shipmentId}
          </span>
          <span className="text-sm text-gray-700 font-medium">
            {alert.drugName}
          </span>
        </div>
        <div className="text-right">
          <span className="text-xs text-gray-400">{time}</span>
        </div>
      </div>

      <p className="text-sm text-gray-600 leading-relaxed">
        {alert.description}
      </p>

      <div className="flex items-center justify-between">
        <div className="text-xs text-gray-500">
          Confidence:{" "}
          <span
            className={`font-bold ${
              alert.confidence >= 0.9
                ? "text-red-600"
                : alert.confidence >= 0.8
                ? "text-amber-600"
                : "text-blue-600"
            }`}
          >
            {(alert.confidence * 100).toFixed(0)}%
          </span>
        </div>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded p-3">
        <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-1">
          Recommended Action
        </p>
        <p className="text-sm text-gray-700">{alert.recommendedAction}</p>
      </div>
    </div>
  );
}
