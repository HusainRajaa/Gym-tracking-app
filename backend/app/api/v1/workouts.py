from typing import List, Optional
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload
from app.db.session import get_db
from app.models.workout import Workout
from app.models.set import WorkoutSet
from app.models.exercise import Exercise
from app.models.user import User
from app.schemas.workout import WorkoutCreate, WorkoutResponse
from app.api.deps import get_current_user

router = APIRouter()

@router.get("", response_model=List[WorkoutResponse])
def get_workouts(
    skip: int = 0,
    limit: int = 50,
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None),
    exercise_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Workout).options(
        joinedload(Workout.sets).joinedload(WorkoutSet.exercise)
    ).filter(Workout.user_id == current_user.id)
    
    if start_date:
        query = query.filter(Workout.date >= start_date)
    if end_date:
        query = query.filter(Workout.date <= end_date)
    if exercise_id:
        query = query.filter(Workout.sets.any(WorkoutSet.exercise_id == exercise_id))

    workouts = query.order_by(Workout.date.desc(), Workout.id.desc()).offset(skip).limit(limit).all()
    return workouts

@router.post("", response_model=WorkoutResponse, status_code=status.HTTP_201_CREATED)
def create_workout(
    workout_in: WorkoutCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify exercise IDs exist
    exercise_ids = {s.exercise_id for s in workout_in.sets}
    if exercise_ids:
        existing_exercises = db.query(Exercise.id).filter(Exercise.id.in_(exercise_ids)).all()
        existing_ids = {e.id for e in existing_exercises}
        missing_ids = exercise_ids - existing_ids
        if missing_ids:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Exercise IDs not found: {list(missing_ids)}"
            )

    workout = Workout(
        user_id=current_user.id,
        date=workout_in.date,
        body_weight=workout_in.body_weight,
        image_url=workout_in.image_url,
        notes=workout_in.notes
    )
    db.add(workout)
    db.flush()  # assign workout.id

    for set_data in workout_in.sets:
        db_set = WorkoutSet(
            workout_id=workout.id,
            exercise_id=set_data.exercise_id,
            set_order=set_data.set_order,
            weight=set_data.weight,
            reps=set_data.reps,
            rpe=set_data.rpe,
            notes=set_data.notes
        )
        db.add(db_set)

    db.commit()
    
    # Reload with joined options for clean response payload
    reloaded_workout = db.query(Workout).options(
        joinedload(Workout.sets).joinedload(WorkoutSet.exercise)
    ).filter(Workout.id == workout.id).first()

    return reloaded_workout

@router.get("/{workout_id}", response_model=WorkoutResponse)
def get_workout(
    workout_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    workout = db.query(Workout).options(
        joinedload(Workout.sets).joinedload(WorkoutSet.exercise)
    ).filter(Workout.id == workout_id, Workout.user_id == current_user.id).first()
    
    if not workout:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Workout with ID {workout_id} not found"
        )
    return workout

@router.delete("/{workout_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_workout(
    workout_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    workout = db.query(Workout).filter(
        Workout.id == workout_id,
        Workout.user_id == current_user.id
    ).first()
    if not workout:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Workout with ID {workout_id} not found"
        )
    db.delete(workout)
    db.commit()
    return None
