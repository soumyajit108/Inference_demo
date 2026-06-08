import mlflow
import os
import traceback
from pathlib import Path
from ultralytics import YOLO

def train_model():
    try:
        print("🚀 Script started", flush=True)
        print(f"🧭 Current working directory: {Path.cwd()}", flush=True)
        print(f"📄 Script file path: {Path(__file__).resolve()}", flush=True)

        config_path = Path(__file__).resolve().parent / "data.yaml"
        print(f"📁 Data config path: {config_path}", flush=True)
        print(f"📂 Config directory: {config_path.parent}", flush=True)
        print(f"🔍 Config exists: {config_path.exists()}", flush=True)

        # 🔗 MLflow connection debug
        mlflow_uri = "http://localhost:5000"
        mlflow.set_tracking_uri(mlflow_uri)
        print(f"🔗 MLflow URI set to: {mlflow_uri}", flush=True)

        mlflow.set_experiment("object-detection")
        print("📊 Experiment set", flush=True)

        with mlflow.start_run() as run:
            print(f"🟢 MLflow run started: {run.info.run_id}", flush=True)

            # 🧠 params
            mlflow.log_param("model", "yolov8n")
            mlflow.log_param("epochs", 20)
            mlflow.log_param("imgsz", 640)
            print("📌 Params logged", flush=True)

            # 🚀 training start
            print("🔥 Starting YOLO training...", flush=True)
            model = YOLO("yolov8n.pt")

            results = model.train(
                data=str(config_path),
                epochs=20,
                imgsz=640
            )

            print("✅ Training completed", flush=True)

            # 📦 model path debug
            best_model_path = Path(results.save_dir) / "weights" / "best.pt"
            print(f"💾 Best model path: {best_model_path}", flush=True)

            # 📊 metrics debug
            print("📊 Extracting metrics...", flush=True)
            metrics = results.results_dict
            print(f"📊 Metrics: {metrics}", flush=True)

            mlflow.log_metric("mAP50", metrics.get("metrics/mAP50(B)", 0))
            mlflow.log_metric("precision", metrics.get("metrics/precision(B)", 0))
            mlflow.log_metric("recall", metrics.get("metrics/recall(B)", 0))
            print("📈 Metrics logged", flush=True)

            # 💾 artifact
            if best_model_path.exists():
                mlflow.log_artifact(str(best_model_path))
                print("📦 Model artifact logged", flush=True)
            else:
                print("❌ Best model NOT found!", flush=True)

            print("🎉 Run completed:", run.info.run_id, flush=True)

    except Exception as e:
        print("❌ ERROR OCCURRED", flush=True)
        print(traceback.format_exc(), flush=True)

if __name__ == "__main__":
    train_model()