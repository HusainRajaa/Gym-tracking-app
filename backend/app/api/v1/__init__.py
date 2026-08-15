from fastapi import APIRouter
from app.api.v1.auth import router as auth_router
from app.api.v1.exercises import router as exercises_router
from app.api.v1.workouts import router as workouts_router
from app.api.v1.dashboard import router as dashboard_router
from app.api.v1.selfies import router as selfies_router

api_router = APIRouter()
api_router.include_router(auth_router, prefix="/auth", tags=["Authentication"])
api_router.include_router(exercises_router, prefix="/exercises", tags=["Exercises"])
api_router.include_router(workouts_router, prefix="/workouts", tags=["Workouts"])
api_router.include_router(dashboard_router, prefix="/dashboard", tags=["Dashboard"])
api_router.include_router(selfies_router, prefix="/selfies", tags=["Selfies"])
