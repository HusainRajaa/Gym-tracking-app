"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Workout, Exercise } from "@/lib/types";
import { RecentWorkouts } from "@/components/RecentWorkouts";
import { History, Filter, Search, Calendar } from "lucide-react";

export default function HistoryPage() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>("all");
  const [loading, setLoading] = useState<boolean>(true);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const exId = selectedExerciseId !== "all" ? Number(selectedExerciseId) : undefined;
      const data = await api.getWorkouts({ exercise_id: exId, limit: 100 });
      setWorkouts(data);
    } catch (err) {
      console.error("Error loading workout history:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.getExercises().then((res) => setExercises(res)).catch((e) => console.error(e));
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [selectedExerciseId]);

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this workout log?")) {
      try {
        await api.deleteWorkout(id);
        fetchHistory();
      } catch (err) {
        alert("Failed to delete workout.");
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Controls */}
      <div className="glass-panel p-6 rounded-2xl border border-border">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-white font-outfit flex items-center gap-2">
              <History className="w-6 h-6 text-accent-purple" />
              Workout History Log
            </h1>
            <p className="text-xs text-gray-400">View all past sessions, reps, weights, and body weight logs</p>
          </div>

          {/* Exercise Filter Dropdown */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={selectedExerciseId}
              onChange={(e) => setSelectedExerciseId(e.target.value)}
              className="bg-card border border-border text-white text-sm rounded-xl px-4 py-2 focus:outline-none focus:border-accent-cyan"
            >
              <option value="all">All Exercises</option>
              {exercises.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* History List */}
      {loading ? (
        <div className="glass-panel p-12 rounded-2xl text-center text-gray-400">
          <p className="text-sm animate-pulse">Loading workout history...</p>
        </div>
      ) : (
        <RecentWorkouts workouts={workouts} onDelete={handleDelete} />
      )}
    </div>
  );
}
