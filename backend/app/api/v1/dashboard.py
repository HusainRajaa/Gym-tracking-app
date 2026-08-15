from datetime import date
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.db.session import get_db
from app.models.workout import Workout
from app.models.set import WorkoutSet
from app.models.exercise import Exercise
from app.models.user import User
from app.schemas.dashboard import DashboardSummary, VolumePoint, ExerciseProgress, OneRmPoint
from app.api.deps import get_current_user

router = APIRouter()

@router.get("/summary", response_model=DashboardSummary)
def get_dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    total_workouts = db.query(func.count(Workout.id)).filter(Workout.user_id == current_user.id).scalar() or 0
    
    total_sets = db.query(func.count(WorkoutSet.id))\
        .join(Workout, WorkoutSet.workout_id == Workout.id)\
        .filter(Workout.user_id == current_user.id)\
        .scalar() or 0
    
    # Calculate total volume: sum(weight * reps) for current user
    total_volume_query = db.query(
        func.sum(WorkoutSet.weight * WorkoutSet.reps)
    ).join(Workout, WorkoutSet.workout_id == Workout.id)\
     .filter(Workout.user_id == current_user.id)\
     .scalar()
    total_volume = float(total_volume_query) if total_volume_query else 0.0

    # Workouts this month for current user
    today = date.today()
    first_of_month = today.replace(day=1)
    workouts_this_month = db.query(func.count(Workout.id))\
        .filter(Workout.user_id == current_user.id, Workout.date >= first_of_month)\
        .scalar() or 0

    # Latest body weight for current user
    latest_bw_workout = db.query(Workout)\
        .filter(Workout.user_id == current_user.id, Workout.body_weight.isnot(None))\
        .order_by(Workout.date.desc(), Workout.id.desc())\
        .first()
    latest_body_weight = latest_bw_workout.body_weight if latest_bw_workout else None

    # Distinct exercises logged count for current user
    pr_count = db.query(func.count(func.distinct(WorkoutSet.exercise_id)))\
        .join(Workout, WorkoutSet.workout_id == Workout.id)\
        .filter(Workout.user_id == current_user.id)\
        .scalar() or 0

    return DashboardSummary(
        total_workouts=total_workouts,
        total_volume=total_volume,
        total_sets=total_sets,
        workouts_this_month=workouts_this_month,
        latest_body_weight=latest_body_weight,
        pr_count=pr_count
    )

@router.get("/volume-history", response_model=List[VolumePoint])
def get_volume_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Group volume by workout date for current user
    results = db.query(
        Workout.date,
        func.sum(WorkoutSet.weight * WorkoutSet.reps).label("volume"),
        func.count(func.distinct(Workout.id)).label("workouts_count")
    ).join(WorkoutSet, Workout.id == WorkoutSet.workout_id)\
     .filter(Workout.user_id == current_user.id)\
     .group_by(Workout.date)\
     .order_by(Workout.date.asc())\
     .all()

    return [
        VolumePoint(
            date=row.date,
            volume=float(row.volume or 0.0),
            workouts_count=row.workouts_count
        )
        for row in results
    ]

@router.get("/exercise-progress/{exercise_id}", response_model=ExerciseProgress)
def get_exercise_progress(
    exercise_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    exercise = db.query(Exercise).filter(Exercise.id == exercise_id).first()
    if not exercise:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Exercise with ID {exercise_id} not found"
        )

    # Query all sets for this exercise joined with workout date for current user
    sets_data = db.query(
        Workout.date,
        WorkoutSet.weight,
        WorkoutSet.reps
    ).join(Workout, WorkoutSet.workout_id == Workout.id)\
     .filter(Workout.user_id == current_user.id, WorkoutSet.exercise_id == exercise_id)\
     .order_by(Workout.date.asc()).all()

    # Group by date and calculate max weight and max estimated 1RM (Epley formula: W * (1 + R/30))
    by_date = {}
    max_weight_overall = 0.0
    max_1rm_overall = 0.0

    for row in sets_data:
        w = float(row.weight)
        r = int(row.reps)
        if r > 0:
            est_1rm = w * (1.0 + r / 30.0) if r > 1 else w
        else:
            est_1rm = w

        if w > max_weight_overall:
            max_weight_overall = w
        if est_1rm > max_1rm_overall:
            max_1rm_overall = est_1rm

        d = row.date
        if d not in by_date or est_1rm > by_date[d]["estimated_1rm"]:
            by_date[d] = {
                "date": d,
                "weight": w,
                "reps": r,
                "estimated_1rm": round(est_1rm, 2)
            }

    history = [OneRmPoint(**val) for val in sorted(by_date.values(), key=lambda x: x["date"])]

    return ExerciseProgress(
        exercise_id=exercise.id,
        exercise_name=exercise.name,
        category=exercise.category,
        max_weight=max_weight_overall,
        max_estimated_1rm=round(max_1rm_overall, 2),
        history=history
    )
