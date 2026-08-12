"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Exercise } from "@/lib/types";
import { WorkoutLogger } from "@/components/WorkoutLogger";
import { PlusCircle, AlertCircle } from "lucide-react";

export default function WorkoutPage() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getExercises()
      .then((data) => setExercises(data))
      .catch((err) => setError("Failed to load exercise list from backend."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-outfit flex items-center gap-2">
            <PlusCircle className="w-7 h-7 text-accent-cyan" />
            Log Daily Workout
          </h1>
          <p className="text-xs sm:text-sm text-gray-400">
            Record your body weight, select exercises, and enter sets, reps, and weights lifted.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="glass-panel p-12 rounded-2xl text-center text-gray-400">
          <p className="text-sm animate-pulse">Loading exercise library...</p>
        </div>
      ) : error ? (
        <div className="glass-panel p-6 rounded-2xl border border-red-500/30 text-red-300 flex items-center gap-3">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      ) : (
        <WorkoutLogger exercises={exercises} />
      )}
    </div>
  );
}
