"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ReferenceArea,
  ResponsiveContainer,
} from "recharts";
import { generateTemperatureTimeline } from "@/data/chartUtils";
import { useMemo } from "react";

interface TemperatureChartProps {
  shipmentId: string;
}

export default function TemperatureChart({ shipmentId }: TemperatureChartProps) {
  const data = useMemo(() => {
    const raw = generateTemperatureTimeline(shipmentId);
    return raw.map((p) => ({
      hour: p.hour,
      temp: p.temp,
      safe: p.temp >= 2 && p.temp <= 8 ? p.temp : undefined,
      danger: p.temp > 8 || p.temp < 2 ? p.temp : undefined,
    }));
  }, [shipmentId]);

  return (
    <div className="h-[280px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="hour"
            tick={{ fontSize: 11, fill: "#6b7280" }}
            tickFormatter={(v: number) => `${v}h`}
          />
          <YAxis
            domain={[0, 12]}
            tick={{ fontSize: 11, fill: "#6b7280" }}
            tickFormatter={(v: number) => `${v}°C`}
          />
          <Tooltip
            formatter={(value) => [`${value}°C`, "Temperature"]}
            labelFormatter={(label) => `Hour ${label}`}
            contentStyle={{ fontSize: 12 }}
          />
          <ReferenceArea y1={2} y2={8} fill="#3b82f6" fillOpacity={0.08} />
          <ReferenceLine y={8} stroke="#ef4444" strokeDasharray="6 3" strokeWidth={1.5} label={{ value: "8°C", position: "right", fontSize: 10, fill: "#ef4444" }} />
          <ReferenceLine y={2} stroke="#ef4444" strokeDasharray="6 3" strokeWidth={1.5} label={{ value: "2°C", position: "right", fontSize: 10, fill: "#ef4444" }} />
          <Area
            type="monotone"
            dataKey="safe"
            stroke="#1a4480"
            fill="#1a4480"
            fillOpacity={0.15}
            strokeWidth={2}
            connectNulls={false}
            dot={false}
          />
          <Area
            type="monotone"
            dataKey="danger"
            stroke="#ef4444"
            fill="#ef4444"
            fillOpacity={0.2}
            strokeWidth={2}
            connectNulls={false}
            dot={false}
          />
          {/* Full line underneath for continuity */}
          <Area
            type="monotone"
            dataKey="temp"
            stroke="#1a4480"
            fill="none"
            strokeWidth={1.5}
            strokeOpacity={0.3}
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
