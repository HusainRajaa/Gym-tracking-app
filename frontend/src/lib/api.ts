import { Exercise, Workout, WorkoutCreate, DashboardSummary, VolumePoint, ExerciseProgress } from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

async function fetchJson<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(errorData.detail || `HTTP Error ${res.status}`);
    }

    return await res.json();
  } catch (err: any) {
    console.error(`API Fetch Error [${endpoint}]:`, err);
    throw err;
  }
}

export const api = {
  // Exercises
  getExercises: (category?: string, search?: string) => {
    const params = new URLSearchParams();
    if (category) params.append("category", category);
    if (search) params.append("search", search);
    const query = params.toString() ? `?${params.toString()}` : "";
    return fetchJson<Exercise[]>(`/exercises${query}`);
  },

  createExercise: (exercise: { name: string; category: string; equipment: string; description?: string }) => {
    return fetchJson<Exercise>("/exercises", {
      method: "POST",
      body: JSON.stringify(exercise),
    });
  },

  // Workouts
  getWorkouts: (params?: { skip?: number; limit?: number; exercise_id?: number }) => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined) queryParams.append("skip", params.skip.toString());
    if (params?.limit !== undefined) queryParams.append("limit", params.limit.toString());
    if (params?.exercise_id) queryParams.append("exercise_id", params.exercise_id.toString());
    const query = queryParams.toString() ? `?${queryParams.toString()}` : "";
    return fetchJson<Workout[]>(`/workouts${query}`);
  },

  getWorkoutById: (id: number) => {
    return fetchJson<Workout>(`/workouts/${id}`);
  },

  createWorkout: (workout: WorkoutCreate) => {
    return fetchJson<Workout>("/workouts", {
      method: "POST",
      body: JSON.stringify(workout),
    });
  },

  deleteWorkout: (id: number) => {
    return fetchJson<void>(`/workouts/${id}`, {
      method: "DELETE",
    });
  },

  // Selfies / File Upload
  uploadSelfie: async (file: File): Promise<{ image_url: string }> => {
    const formData = new FormData();
    formData.append("file", file);

    const url = `${API_BASE_URL}/selfies/upload`;
    const res = await fetch(url, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: "Upload failed" }));
      throw new Error(err.detail || "Failed to upload selfie photo");
    }
    return res.json();
  },

  // Helper to format backend image paths into full URL
  getImageUrl: (imagePath?: string): string => {
    if (!imagePath) return "";
    if (imagePath.startsWith("http://") || imagePath.startsWith("https://") || imagePath.startsWith("data:")) {
      return imagePath;
    }
    const backendOrigin = API_BASE_URL.replace(/\/api\/v1\/?$/, "");
    return `${backendOrigin}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
  },

  // Dashboard & Stats
  getDashboardSummary: () => {
    return fetchJson<DashboardSummary>("/dashboard/summary");
  },

  getVolumeHistory: () => {
    return fetchJson<VolumePoint[]>("/dashboard/volume-history");
  },

  getExerciseProgress: (exerciseId: number) => {
    return fetchJson<ExerciseProgress>(`/dashboard/exercise-progress/${exerciseId}`);
  },
};
