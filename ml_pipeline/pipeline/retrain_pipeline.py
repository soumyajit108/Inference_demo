from drift.drift_detector import check_drift
from training.train import train_model

DRIFT_THRESHOLD = 0.3

def run_pipeline():
    drift_detected = check_drift()

    if drift_detected:
        print("Drift detected → start retraining")

        model_path = train_model()

        print("Model trained:", model_path)

    else:
        print("No drift detected")

if __name__ == "__main__":
    run_pipeline()
