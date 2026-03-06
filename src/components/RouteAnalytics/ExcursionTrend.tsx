"use client";

import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { excursionTrend } from "@/data/routes";

const data = excursionTrend.map((p) => ({
  ...p,
  label: p.month.replace("20", "'"),
}));

export default function ExcursionTrend() {
  return (
    <div className="bg-white border border-[#e5e7eb] rounded-lg p-6">
      <h3 className="text-sm font-medium text-gray-700 mb-1">
        Monthly Excursion Trend
      </h3>
      <p className="text-xs text-gray-400 mb-4">
        Excursion events and rate across all monitored routes
      </p>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10, fill: "#6b7280" }}
              interval={0}
              angle={-35}
              textAnchor="end"
              height={50}
            />
            <YAxis
              yAxisId="left"
              tick={{ fontSize: 11, fill: "#6b7280" }}
              label={{
                value: "Events",
                angle: -90,
                position: "insideLeft",
                fontSize: 10,
                fill: "#6b7280",
              }}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fontSize: 11, fill: "#6b7280" }}
              tickFormatter={(v: number) => `${v}%`}
              label={{
                value: "Rate %",
                angle: 90,
                position: "insideRight",
                fontSize: 10,
                fill: "#6b7280",
              }}
            />
            <Tooltip
              formatter={(value, name) => {
                if (name === "excursions") return [value, "Events"];
                return [`${value}%`, "Excursion Rate"];
              }}
              contentStyle={{ fontSize: 12 }}
            />
            <Bar
              yAxisId="left"
              dataKey="excursions"
              fill="#1a4480"
              radius={[3, 3, 0, 0]}
              barSize={24}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="rate"
              stroke="#ef4444"
              strokeWidth={2}
              dot={{ r: 3, fill: "#ef4444" }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="flex gap-6 mt-3 text-xs text-gray-500">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded-sm bg-[#1a4480]" /> Excursion Events
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-4 h-0.5 bg-[#ef4444]" /> Excursion Rate (%)
        </span>
      </div>
    </div>
  );
}
