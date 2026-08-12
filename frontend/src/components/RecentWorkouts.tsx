"use client";

import { useState } from "react";
import Link from "next/link";
import { Workout } from "@/lib/types";
import { api } from "@/lib/api";
import { Calendar, Dumbbell, Scale, Camera, X } from "lucide-react";

interface RecentWorkoutsProps {
  workouts: Workout[];
  onDelete?: (id: number) => void;
}

export function RecentWorkouts({ workouts, onDelete }: RecentWorkoutsProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<{ url: string; date: string } | null>(null);

  if (!workouts || workouts.length === 0) {
    return (
      <div className="glass-panel p-8 rounded-2xl border border-border text-center">
        <Dumbbell className="w-12 h-12 text-gray-500 mx-auto mb-3 opacity-60" />
        <h4 className="text-base font-semibold text-white">No workouts recorded yet</h4>
        <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
          Start logging your training sessions to build your workout history and see your gains over time!
        </p>
        <Link
          href="/workout"
          className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-blue font-semibold text-xs text-background shadow-md shadow-accent-cyan/20 hover:opacity-90 transition-all"
        >
          Log First Workout
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {workouts.map((workout) => {
        // Group sets by exercise name for clean presentation
        const exerciseGroups: { [key: string]: typeof workout.sets } = {};
        workout.sets.forEach((set) => {
          const exName = set.exercise?.name || "Unknown Exercise";
          if (!exerciseGroups[exName]) exerciseGroups[exName] = [];
          exerciseGroups[exName].push(set);
        });

        const totalWeightLifted = workout.sets.reduce((sum, s) => sum + s.weight * s.reps, 0);
        const imageUrl = api.getImageUrl(workout.image_url);

        return (
          <div
            key={workout.id}
            className="glass-panel p-5 rounded-2xl border border-border glass-card-hover flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="flex flex-col sm:flex-row items-start gap-4 flex-1">
              {/* Daily Progress Selfie Thumbnail */}
              {imageUrl && (
                <div
                  onClick={() => setSelectedPhoto({ url: imageUrl, date: workout.date })}
                  className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border border-border/80 cursor-pointer group shrink-0 bg-black/40"
                  title="Click to view full progress photo"
                >
                  <img src={imageUrl} alt="Daily Selfie" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                    <Camera className="w-5 h-5" />
                  </div>
                  <span className="absolute bottom-1 right-1 bg-black/70 text-[9px] font-bold text-accent-cyan px-1.5 py-0.5 rounded">
                    Photo
                  </span>
                </div>
              )}

              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-accent-cyan bg-accent-cyan/10 px-3 py-1 rounded-full border border-accent-cyan/20">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(workout.date).toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>

                  {workout.body_weight && (
                    <span className="flex items-center gap-1 text-xs text-gray-300 bg-card px-2.5 py-1 rounded-full border border-border">
                      <Scale className="w-3.5 h-3.5 text-accent-purple" />
                      {workout.body_weight} kg
                    </span>
                  )}

                  <span className="text-xs text-gray-400 font-medium">
                    {workout.sets.length} total sets • {totalWeightLifted.toLocaleString()} volume
                  </span>
                </div>

                {/* Exercise badges summary */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {Object.entries(exerciseGroups).map(([exName, sets]) => (
                    <span
                      key={exName}
                      className="text-xs px-2.5 py-1 rounded-lg bg-card-hover text-gray-200 border border-border/80 flex items-center gap-1.5"
                    >
                      <span className="font-semibold text-white">{exName}</span>
                      <span className="text-gray-400 text-[11px]">
                        ({sets.length} {sets.length === 1 ? "set" : "sets"})
                      </span>
                    </span>
                  ))}
                </div>

                {workout.notes && (
                  <p className="text-xs text-gray-400 italic pt-1">"{workout.notes}"</p>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 self-end md:self-center">
              {onDelete && (
                <button
                  onClick={() => onDelete(workout.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-400 hover:bg-red-500/10 border border-red-500/20 transition-colors"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        );
      })}

      {/* Lightbox Photo Preview Modal */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="glass-panel max-w-lg w-full p-4 rounded-3xl border border-border relative flex flex-col items-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-black/60 text-white hover:bg-black/90 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-full h-96 rounded-2xl overflow-hidden bg-black mb-3">
              <img src={selectedPhoto.url} alt="Full resolution progress selfie" className="w-full h-full object-contain" />
            </div>

            <div className="flex items-center justify-between w-full px-2 text-xs text-gray-300 font-semibold">
              <span className="flex items-center gap-1.5 text-accent-cyan">
                <Camera className="w-4 h-4" /> Progress Selfie
              </span>
              <span>
                {new Date(selectedPhoto.date).toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
