"use client";

import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { VolumePoint } from "@/lib/types";

interface VolumeChartProps {
  data: VolumePoint[];
}

export function VolumeChart({ data }: VolumeChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-gray-400 glass-panel rounded-2xl p-6 border border-border">
        <p className="text-sm font-medium">No workout volume data available yet.</p>
        <p className="text-xs text-gray-500 mt-1">Log your first workout session to see volume trends over time!</p>
      </div>
    );
  }

  const formattedData = data.map((d) => ({
    ...d,
    formattedDate: new Date(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
  }));

  return (
    <div className="glass-panel p-6 rounded-2xl border border-border">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-white font-outfit">Volume Progression</h3>
          <p className="text-xs text-gray-400">Total volume lifted per workout session</p>
        </div>
        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/20">
          {data.length} Sessions
        </span>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={formattedData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00F2FE" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#00F2FE" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#23314D" vertical={false} />
            <XAxis dataKey="formattedDate" stroke="#9CA3AF" fontSize={11} tickLine={false} />
            <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#131C2E",
                borderColor: "#23314D",
                borderRadius: "12px",
                color: "#FFFFFF",
                boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)",
              }}
              formatter={(val: any) => [`${val.toLocaleString()} volume`, "Total Volume"]}
              labelFormatter={(label) => `Date: ${label}`}
            />
            <Area
              type="monotone"
              dataKey="volume"
              stroke="#00F2FE"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#volumeGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
