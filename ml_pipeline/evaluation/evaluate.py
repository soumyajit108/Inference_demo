from ultralytics import YOLO
import mlflow


def evaluate_model(model_path):
    mlflow.set_tracking_uri("http://localhost:5000")

    model = YOLO(model_path)

    # Run validation
    metrics = model.val()

    results = {
        "mAP50": metrics.box.map50,
        "mAP50-95": metrics.box.map,
        "precision": metrics.box.p,
        "recall": metrics.box.r
    }

    print("Evaluation results:", results)

    return results