"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Exercise, WorkoutCreate } from "@/lib/types";
import { api } from "@/lib/api";
import { Plus, Trash2, Dumbbell, Calendar, Scale, CheckCircle2, AlertCircle, Camera, Upload, X, Image as ImageIcon } from "lucide-react";

interface ExerciseBlock {
  exercise_id: number;
  sets: {
    weight: number;
    reps: number;
    rpe?: number;
    notes?: string;
  }[];
}

interface WorkoutLoggerProps {
  exercises: Exercise[];
}

export function WorkoutLogger({ exercises }: WorkoutLoggerProps) {
  const router = useRouter();

  const [date, setDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [bodyWeight, setBodyWeight] = useState<string>("");
  const [workoutNotes, setWorkoutNotes] = useState<string>("");
  
  // Daily Progress Photo / Selfie State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFilePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setSelectedFile(null);
    setFilePreview(null);
  };

  // Exercise blocks
  const [exerciseBlocks, setExerciseBlocks] = useState<ExerciseBlock[]>([
    {
      exercise_id: exercises[0]?.id || 1,
      sets: [
        { weight: 60, reps: 10, rpe: 8 },
        { weight: 60, reps: 10, rpe: 8 },
        { weight: 60, reps: 8, rpe: 9 },
      ],
    },
  ]);

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Add exercise block
  const handleAddExerciseBlock = () => {
    // Pick the next available exercise or default
    const currentSelectedIds = exerciseBlocks.map((b) => b.exercise_id);
    const available = exercises.find((e) => !currentSelectedIds.includes(e.id)) || exercises[0];

    setExerciseBlocks([
      ...exerciseBlocks,
      {
        exercise_id: available?.id || 1,
        sets: [{ weight: 50, reps: 10, rpe: 8 }],
      },
    ]);
  };

  // Remove exercise block
  const handleRemoveExerciseBlock = (index: number) => {
    if (exerciseBlocks.length === 1) return;
    setExerciseBlocks(exerciseBlocks.filter((_, i) => i !== index));
  };

  // Change exercise for block
  const handleExerciseChange = (blockIndex: number, exerciseId: number) => {
    const updated = [...exerciseBlocks];
    updated[blockIndex].exercise_id = exerciseId;
    setExerciseBlocks(updated);
  };

  // Add set to block
  const handleAddSet = (blockIndex: number) => {
    const updated = [...exerciseBlocks];
    const lastSet = updated[blockIndex].sets[updated[blockIndex].sets.length - 1];
    updated[blockIndex].sets.push({
      weight: lastSet ? lastSet.weight : 50,
      reps: lastSet ? lastSet.reps : 10,
      rpe: lastSet ? lastSet.rpe : 8,
    });
    setExerciseBlocks(updated);
  };

  // Remove set from block
  const handleRemoveSet = (blockIndex: number, setIndex: number) => {
    const updated = [...exerciseBlocks];
    if (updated[blockIndex].sets.length === 1) return;
    updated[blockIndex].sets = updated[blockIndex].sets.filter((_, i) => i !== setIndex);
    setExerciseBlocks(updated);
  };

  // Update set field
  const handleSetFieldChange = (
    blockIndex: number,
    setIndex: number,
    field: "weight" | "reps" | "rpe",
    value: number
  ) => {
    const updated = [...exerciseBlocks];
    updated[blockIndex].sets[setIndex][field] = value;
    setExerciseBlocks(updated);
  };

  // Calculate session metrics
  const totalSetsCount = exerciseBlocks.reduce((acc, b) => acc + b.sets.length, 0);
  const totalVolume = exerciseBlocks.reduce(
    (acc, b) => acc + b.sets.reduce((sAcc, s) => sAcc + (s.weight || 0) * (s.reps || 0), 0),
    0
  );

  // Submit workout
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    // Build flattened sets array with set_order per exercise
    const flattenedSets: WorkoutCreate["sets"] = [];

    exerciseBlocks.forEach((block) => {
      block.sets.forEach((set, setIdx) => {
        flattenedSets.push({
          exercise_id: block.exercise_id,
          set_order: setIdx + 1,
          weight: Number(set.weight) || 0,
          reps: Number(set.reps) || 0,
          rpe: set.rpe ? Number(set.rpe) : undefined,
        });
      });
    });

    let uploadedImageUrl: string | undefined = undefined;

    try {
      if (selectedFile) {
        const uploadRes = await api.uploadSelfie(selectedFile);
        uploadedImageUrl = uploadRes.image_url;
      }

      const payload: WorkoutCreate = {
        date,
        body_weight: bodyWeight ? parseFloat(bodyWeight) : undefined,
        image_url: uploadedImageUrl,
        notes: workoutNotes || undefined,
        sets: flattenedSets,
      };

      await api.createWorkout(payload);
      setSuccessMsg("Workout logged successfully!");
      setTimeout(() => {
        router.push("/");
      }, 1200);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to log workout.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto">
      {/* Alert Messages */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Header Info Panel */}
      <div className="glass-panel p-6 rounded-2xl border border-border">
        <h2 className="text-xl font-bold text-white font-outfit mb-4 flex items-center gap-2">
          <Dumbbell className="w-6 h-6 text-accent-cyan" />
          Session Setup
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Date */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-accent-cyan" /> Workout Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full bg-card border border-border text-white text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-accent-cyan transition-colors"
            />
          </div>

          {/* Body Weight */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5 flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-accent-purple" /> Body Weight (kg)
            </label>
            <input
              type="number"
              step="0.1"
              placeholder="e.g. 75.5"
              value={bodyWeight}
              onChange={(e) => setBodyWeight(e.target.value)}
              className="w-full bg-card border border-border text-white text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-accent-cyan transition-colors"
            />
          </div>
        </div>

        {/* Daily Progress Photo / Selfie Upload */}
        <div className="mt-5 pt-4 border-t border-border/60">
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-accent-cyan" /> Daily Progress Selfie / Photo (Optional)
            </span>
            <span className="text-[10px] text-gray-500 lowercase">Supports JPG, PNG, WEBP</span>
          </label>

          {filePreview ? (
            <div className="relative w-full max-w-xs h-48 rounded-2xl overflow-hidden border border-border group bg-black/40">
              <img src={filePreview} alt="Selfie preview" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="px-3 py-1.5 rounded-lg bg-red-500/80 text-white text-xs font-bold flex items-center gap-1 hover:bg-red-600 transition-colors"
                >
                  <X className="w-4 h-4" /> Remove Photo
                </button>
              </div>
              <span className="absolute bottom-2 left-2 bg-black/70 text-white text-[10px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Ready to save
              </span>
            </div>
          ) : (
            <label className="relative flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border hover:border-accent-cyan/60 rounded-2xl cursor-pointer bg-card/40 hover:bg-card-hover/40 transition-all group">
              <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                <div className="w-10 h-10 rounded-xl bg-accent-cyan/10 text-accent-cyan flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-xs font-semibold text-gray-300">
                  <span className="text-accent-cyan">Take photo</span> or upload from device
                </p>
                <p className="text-[10px] text-gray-500 mt-0.5">Track your physique transformation over time</p>
              </div>
              <input
                type="file"
                accept="image/*"
                capture="user"
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>
          )}
        </div>

        {/* Workout Notes */}
        <div className="mt-4">
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
            Session Notes (Optional)
          </label>
          <input
            type="text"
            placeholder="e.g. Great energy today, felt strong on bench press!"
            value={workoutNotes}
            onChange={(e) => setWorkoutNotes(e.target.value)}
            className="w-full bg-card border border-border text-white text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-accent-cyan transition-colors"
          />
        </div>
      </div>

      {/* Exercise Blocks */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white font-outfit">Exercises ({exerciseBlocks.length})</h3>
          <div className="text-xs text-gray-400">
            {totalSetsCount} Total Sets • {totalVolume.toLocaleString()} Total Volume
          </div>
        </div>

        {exerciseBlocks.map((block, bIdx) => {
          const selectedExercise = exercises.find((e) => e.id === block.exercise_id);
          const blockVolume = block.sets.reduce((acc, s) => acc + (s.weight || 0) * (s.reps || 0), 0);

          return (
            <div key={bIdx} className="glass-panel p-5 rounded-2xl border border-border relative">
              {/* Exercise Selector Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-4 border-b border-border/60">
                <div className="flex items-center gap-3 flex-1">
                  <span className="w-7 h-7 rounded-lg bg-accent-cyan/20 text-accent-cyan font-bold text-xs flex items-center justify-center">
                    #{bIdx + 1}
                  </span>

                  <select
                    value={block.exercise_id}
                    onChange={(e) => handleExerciseChange(bIdx, Number(e.target.value))}
                    className="bg-card border border-border text-white font-semibold text-base rounded-xl px-4 py-2 focus:outline-none focus:border-accent-cyan transition-colors flex-1 max-w-md"
                  >
                    {exercises.map((ex) => (
                      <option key={ex.id} value={ex.id}>
                        {ex.name} ({ex.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <span className="text-xs text-gray-400 font-medium bg-card px-3 py-1 rounded-full border border-border">
                    {blockVolume.toLocaleString()} volume
                  </span>

                  {exerciseBlocks.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveExerciseBlock(bIdx)}
                      className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                      title="Remove exercise block"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Set Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-gray-400 uppercase tracking-wider border-b border-border/40">
                      <th className="pb-2 w-12 text-center">Set</th>
                      <th className="pb-2">Weight (kg)</th>
                      <th className="pb-2">Reps</th>
                      <th className="pb-2 w-24">RPE (1-10)</th>
                      <th className="pb-2 w-12 text-right"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/20">
                    {block.sets.map((set, sIdx) => (
                      <tr key={sIdx} className="hover:bg-card-hover/40 transition-colors">
                        <td className="py-2.5 font-bold text-center text-gray-300">
                          {sIdx + 1}
                        </td>

                        <td className="py-2.5 pr-2">
                          <input
                            type="number"
                            step="0.5"
                            value={set.weight}
                            onChange={(e) => handleSetFieldChange(bIdx, sIdx, "weight", parseFloat(e.target.value) || 0)}
                            className="w-full bg-card border border-border text-white text-sm font-semibold rounded-lg px-3 py-1.5 focus:outline-none focus:border-accent-cyan"
                          />
                        </td>

                        <td className="py-2.5 pr-2">
                          <input
                            type="number"
                            value={set.reps}
                            onChange={(e) => handleSetFieldChange(bIdx, sIdx, "reps", parseInt(e.target.value) || 0)}
                            className="w-full bg-card border border-border text-white text-sm font-semibold rounded-lg px-3 py-1.5 focus:outline-none focus:border-accent-cyan"
                          />
                        </td>

                        <td className="py-2.5 pr-2">
                          <input
                            type="number"
                            step="0.5"
                            min="1"
                            max="10"
                            placeholder="8"
                            value={set.rpe || ""}
                            onChange={(e) => handleSetFieldChange(bIdx, sIdx, "rpe", parseFloat(e.target.value) || 0)}
                            className="w-full bg-card border border-border text-gray-300 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-accent-cyan"
                          />
                        </td>

                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveSet(bIdx, sIdx)}
                            disabled={block.sets.length === 1}
                            className="text-gray-500 hover:text-red-400 disabled:opacity-30 transition-colors p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Add Set Button */}
              <button
                type="button"
                onClick={() => handleAddSet(bIdx)}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-accent-cyan hover:text-accent-blue transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> Add Set
              </button>
            </div>
          );
        })}

        {/* Add Exercise Button */}
        <button
          type="button"
          onClick={handleAddExerciseBlock}
          className="w-full py-3.5 rounded-2xl border-2 border-dashed border-border hover:border-accent-cyan/50 text-gray-300 hover:text-accent-cyan text-sm font-semibold flex items-center justify-center gap-2 transition-all bg-card/40"
        >
          <Plus className="w-4 h-4" /> Add Another Exercise
        </button>
      </div>

      {/* Submit Action Bar */}
      <div className="sticky bottom-4 glass-panel p-4 rounded-2xl border border-border shadow-2xl flex items-center justify-between gap-4">
        <div>
          <span className="text-xs text-gray-400">Total Volume</span>
          <p className="text-lg font-extrabold text-white font-outfit">{totalVolume.toLocaleString()}</p>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="px-8 py-3 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-blue font-bold text-sm text-background shadow-lg shadow-accent-cyan/25 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50"
        >
          {submitting ? "Saving Session..." : "Save Workout Session"}
        </button>
      </div>
    </form>
  );
}
