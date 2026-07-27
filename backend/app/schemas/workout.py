from datetime import date, datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict
from app.schemas.exercise import ExerciseResponse

class WorkoutSetBase(BaseModel):
    exercise_id: int
    set_order: int = 1
    weight: float
    reps: int
    rpe: Optional[float] = None
    notes: Optional[str] = None

class WorkoutSetCreate(WorkoutSetBase):
    pass

class WorkoutSetResponse(WorkoutSetBase):
    id: int
    workout_id: int
    exercise: ExerciseResponse

    model_config = ConfigDict(from_attributes=True)

class WorkoutBase(BaseModel):
    date: date
    body_weight: Optional[float] = None
    image_url: Optional[str] = None
    notes: Optional[str] = None

class WorkoutCreate(WorkoutBase):
    sets: List[WorkoutSetCreate] = []

class WorkoutResponse(WorkoutBase):
    id: int
    created_at: datetime
    sets: List[WorkoutSetResponse] = []

    model_config = ConfigDict(from_attributes=True)
