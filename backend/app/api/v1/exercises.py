from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.exercise import Exercise
from app.schemas.exercise import ExerciseCreate, ExerciseResponse

router = APIRouter()

@router.get("", response_model=List[ExerciseResponse])
def get_exercises(
    category: Optional[str] = Query(None, description="Filter by muscle category"),
    search: Optional[str] = Query(None, description="Search exercise name"),
    db: Session = Depends(get_db)
):
    query = db.query(Exercise)
    if category:
        query = query.filter(Exercise.category.ilike(category))
    if search:
        query = query.filter(Exercise.name.ilike(f"%{search}%"))
    return query.order_by(Exercise.category, Exercise.name).all()

@router.post("", response_model=ExerciseResponse, status_code=status.HTTP_201_CREATED)
def create_exercise(
    exercise_in: ExerciseCreate,
    db: Session = Depends(get_db)
):
    existing = db.query(Exercise).filter(Exercise.name.ilike(exercise_in.name)).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Exercise with name '{exercise_in.name}' already exists."
        )
    
    exercise = Exercise(**exercise_in.model_dump())
    exercise.is_custom = True
    db.add(exercise)
    db.commit()
    db.refresh(exercise)
    return exercise
