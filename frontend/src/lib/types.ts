export interface User {
  id: number;
  email: string;
  username: string;
  full_name?: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface LoginCredentials {
  username_or_email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  username: string;
  password: string;
  full_name?: string;
}

export interface Exercise {
  id: int;
  name: string;
  category: string;
  equipment: string;
  description?: string;
  is_custom: boolean;
}

export type int = number;

export interface WorkoutSet {
  id?: number;
  exercise_id: number;
  set_order: number;
  weight: number;
  reps: number;
  rpe?: number;
  notes?: string;
  exercise?: Exercise;
}

export interface Workout {
  id: number;
  date: string;
  body_weight?: number;
  image_url?: string;
  notes?: string;
  created_at: string;
  sets: WorkoutSet[];
}

export interface WorkoutCreate {
  date: string;
  body_weight?: number;
  image_url?: string;
  notes?: string;
  sets: {
    exercise_id: number;
    set_order: number;
    weight: number;
    reps: number;
    rpe?: number;
    notes?: string;
  }[];
}

export interface DashboardSummary {
  total_workouts: number;
  total_volume: number;
  total_sets: number;
  workouts_this_month: number;
  latest_body_weight?: number;
  pr_count: number;
}

export interface VolumePoint {
  date: string;
  volume: number;
  workouts_count: number;
}

export interface OneRmPoint {
  date: string;
  weight: number;
  reps: number;
  estimated_1rm: number;
}

export interface ExerciseProgress {
  exercise_id: number;
  exercise_name: string;
  category: string;
  max_weight: number;
  max_estimated_1rm: number;
  history: OneRmPoint[];
}
