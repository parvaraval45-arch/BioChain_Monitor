"use client";

import { useState } from "react";
import { heatmapRoutes, MONTHS } from "@/data/routes";

const CAUSES = [
  "Ground transfer delay",
  "Refrigeration cycling",
  "Customs hold",
  "Last-mile gap",
  "Packaging degradation",
  "Ambient spike",
  "Carrier delay",
  "Ground transfer delay",
];

function getCellColor(val: number): string {
  if (val > 10) return "bg-red-400";
  if (val > 8) return "bg-red-300";
  if (val > 6) return "bg-orange-300";
  if (val > 5) return "bg-orange-200";
  if (val > 3) return "bg-yellow-200";
  if (val > 2) return "bg-yellow-100";
  if (val > 1) return "bg-green-200";
  return "bg-green-100";
}

function getTextColor(val: number): string {
  if (val > 8) return "text-red-900";
  if (val > 5) return "text-orange-900";
  if (val > 2) return "text-yellow-900";
  return "text-green-900";
}

interface TooltipState {
  route: string;
  month: string;
  value: number;
  x: number;
  y: number;
  cause: string;
}

export default function RiskHeatmap() {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  return (
    <div className="bg-white border border-[#e5e7eb] rounded-lg p-6 relative">
      <h3 className="text-sm font-medium text-gray-700 mb-1">
        Seasonal Excursion Risk by Route
      </h3>
      <p className="text-xs text-gray-400 mb-4">
        Historical excursion rate (%) — 2024–2025 data by distribution corridor
      </p>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-[#1e3a5f]">
              <th className="px-3 py-2.5 text-left text-xs font-medium uppercase tracking-wider text-white whitespace-nowrap">
                Route
              </th>
              {MONTHS.map((m) => (
                <th
                  key={m}
                  className="px-3 py-2.5 text-center text-xs font-medium uppercase tracking-wider text-white"
                >
                  {m}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e5e7eb]">
            {heatmapRoutes.map((route, ri) => (
              <tr key={`${route.origin}-${route.destination}`}>
                <td className="px-3 py-2 text-xs font-medium text-gray-700 whitespace-nowrap">
                  {route.origin} → {route.destination}
                </td>
                {route.months.map((val, mi) => (
                  <td
                    key={mi}
                    className={`px-3 py-2 text-center text-xs font-medium ${getCellColor(val)} ${getTextColor(val)} cursor-default relative`}
                    onMouseEnter={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const tableRect = e.currentTarget.closest(".relative")!.getBoundingClientRect();
                      setTooltip({
                        route: `${route.origin} → ${route.destination}`,
                        month: MONTHS[mi],
                        value: val,
                        x: rect.left - tableRect.left + rect.width / 2,
                        y: rect.top - tableRect.top - 8,
                        cause: CAUSES[ri],
                      });
                    }}
                    onMouseLeave={() => setTooltip(null)}
                  >
                    {val.toFixed(1)}%
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {tooltip && (
        <div
          className="absolute z-50 bg-gray-900 text-white text-xs rounded-lg px-3 py-2 pointer-events-none shadow-lg whitespace-nowrap"
          style={{
            left: tooltip.x,
            top: tooltip.y,
            transform: "translate(-50%, -100%)",
          }}
        >
          <p className="font-medium">{tooltip.route}</p>
          <p>
            {tooltip.month}: {tooltip.value.toFixed(1)}% excursion rate
          </p>
          <p>Avg duration: {Math.round(15 + tooltip.value * 4)} min</p>
          <p>Primary cause: {tooltip.cause}</p>
        </div>
      )}
    </div>
  );
}
