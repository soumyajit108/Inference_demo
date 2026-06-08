import numpy as np
from app.model.detector import model

def run_inference(image_np):
    results = model(image_np)

    detections = []
    for box in results[0].boxes:
        cls_id = int(box.cls[0])
        confidence = float(box.conf[0])
        x1, y1, x2, y2 = (
            box.xyxy[0].cpu().numpy().tolist()
        )

        detections.append({
            "label": results[0].names[cls_id],
            "confidence": confidence,
            "bbox": {
                "x1": x1,
                "y1": y1,
                "x2": x2,
                "y2": y2
            }
        })

    plotted_image = results[0].plot()
    return detections, plotted_image
