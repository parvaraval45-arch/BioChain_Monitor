import { alerts } from "@/data/alerts";
import AlertCard from "./AlertCard";

export default function AlertQueue() {
  return (
    <div>
      <h3 className="text-sm font-medium text-gray-700 mb-3">
        Active Alert Queue
        <span className="ml-2 text-xs text-gray-400 font-normal">
          {alerts.length} alerts • sorted by severity & confidence
        </span>
      </h3>
      <div className="space-y-4">
        {alerts.map((alert) => (
          <AlertCard key={alert.id} alert={alert} />
        ))}
      </div>
    </div>
  );
}
