from sqlalchemy import Column, Integer, Float, String, ForeignKey
from sqlalchemy.orm import relationship
from app.db.base import Base

class WorkoutSet(Base):
    __tablename__ = "workout_sets"

    id = Column(Integer, primary_key=True, index=True)
    workout_id = Column(Integer, ForeignKey("workouts.id", ondelete="CASCADE"), nullable=False, index=True)
    exercise_id = Column(Integer, ForeignKey("exercises.id", ondelete="RESTRICT"), nullable=False, index=True)
    set_order = Column(Integer, nullable=False, default=1)
    weight = Column(Float, nullable=False, default=0.0)
    reps = Column(Integer, nullable=False, default=0)
    rpe = Column(Float, nullable=True)  # Rate of Perceived Exertion (1-10)
    notes = Column(String(255), nullable=True)

    workout = relationship("Workout", back_populates="sets")
    exercise = relationship("Exercise", back_populates="sets")
