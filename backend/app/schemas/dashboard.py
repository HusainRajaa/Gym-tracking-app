from datetime import date
from typing import List, Optional
from pydantic import BaseModel

class DashboardSummary(BaseModel):
    total_workouts: int
    total_volume: float
    total_sets: int
    workouts_this_month: int
    latest_body_weight: Optional[float] = None
    pr_count: int

class VolumePoint(BaseModel):
    date: date
    volume: float
    workouts_count: int

class OneRmPoint(BaseModel):
    date: date
    weight: float
    reps: int
    estimated_1rm: float

class ExerciseProgress(BaseModel):
    exercise_id: int
    exercise_name: str
    category: str
    max_weight: float
    max_estimated_1rm: float
    history: List[OneRmPoint]
