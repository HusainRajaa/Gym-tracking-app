"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Exercise } from "@/lib/types";
import { BookOpen, Plus, Search, Dumbbell, Tag, ShieldCheck } from "lucide-react";

export default function ExercisesPage() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  // Modal for creating custom exercise
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [newExName, setNewExName] = useState<string>("");
  const [newExCategory, setNewExCategory] = useState<string>("Chest");
  const [newExEquipment, setNewExEquipment] = useState<string>("Barbell");
  const [creating, setCreating] = useState<boolean>(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const categories = ["All", "Chest", "Back", "Legs", "Shoulders", "Arms", "Core", "Cardio"];

  const loadExercises = async () => {
    setLoading(true);
    try {
      const data = await api.getExercises(
        selectedCategory !== "All" ? selectedCategory : undefined,
        searchQuery || undefined
      );
      setExercises(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExercises();
  }, [selectedCategory, searchQuery]);

  const handleCreateExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExName.trim()) return;

    setCreating(true);
    setModalError(null);

    try {
      await api.createExercise({
        name: newExName.trim(),
        category: newExCategory,
        equipment: newExEquipment,
      });
      setIsModalOpen(false);
      setNewExName("");
      loadExercises();
    } catch (err: any) {
      setModalError(err.message || "Failed to create exercise.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="glass-panel p-6 rounded-2xl border border-border flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white font-outfit flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-accent-cyan" />
            Exercise Library
          </h1>
          <p className="text-xs text-gray-400">Browse standard exercises by category or add your own custom movements</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-blue font-bold text-xs text-background shadow-md shadow-accent-cyan/20 hover:opacity-90 transition-all self-start md:self-auto"
        >
          <Plus className="w-4 h-4" /> Add Custom Exercise
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search exercises..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-card border border-border text-white text-xs rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:border-accent-cyan"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? "bg-accent-cyan/20 text-accent-cyan border border-accent-cyan/40"
                  : "bg-card text-gray-400 hover:text-white border border-border"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Exercise Grid */}
      {loading ? (
        <div className="glass-panel p-12 rounded-2xl text-center text-gray-400">
          <p className="text-sm animate-pulse">Loading exercise library...</p>
        </div>
      ) : exercises.length === 0 ? (
        <div className="glass-panel p-12 rounded-2xl text-center text-gray-400">
          <Dumbbell className="w-10 h-10 text-gray-500 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No exercises found matching your search criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {exercises.map((ex) => (
            <div key={ex.id} className="glass-panel p-4 rounded-2xl border border-border glass-card-hover flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-bold text-white font-outfit text-base">{ex.name}</h3>
                  {ex.is_custom ? (
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                      Custom
                    </span>
                  ) : (
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-cyan-500/10 text-accent-cyan border border-cyan-500/20">
                      Standard
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <span className="bg-card px-2.5 py-1 rounded-md border border-border flex items-center gap-1">
                    <Tag className="w-3 h-3 text-accent-cyan" /> {ex.category}
                  </span>
                  <span className="bg-card px-2.5 py-1 rounded-md border border-border">
                    {ex.equipment}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal for Creating Custom Exercise */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel max-w-md w-full p-6 rounded-3xl border border-border shadow-2xl space-y-4">
            <h3 className="text-xl font-bold text-white font-outfit flex items-center gap-2">
              <Plus className="w-5 h-5 text-accent-cyan" /> Add Custom Exercise
            </h3>

            {modalError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
                {modalError}
              </div>
            )}

            <form onSubmit={handleCreateExercise} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Exercise Name</label>
                <input
                  type="text"
                  placeholder="e.g. Bulgarian Split Squat"
                  value={newExName}
                  onChange={(e) => setNewExName(e.target.value)}
                  required
                  className="w-full bg-card border border-border text-white text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-accent-cyan"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Category</label>
                <select
                  value={newExCategory}
                  onChange={(e) => setNewExCategory(e.target.value)}
                  className="w-full bg-card border border-border text-white text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-accent-cyan"
                >
                  {categories.filter((c) => c !== "All").map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Equipment</label>
                <select
                  value={newExEquipment}
                  onChange={(e) => setNewExEquipment(e.target.value)}
                  className="w-full bg-card border border-border text-white text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-accent-cyan"
                >
                  <option value="Barbell">Barbell</option>
                  <option value="Dumbbell">Dumbbell</option>
                  <option value="Cable">Cable</option>
                  <option value="Machine">Machine</option>
                  <option value="Bodyweight">Bodyweight</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-blue font-bold text-xs text-background shadow-md shadow-accent-cyan/20 hover:opacity-90"
                >
                  {creating ? "Saving..." : "Save Exercise"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
