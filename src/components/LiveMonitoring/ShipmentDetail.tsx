import { Shipment } from "@/types";
import TemperatureChart from "./TemperatureChart";
import InsightCallout from "@/components/InsightCallout";

interface ShipmentDetailProps {
  shipment: Shipment;
}

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-gray-500 uppercase tracking-wide">{label}</p>
      <p className="text-sm font-medium text-gray-900">{value}</p>
    </div>
  );
}

function formatAnomalyDetail(text: string) {
  // Bold the first stat/phrase (up to the first period or dash)
  const dashIdx = text.indexOf(" — ");
  const splitIdx = dashIdx > 0 && dashIdx < 80 ? dashIdx : text.indexOf(". ");
  if (splitIdx > 0) {
    return (
      <>
        <span className="font-semibold text-gray-900">{text.slice(0, splitIdx)}</span>
        {text.slice(splitIdx)}
      </>
    );
  }
  return text;
}

export default function ShipmentDetail({ shipment }: ShipmentDetailProps) {
  const m = shipment.metadata;

  return (
    <div className="bg-gray-50 border-t border-[#e5e7eb] p-6 space-y-4">
      <div className="flex gap-6">
        {/* Temperature Chart — left 60% */}
        <div className="w-[60%]">
          <h3 className="text-sm font-medium text-gray-700 mb-2">
            24-Hour Temperature Timeline — {shipment.id}
          </h3>
          <TemperatureChart shipmentId={shipment.id} />
        </div>

        {/* Metadata — right 40% */}
        <div className="w-[40%] grid grid-cols-2 gap-4 content-start">
          <MetaItem label="Packaging" value={m.packagingType} />
          <MetaItem label="Carrier" value={m.carrier} />
          <MetaItem label="Departed" value={m.departed} />
          <MetaItem label="ETA" value={m.eta} />
          <MetaItem label="Cumulative Exposure" value={m.cumulativeExposure} />
          <MetaItem label="Shipment Value" value={m.shipmentValue} />
        </div>
      </div>

      {/* Anomaly Insight */}
      {shipment.anomalyDetail && (
        <InsightCallout>
          {formatAnomalyDetail(shipment.anomalyDetail)}
        </InsightCallout>
      )}
    </div>
  );
}
