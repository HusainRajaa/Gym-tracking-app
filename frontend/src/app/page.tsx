"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { DashboardSummary, VolumePoint, Workout, Exercise } from "@/lib/types";
import { StatsCard } from "@/components/StatsCard";
import { VolumeChart } from "@/components/VolumeChart";
import { OneRmChart } from "@/components/OneRmChart";
import { RecentWorkouts } from "@/components/RecentWorkouts";
import {
  Dumbbell,
  Flame,
  Calendar,
  Scale,
  Plus,
  RefreshCw,
  Camera,
  LogIn,
  Sparkles,
  ShieldCheck,
  UserCheck,
} from "lucide-react";

export default function DashboardPage() {
  const { user, isAuthenticated, isLoading: authLoading, openAuthModal } = useAuth();

  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [volumeHistory, setVolumeHistory] = useState<VolumePoint[]>([]);
  const [recentWorkouts, setRecentWorkouts] = useState<Workout[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (isAuthenticated) {
        const [sumRes, volRes, workRes, exRes] = await Promise.all([
          api.getDashboardSummary(),
          api.getVolumeHistory(),
          api.getWorkouts({ limit: 5 }),
          api.getExercises(),
        ]);
        setSummary(sumRes);
        setVolumeHistory(volRes);
        setRecentWorkouts(workRes);
        setExercises(exRes);
      } else {
        const exRes = await api.getExercises().catch(() => []);
        setExercises(exRes);
        setSummary({
          total_workouts: 0,
          total_volume: 0,
          total_sets: 0,
          workouts_this_month: 0,
          latest_body_weight: undefined,
          pr_count: 0,
        });
        setVolumeHistory([]);
        setRecentWorkouts([]);
      }
    } catch (err: any) {
      console.error(err);
      setError("Unable to connect to backend API. Please make sure the FastAPI server is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      loadData();
    }
  }, [isAuthenticated, authLoading]);

  const handleDeleteWorkout = async (id: number) => {
    if (confirm("Are you sure you want to delete this workout entry?")) {
      try {
        await api.deleteWorkout(id);
        loadData();
      } catch (err) {
        alert("Failed to delete workout.");
      }
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Welcome Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-border relative overflow-hidden bg-gradient-to-r from-card via-card to-card-hover">
        <div className="absolute right-0 top-0 w-96 h-full bg-gradient-to-l from-accent-cyan/10 to-transparent pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 text-xs font-semibold rounded-full bg-accent-cyan/15 text-accent-cyan border border-accent-cyan/30 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5" /> Gym & Fitness Dashboard
              </span>
              {isAuthenticated && user && (
                <span className="px-3 py-1 text-xs font-semibold rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30 flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5" /> {user.full_name || user.username}
                </span>
              )}
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-outfit tracking-tight">
              {isAuthenticated && user ? (
                <>
                  Welcome Back,{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-cyan to-accent-blue">
                    {user.full_name?.split(" ")[0] || user.username}
                  </span>
                </>
              ) : (
                <>
                  Track Your{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-cyan to-accent-blue">
                    Gains
                  </span>{" "}
                  & Progress
                </>
              )}
            </h1>
            <p className="text-sm text-gray-400 mt-1 max-w-xl">
              {isAuthenticated
                ? "Your personalized workout stats, weekly volume metrics, and 1-Rep Max progression."
                : "Log daily workouts, track body weight trends, and analyze strength gains with multi-user isolation."}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <button
                  onClick={loadData}
                  disabled={loading}
                  className="p-3 rounded-xl bg-card border border-border text-gray-300 hover:text-white hover:border-accent-cyan transition-colors"
                  title="Refresh Data"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-accent-cyan" : ""}`} />
                </button>
                <Link
                  href="/workout"
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-blue font-bold text-sm text-background shadow-lg shadow-accent-cyan/20 hover:opacity-90 active:scale-95 transition-all"
                >
                  <Plus className="w-4 h-4" /> Log Workout
                </Link>
              </>
            ) : (
              <button
                onClick={() => openAuthModal("login")}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-blue font-bold text-sm text-background shadow-lg shadow-accent-cyan/20 hover:opacity-90 active:scale-95 transition-all"
              >
                <LogIn className="w-4 h-4" /> Sign In to Track
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Guest Banner if not authenticated */}
      {!authLoading && !isAuthenticated && (
        <div className="p-6 rounded-2xl bg-gradient-to-r from-accent-cyan/10 via-accent-purple/10 to-transparent border border-accent-cyan/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent-cyan/20 border border-accent-cyan/40 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-accent-cyan" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Multi-User Personal Sessions</h3>
              <p className="text-xs text-gray-400">
                Sign in with a password to save workouts, view personal 1RM charts, and keep a 7-day mobile session.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => openAuthModal("login")}
              className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-accent-cyan text-background text-xs font-bold hover:opacity-90 transition-all flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Sign In / Demo</span>
            </button>
          </div>
        </div>
      )}

      {/* Error state alert */}
      {error && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={loadData} className="px-3 py-1 rounded-lg bg-amber-500/20 text-xs font-semibold hover:bg-amber-500/30">
            Retry Connection
          </button>
        </div>
      )}

      {/* Summary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Workouts"
          value={summary?.total_workouts ?? 0}
          subtitle="Logged sessions"
          icon={Dumbbell}
          gradient="from-cyan-500 to-blue-500"
        />
        <StatsCard
          title="Total Weight Lifted"
          value={`${(summary?.total_volume ?? 0).toLocaleString()} kg`}
          subtitle="Cumulative volume"
          icon={Flame}
          gradient="from-purple-500 to-indigo-500"
        />
        <StatsCard
          title="This Month"
          value={summary?.workouts_this_month ?? 0}
          subtitle="Workouts completed"
          icon={Calendar}
          gradient="from-emerald-500 to-teal-500"
        />
        <StatsCard
          title="Current Bodyweight"
          value={summary?.latest_body_weight ? `${summary.latest_body_weight} kg` : "N/A"}
          subtitle="Latest recorded"
          icon={Scale}
          gradient="from-pink-500 to-rose-500"
        />
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <VolumeChart data={volumeHistory} />
        {exercises.length > 0 ? (
          <OneRmChart exercises={exercises} />
        ) : (
          <div className="glass-panel p-6 rounded-2xl border border-border flex items-center justify-center text-gray-400 text-sm">
            Exercise library loading...
          </div>
        )}
      </div>

      {/* Daily Progress Photos / Transformation Section */}
      <div className="glass-panel p-6 rounded-2xl border border-border space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white font-outfit flex items-center gap-2">
              <Camera className="w-5 h-5 text-accent-cyan" /> Daily Progress Photos & Transformation
            </h2>
            <p className="text-xs text-gray-400">Physique progression photos attached to your daily workout logs</p>
          </div>
          {isAuthenticated && (
            <Link
              href="/workout"
              className="text-xs font-semibold text-accent-cyan hover:text-accent-blue transition-colors flex items-center gap-1"
            >
              <Camera className="w-3.5 h-3.5" /> Log Today's Selfie
            </Link>
          )}
        </div>

        {/* Selfie Photos Carousel Grid */}
        {recentWorkouts.filter((w) => !!w.image_url).length > 0 ? (
          <div className="flex items-center gap-4 overflow-x-auto pb-2 pt-1">
            {recentWorkouts
              .filter((w) => !!w.image_url)
              .map((workout) => {
                const imgUrl = api.getImageUrl(workout.image_url);
                return (
                  <div
                    key={workout.id}
                    className="relative w-32 h-44 rounded-xl overflow-hidden border border-border/80 shrink-0 group bg-black/40 shadow-lg"
                  >
                    <img src={imgUrl} alt="Progress Selfie" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-2.5">
                      <span className="text-[11px] font-bold text-white">
                        {new Date(workout.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </span>
                      {workout.body_weight && (
                        <span className="text-[10px] text-accent-cyan font-semibold">{workout.body_weight} kg</span>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        ) : (
          <div className="p-6 text-center border border-dashed border-border rounded-xl bg-card/30">
            <Camera className="w-8 h-8 text-gray-500 mx-auto mb-2 opacity-50" />
            <p className="text-xs font-semibold text-gray-300">No daily progress photos uploaded yet</p>
            <p className="text-[11px] text-gray-500 mt-0.5">Attach a photo when saving your workout session to track your physique transformation!</p>
            {isAuthenticated ? (
              <Link
                href="/workout"
                className="inline-flex items-center gap-1.5 mt-3 px-3.5 py-1.5 rounded-lg bg-accent-cyan/15 text-accent-cyan border border-accent-cyan/30 text-xs font-semibold hover:bg-accent-cyan/25 transition-all"
              >
                <Plus className="w-3.5 h-3.5" /> Upload Today's Photo
              </Link>
            ) : (
              <button
                onClick={() => openAuthModal("login")}
                className="inline-flex items-center gap-1.5 mt-3 px-3.5 py-1.5 rounded-lg bg-accent-cyan/15 text-accent-cyan border border-accent-cyan/30 text-xs font-semibold hover:bg-accent-cyan/25 transition-all"
              >
                <LogIn className="w-3.5 h-3.5" /> Sign in to Upload
              </button>
            )}
          </div>
        )}
      </div>

      {/* Recent Workouts Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white font-outfit">Recent Workouts</h2>
          {isAuthenticated && (
            <Link href="/history" className="text-xs font-semibold text-accent-cyan hover:underline">
              View All History →
            </Link>
          )}
        </div>

        {isAuthenticated ? (
          <RecentWorkouts workouts={recentWorkouts} onDelete={handleDeleteWorkout} />
        ) : (
          <div className="glass-panel p-8 text-center rounded-2xl border border-border">
            <Dumbbell className="w-10 h-10 text-gray-500 mx-auto mb-3 opacity-50" />
            <h3 className="text-sm font-bold text-white">Sign In to See Your Personal Workouts</h3>
            <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
              Each user maintains their own private workout logs, sets, reps, and analytics.
            </p>
            <button
              onClick={() => openAuthModal("login")}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent-cyan text-background text-xs font-bold hover:opacity-90 transition-all"
            >
              <LogIn className="w-4 h-4" /> Sign In / Demo Account
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
