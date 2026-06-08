from evidently.report import Report
from evidently.metrics import DataDriftPreset
import pandas as pd

def check_drift(reference_data, current_data):
    report = Report(metrics=[DataDriftPreset()])

    report.run(
        reference_data=reference_data,
        current_data=current_data
    )

    result = report.as_dict()

    return result["metrics"][0]["result"]["dataset_drift"]