import requests

ML_SERVICE_URL = "http://localhost:8001/predict/"

def send_to_ml(file):
    response = requests.post(
        ML_SERVICE_URL,
        files={"file": file}
    )
    return response.json()