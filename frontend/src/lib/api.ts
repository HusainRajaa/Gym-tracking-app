import {
  Exercise,
  Workout,
  WorkoutCreate,
  DashboardSummary,
  VolumePoint,
  ExerciseProgress,
  User,
  AuthResponse,
  LoginCredentials,
  RegisterCredentials,
} from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

const TOKEN_KEY = "apexlift_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function fetchJson<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = getStoredToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options?.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(url, {
      ...options,
      headers,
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
  // Authentication
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const res = await fetchJson<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    if (res.access_token) {
      setStoredToken(res.access_token);
    }
    return res;
  },

  register: async (credentials: RegisterCredentials): Promise<AuthResponse> => {
    const res = await fetchJson<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    if (res.access_token) {
      setStoredToken(res.access_token);
    }
    return res;
  },

  getMe: (): Promise<User> => {
    return fetchJson<User>("/auth/me");
  },

  logout: (): void => {
    setStoredToken(null);
  },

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

    const token = getStoredToken();
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const url = `${API_BASE_URL}/selfies/upload`;
    const res = await fetch(url, {
      method: "POST",
      headers,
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
