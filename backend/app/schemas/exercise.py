from typing import Optional
from pydantic import BaseModel, ConfigDict

class ExerciseBase(BaseModel):
    name: str
    category: str
    equipment: str = "Barbell"
    description: Optional[str] = None
    is_custom: bool = False

class ExerciseCreate(ExerciseBase):
    pass

class ExerciseResponse(ExerciseBase):
    id: int

    model_config = ConfigDict(from_attributes=True)
