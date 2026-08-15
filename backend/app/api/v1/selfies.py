import os
import uuid
from fastapi import APIRouter, Depends, File, UploadFile, HTTPException, status
from app.models.user import User
from app.api.deps import get_current_user

router = APIRouter()

UPLOAD_DIR = os.path.join("static", "uploads", "selfies")
os.makedirs(UPLOAD_DIR, exist_ok=True)

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".heic"}

@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_selfie(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user)
):
    # Validate extension
    filename = file.filename or "photo.jpg"
    ext = os.path.splitext(filename)[1].lower()
    if not ext or ext not in ALLOWED_EXTENSIONS:
        ext = ".jpg"

    # Generate unique timestamped filename
    date_str = datetime.now().strftime("%Y%m%d")
    unique_id = uuid.uuid4().hex[:8]
    saved_filename = f"selfie_{date_str}_{unique_id}{ext}"
    saved_path = os.path.join(UPLOAD_DIR, saved_filename)

    try:
        content = await file.read()
        with open(saved_path, "wb") as f:
            f.write(content)
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save image file: {str(err)}"
        )

    # Return relative URL to be served via FastAPI StaticFiles (/static/...)
    image_url = f"/static/uploads/selfies/{saved_filename}"
    return {"image_url": image_url}
