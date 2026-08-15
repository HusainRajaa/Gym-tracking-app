from sqlalchemy.orm import Session
from app.models.exercise import Exercise
from app.models.user import User
from app.core.security import hash_password

DEFAULT_EXERCISES = [
    # Chest
    {"name": "Barbell Bench Press", "category": "Chest", "equipment": "Barbell"},
    {"name": "Incline Dumbbell Press", "category": "Chest", "equipment": "Dumbbell"},
    {"name": "Chest Flyes", "category": "Chest", "equipment": "Dumbbell"},
    {"name": "Cable Crossover", "category": "Chest", "equipment": "Cable"},
    {"name": "Push-Up", "category": "Chest", "equipment": "Bodyweight"},
    
    # Back
    {"name": "Barbell Deadlift", "category": "Back", "equipment": "Barbell"},
    {"name": "Pull-Up", "category": "Back", "equipment": "Bodyweight"},
    {"name": "Lat Pulldown", "category": "Back", "equipment": "Cable"},
    {"name": "Bent-Over Barbell Row", "category": "Back", "equipment": "Barbell"},
    {"name": "Seated Cable Row", "category": "Back", "equipment": "Cable"},
    {"name": "Single-Arm Dumbbell Row", "category": "Back", "equipment": "Dumbbell"},

    # Legs
    {"name": "Barbell Back Squat", "category": "Legs", "equipment": "Barbell"},
    {"name": "Leg Press", "category": "Legs", "equipment": "Machine"},
    {"name": "Romanian Deadlift", "category": "Legs", "equipment": "Barbell"},
    {"name": "Bulgarian Split Squat", "category": "Legs", "equipment": "Dumbbell"},
    {"name": "Leg Extension", "category": "Legs", "equipment": "Machine"},
    {"name": "Lying Leg Curl", "category": "Legs", "equipment": "Machine"},
    {"name": "Standing Calf Raise", "category": "Legs", "equipment": "Machine"},

    # Shoulders
    {"name": "Overhead Barbell Press", "category": "Shoulders", "equipment": "Barbell"},
    {"name": "Dumbbell Shoulder Press", "category": "Shoulders", "equipment": "Dumbbell"},
    {"name": "Dumbbell Lateral Raise", "category": "Shoulders", "equipment": "Dumbbell"},
    {"name": "Face Pull", "category": "Shoulders", "equipment": "Cable"},

    # Arms
    {"name": "Barbell Bicep Curl", "category": "Arms", "equipment": "Barbell"},
    {"name": "Dumbbell Hammer Curl", "category": "Arms", "equipment": "Dumbbell"},
    {"name": "Triceps Rope Pushdown", "category": "Arms", "equipment": "Cable"},
    {"name": "Skull Crusher", "category": "Arms", "equipment": "Barbell"},

    # Core & Cardio
    {"name": "Hanging Leg Raise", "category": "Core", "equipment": "Bodyweight"},
    {"name": "Ab Wheel Rollout", "category": "Core", "equipment": "Bodyweight"},
    {"name": "Plank", "category": "Core", "equipment": "Bodyweight"}
]

def seed_exercises(db: Session):
    existing_count = db.query(Exercise).count()
    if existing_count == 0:
        for ex in DEFAULT_EXERCISES:
            db.add(Exercise(**ex, is_custom=False))
        db.commit()
        print(f"Successfully seeded {len(DEFAULT_EXERCISES)} standard exercises.")

def seed_demo_user(db: Session):
    demo_email = "demo@apexfit.com"
    existing_user = db.query(User).filter(User.email == demo_email).first()
    if not existing_user:
        user = User(
            email=demo_email,
            username="demouser",
            full_name="Apex Athlete",
            hashed_password=hash_password("Password123!")
        )
        db.add(user)
        db.commit()
        print(f"Successfully created demo user: {demo_email} (Password: Password123!)")
