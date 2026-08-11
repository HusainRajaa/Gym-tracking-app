"use client";

import { useState, useEffect } from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Exercise, ExerciseProgress } from "@/lib/types";
import { api } from "@/lib/api";
import { Award, TrendingUp } from "lucide-react";

interface OneRmChartProps {
  exercises: Exercise[];
}

export function OneRmChart({ exercises }: OneRmChartProps) {
  const [selectedExerciseId, setSelectedExerciseId] = useState<number>(exercises[0]?.id || 1);
  const [progressData, setProgressData] = useState<ExerciseProgress | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (selectedExerciseId) {
      setLoading(true);
      api.getExerciseProgress(selectedExerciseId)
        .then((res) => setProgressData(res))
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [selectedExerciseId]);

  const formattedHistory = progressData?.history.map((h) => ({
    ...h,
    formattedDate: new Date(h.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
  })) || [];

  return (
    <div className="glass-panel p-6 rounded-2xl border border-border">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-lg font-bold text-white font-outfit flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-accent-purple" />
            Strength & 1RM Progression
          </h3>
          <p className="text-xs text-gray-400">Estimated 1-Rep Max (Epley Formula) over time</p>
        </div>

        {/* Dropdown selector */}
        <select
          value={selectedExerciseId}
          onChange={(e) => setSelectedExerciseId(Number(e.target.value))}
          className="bg-card border border-border text-white text-sm rounded-xl px-4 py-2 focus:outline-none focus:border-accent-cyan transition-colors"
        >
          {exercises.map((ex) => (
            <option key={ex.id} value={ex.id}>
              {ex.name} ({ex.category})
            </option>
          ))}
        </select>
      </div>

      {/* PR Cards Summary */}
      {progressData && (
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-card/60 p-3.5 rounded-xl border border-border/60 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-accent-purple/20 flex items-center justify-center text-accent-purple">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-gray-400 uppercase">Max Weight Lifted</span>
              <p className="text-lg font-extrabold text-white font-outfit">{progressData.max_weight} kg</p>
            </div>
          </div>
          <div className="bg-card/60 p-3.5 rounded-xl border border-border/60 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-accent-cyan/20 flex items-center justify-center text-accent-cyan">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-gray-400 uppercase">Est. 1RM Max</span>
              <p className="text-lg font-extrabold text-white font-outfit">{progressData.max_estimated_1rm} kg</p>
            </div>
          </div>
        </div>
      )}

      {/* Chart */}
      <div className="h-60 w-full">
        {loading ? (
          <div className="h-full flex items-center justify-center text-gray-400 text-sm">
            Loading progress graph...
          </div>
        ) : formattedHistory.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={formattedHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#23314D" vertical={false} />
              <XAxis dataKey="formattedDate" stroke="#9CA3AF" fontSize={11} tickLine={false} />
              <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#131C2E",
                  borderColor: "#23314D",
                  borderRadius: "12px",
                  color: "#FFFFFF",
                }}
                formatter={(val: any, name: string) => [
                  `${val} kg`,
                  name === "estimated_1rm" ? "Est. 1RM" : "Max Set Weight",
                ]}
              />
              <Line
                type="monotone"
                dataKey="estimated_1rm"
                stroke="#A855F7"
                strokeWidth={3}
                dot={{ fill: "#A855F7", r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="weight"
                stroke="#4FACFE"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={{ fill: "#4FACFE", r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-gray-400 text-sm">
            No sets logged for {progressData?.exercise_name || "this exercise"} yet.
          </div>
        )}
      </div>
    </div>
  );
}
