"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { Exercise } from "@/lib/types";
import { WorkoutLogger } from "@/components/WorkoutLogger";
import { PlusCircle, AlertCircle, LogIn, Lock, Sparkles } from "lucide-react";

export default function WorkoutPage() {
  const { isAuthenticated, isLoading: authLoading, openAuthModal } = useAuth();
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getExercises()
      .then((data) => setExercises(data))
      .catch(() => setError("Failed to load exercise list from backend."))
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

      {!authLoading && !isAuthenticated ? (
        <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-accent-cyan/30 text-center max-w-lg mx-auto bg-card/80">
          <div className="w-14 h-14 rounded-2xl bg-accent-cyan/15 border border-accent-cyan/30 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7 text-accent-cyan" />
          </div>
          <h2 className="text-xl font-bold text-white font-outfit mb-2">
            Sign In to Record Your Workout
          </h2>
          <p className="text-xs text-gray-400 mb-6">
            Your workout sets, volume calculations, and progress photos are securely saved to your personal account.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => openAuthModal("login")}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-blue font-bold text-sm text-background shadow-lg shadow-accent-cyan/20 hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In / Register</span>
            </button>
          </div>
        </div>
      ) : loading ? (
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
