from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.db.session import get_db
from app.models.exercise import Exercise
from app.models.user import User
from app.schemas.exercise import ExerciseCreate, ExerciseResponse
from app.api.deps import get_current_user, get_current_user_optional

router = APIRouter()

@router.get("", response_model=List[ExerciseResponse])
def get_exercises(
    category: Optional[str] = Query(None, description="Filter by muscle category"),
    search: Optional[str] = Query(None, description="Search exercise name"),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional)
):
    query = db.query(Exercise)
    
    if current_user:
        # Show system default exercises (user_id is None) and user's custom exercises
        query = query.filter(or_(Exercise.user_id.is_(None), Exercise.user_id == current_user.id))
    else:
        # Show system default exercises
        query = query.filter(Exercise.user_id.is_(None))

    if category:
        query = query.filter(Exercise.category.ilike(category))
    if search:
        query = query.filter(Exercise.name.ilike(f"%{search}%"))
        
    return query.order_by(Exercise.category, Exercise.name).all()

@router.post("", response_model=ExerciseResponse, status_code=status.HTTP_201_CREATED)
def create_exercise(
    exercise_in: ExerciseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing = db.query(Exercise).filter(
        Exercise.name.ilike(exercise_in.name),
        or_(Exercise.user_id.is_(None), Exercise.user_id == current_user.id)
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Exercise with name '{exercise_in.name}' already exists."
        )
    
    exercise = Exercise(
        **exercise_in.model_dump(),
        is_custom=True,
        user_id=current_user.id
    )
    db.add(exercise)
    db.commit()
    db.refresh(exercise)
    return exercise
