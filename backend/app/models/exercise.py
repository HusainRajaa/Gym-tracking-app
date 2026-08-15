from sqlalchemy import Column, Integer, String, Boolean, Text, ForeignKey
from sqlalchemy.orm import relationship
from app.db.base import Base

class Exercise(Base):
    __tablename__ = "exercises"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    name = Column(String(100), unique=True, nullable=False, index=True)
    category = Column(String(50), nullable=False, index=True)  # Chest, Back, Legs, Shoulders, Arms, Core, Cardio
    equipment = Column(String(50), nullable=False, default="Barbell")  # Barbell, Dumbbell, Cable, Machine, Bodyweight
    description = Column(Text, nullable=True)
    is_custom = Column(Boolean, default=False)

    user = relationship("User", back_populates="custom_exercises")
    sets = relationship("WorkoutSet", back_populates="exercise", cascade="all, delete-orphan")
