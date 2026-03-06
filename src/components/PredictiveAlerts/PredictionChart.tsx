"use client";

import { useMemo } from "react";
import {
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ReferenceArea,
  ResponsiveContainer,
  Dot,
} from "recharts";
import { generatePredictionCurve } from "@/data/chartUtils";

interface ChartPoint {
  time: number;
  historical?: number;
  predicted?: number;
  upper?: number;
  lower?: number;
}

export default function PredictionChart() {
  const data = useMemo(() => {
    const { historical, predicted } = generatePredictionCurve();
    const points: ChartPoint[] = [];

    for (const h of historical) {
      points.push({ time: h.time, historical: h.temp });
    }

    // Overlap last historical point into predicted for continuity
    const lastHist = historical[historical.length - 1];
    const firstPred = predicted[0];
    if (lastHist && firstPred && lastHist.time === firstPred.time) {
      // Already at same time, update the last point
      points[points.length - 1] = {
        ...points[points.length - 1],
        predicted: firstPred.temp,
        upper: firstPred.upper,
        lower: firstPred.lower,
      };
    }

    for (const p of predicted) {
      if (p.time === lastHist?.time) continue; // skip overlap
      points.push({
        time: p.time,
        predicted: p.temp,
        upper: p.upper,
        lower: p.lower,
      });
    }

    return points;
  }, []);

  // Find the time where predicted temp first crosses 8°C
  const excursionPoint = useMemo(() => {
    return data.find((p) => p.predicted !== undefined && p.predicted >= 8);
  }, [data]);

  return (
    <div className="bg-white border border-[#e5e7eb] rounded-lg p-6">
      <h3 className="text-sm font-medium text-gray-700 mb-1">
        Predictive Temperature Forecast — BX-2847 (BLINCYTO)
      </h3>
      <p className="text-xs text-gray-400 mb-4">
        LSTM ensemble + autoencoder anomaly detection • 94% confidence interval
      </p>
      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 11, fill: "#6b7280" }}
              tickFormatter={(v: number) => `${v}m`}
            />
            <YAxis
              domain={[3, 11]}
              tick={{ fontSize: 11, fill: "#6b7280" }}
              tickFormatter={(v: number) => `${v}°C`}
            />
            <Tooltip
              formatter={(value, name) => {
                const labels: Record<string, string> = {
                  historical: "Observed",
                  predicted: "Predicted",
                  upper: "Upper Bound",
                  lower: "Lower Bound",
                };
                return [`${value}°C`, labels[name as string] || name];
              }}
              labelFormatter={(label) => `${label} min`}
              contentStyle={{ fontSize: 12 }}
            />

            {/* Safe zone 2–8°C */}
            <ReferenceArea
              y1={2}
              y2={8}
              fill="#3b82f6"
              fillOpacity={0.06}
            />

            {/* 8°C threshold */}
            <ReferenceLine
              y={8}
              stroke="#ef4444"
              strokeDasharray="6 3"
              strokeWidth={1.5}
              label={{
                value: "8°C Threshold",
                position: "right",
                fontSize: 10,
                fill: "#ef4444",
              }}
            />

            {/* "Now" vertical line at t=120 */}
            <ReferenceLine
              x={120}
              stroke="#6b7280"
              strokeDasharray="4 4"
              strokeWidth={1}
              label={{
                value: "Now",
                position: "top",
                fontSize: 11,
                fill: "#6b7280",
              }}
            />

            {/* Confidence band */}
            <Area
              type="monotone"
              dataKey="upper"
              stroke="none"
              fill="#ef4444"
              fillOpacity={0.1}
              dot={false}
              activeDot={false}
            />
            <Area
              type="monotone"
              dataKey="lower"
              stroke="none"
              fill="#ffffff"
              fillOpacity={1}
              dot={false}
              activeDot={false}
            />

            {/* Historical line (solid navy) */}
            <Line
              type="monotone"
              dataKey="historical"
              stroke="#1a4480"
              strokeWidth={2}
              dot={false}
              connectNulls={false}
            />

            {/* Predicted line (dashed red) */}
            <Line
              type="monotone"
              dataKey="predicted"
              stroke="#ef4444"
              strokeWidth={2}
              strokeDasharray="6 3"
              dot={(props: Record<string, unknown>) => {
                const { cx, cy, payload } = props as {
                  cx: number;
                  cy: number;
                  payload: ChartPoint;
                };
                if (
                  excursionPoint &&
                  payload.time === excursionPoint.time
                ) {
                  return (
                    <Dot
                      key={`excursion-${payload.time}`}
                      cx={cx}
                      cy={cy}
                      r={5}
                      fill="#ef4444"
                      stroke="#fff"
                      strokeWidth={2}
                    />
                  );
                }
                return <g key={`empty-${payload.time}`} />;
              }}
              connectNulls={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="flex gap-6 mt-3 text-xs text-gray-500">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-4 h-0.5 bg-[#1a4480]" /> Observed
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-4 h-0.5 bg-[#ef4444] border-dashed" style={{ borderTop: "2px dashed #ef4444", height: 0, background: "none" }} /> Predicted
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-4 h-3 bg-red-100 rounded-sm" /> 94% CI
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#ef4444]" /> Excursion crossing
        </span>
      </div>
    </div>
  );
}
