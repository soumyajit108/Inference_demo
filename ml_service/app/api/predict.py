from fastapi import APIRouter, UploadFile, File
from PIL import Image
import io
import numpy as np

from app.services.inference import run_inference
from app.utils.image_utils import image_to_base64

router = APIRouter()

@router.post("/")
async def predict(file: UploadFile = File(...)):
    image_bytes = await file.read()

    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    image_np = np.array(image)

    detections, plotted_image = run_inference(image_np)

    encoded_image = image_to_base64(plotted_image)

    return {
        "detections": detections,
        "annotated_image": encoded_image
    }
