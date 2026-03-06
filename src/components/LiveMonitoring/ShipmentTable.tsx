"use client";

import { Fragment, useState } from "react";
import { shipments } from "@/data/shipments";
import StatusBadge from "@/components/StatusBadge";
import ShipmentDetail from "./ShipmentDetail";

const COLUMNS = [
  "Rank",
  "Shipment ID",
  "Drug Product",
  "Route",
  "Current Temp",
  "Risk Score",
  "Status",
  "Detection Method",
  "90-Day Trend",
  "Last Updated",
];

export default function ShipmentTable() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleRowClick = (id: string) => {
    setSelectedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="bg-white border border-[#e5e7eb] rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-[#1e3a5f]">
              {COLUMNS.map((col) => (
                <th
                  key={col}
                  className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-white whitespace-nowrap"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e5e7eb]">
            {shipments.map((s) => (
              <Fragment key={s.id}>
                <tr
                  onClick={() => handleRowClick(s.id)}
                  className={`cursor-pointer transition-colors ${
                    selectedId === s.id ? "bg-blue-50" : "hover:bg-gray-50"
                  }`}
                >
                  <td className="px-4 py-3 text-sm text-gray-500 font-mono">{s.rank}</td>
                  <td className="px-4 py-3 text-sm font-medium text-[#1a4480]">{s.id}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className="font-medium text-gray-900">{s.drugName}</span>
                    <span className="text-gray-400 ml-1 text-xs">({s.genericName})</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap">
                    {s.route.origin} → {s.route.destination}
                  </td>
                  <td className={`px-4 py-3 text-sm font-mono font-medium ${
                    s.currentTemp > 8 ? "text-red-600" : s.currentTemp > 6 ? "text-amber-600" : "text-green-600"
                  }`}>
                    {s.currentTemp.toFixed(1)}°C
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`font-bold ${
                      s.riskScore >= 7 ? "text-red-600" : s.riskScore >= 5 ? "text-amber-600" : "text-gray-500"
                    }`}>
                      {s.riskScore.toFixed(1)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {s.detectionMethod ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-sm text-center text-lg">
                    {s.trend}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                    {s.lastUpdated}
                  </td>
                </tr>
                <tr>
                  <td colSpan={10} className="p-0">
                    <div
                      className={`overflow-hidden transition-all duration-300 ease-in-out ${
                        selectedId === s.id
                          ? "max-h-[600px] opacity-100"
                          : "max-h-0 opacity-0"
                      }`}
                    >
                      {selectedId === s.id && (
                        <ShipmentDetail shipment={s} />
                      )}
                    </div>
                  </td>
                </tr>
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
