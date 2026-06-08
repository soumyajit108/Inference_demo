from fastapi import APIRouter, UploadFile, File
from app.services.inference_client import send_to_ml

router = APIRouter()

@router.post("/")
async def predict(file: UploadFile = File(...)):
    contents = await file.read()

    result = send_to_ml(
        ("image.jpg", contents, "image/jpeg")
    )

    return result
