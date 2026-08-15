"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { Workout, Exercise } from "@/lib/types";
import { RecentWorkouts } from "@/components/RecentWorkouts";
import { History, Filter, LogIn, Lock } from "lucide-react";

export default function HistoryPage() {
  const { isAuthenticated, isLoading: authLoading, openAuthModal } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>("all");
  const [loading, setLoading] = useState<boolean>(true);

  const fetchHistory = async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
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
    if (!authLoading) {
      fetchHistory();
    }
  }, [selectedExerciseId, isAuthenticated, authLoading]);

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
          {isAuthenticated && (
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
          )}
        </div>
      </div>

      {!authLoading && !isAuthenticated ? (
        <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-accent-purple/30 text-center max-w-lg mx-auto bg-card/80">
          <div className="w-14 h-14 rounded-2xl bg-accent-purple/15 border border-accent-purple/30 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7 text-accent-purple" />
          </div>
          <h2 className="text-xl font-bold text-white font-outfit mb-2">
            Sign In to View Workout History
          </h2>
          <p className="text-xs text-gray-400 mb-6">
            Log in with your user credentials to see all your past sets, reps, dates, and progress photos.
          </p>
          <button
            onClick={() => openAuthModal("login")}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-blue font-bold text-sm text-background shadow-lg shadow-accent-cyan/20 hover:opacity-90 active:scale-95 transition-all inline-flex items-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In / Demo</span>
          </button>
        </div>
      ) : loading ? (
        <div className="glass-panel p-12 rounded-2xl text-center text-gray-400">
          <p className="text-sm animate-pulse">Loading workout history...</p>
        </div>
      ) : (
        <RecentWorkouts workouts={workouts} onDelete={handleDelete} />
      )}
    </div>
  );
}
