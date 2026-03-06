"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { rootCauses } from "@/data/routes";

const COLORS = ["#1a4480", "#ef4444", "#f59e0b", "#9ca3af", "#60a5fa"];

const data = rootCauses.map((rc, i) => ({
  name: rc.cause,
  value: rc.percentage,
  color: COLORS[i],
}));

export default function RootCauseDonut() {
  return (
    <div className="bg-white border border-[#e5e7eb] rounded-lg p-6">
      <h3 className="text-sm font-medium text-gray-700 mb-1">
        Excursion Root Cause Analysis
      </h3>
      <p className="text-xs text-gray-400 mb-4">
        Classification of 847 excursion events, 2024–2025
      </p>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              dataKey="value"
              paddingAngle={2}
              stroke="none"
            >
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [`${value}%`, name]}
              contentStyle={{ fontSize: 12 }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1.5 mt-2">
        {data.map((entry) => (
          <span key={entry.name} className="flex items-center gap-1.5 text-xs text-gray-600">
            <span
              className="inline-block w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name} ({entry.value}%)
          </span>
        ))}
      </div>
    </div>
  );
}
