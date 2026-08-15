from datetime import datetime, date
from sqlalchemy import Column, Integer, Date, Float, Text, DateTime, String, ForeignKey
from sqlalchemy.orm import relationship
from app.db.base import Base

class Workout(Base):
    __tablename__ = "workouts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True)
    date = Column(Date, nullable=False, default=date.today, index=True)
    body_weight = Column(Float, nullable=True)  # Body weight in kg or lbs
    image_url = Column(String(255), nullable=True)  # Daily progress photo/selfie URL
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="workouts")
    sets = relationship("WorkoutSet", back_populates="workout", cascade="all, delete-orphan", order_by="WorkoutSet.set_order")
