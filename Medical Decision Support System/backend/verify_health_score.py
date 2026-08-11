import requests
import json
import time

BASE_URL = "http://localhost:8001"
TS = int(time.time())

def test_health_score():
    # 1. Register a Patient
    p_data = {
        "name": "Scoring Patient",
        "email": f"scoring_{TS}@example.com",
        "password": "password123",
        "role": "patient",
        "location_city": "Los Angeles",
        "age": 75 # Will trigger the >70 deduction (-15)
    }
    r = requests.post(f"{BASE_URL}/auth/register", json=p_data)
    if r.status_code != 200:
        print(f"Registration failed: {r.text}")
        return
        
    p_login = requests.post(f"{BASE_URL}/auth/login", data={"username": p_data["email"], "password": p_data["password"]})
    p_token = p_login.json()["access_token"]
    p_headers = {"Authorization": f"Bearer {p_token}"}
    
    # 2. Get Patient ID
    me_res = requests.get(f"{BASE_URL}/auth/me", headers=p_headers).json()
    user_id = me_res["id"]
    patient_res = requests.get(f"{BASE_URL}/patients/{user_id}", headers=p_headers).json()
    patient_id = patient_res["id"]
    
    # Update medical history to trigger history deduction (-10)
    requests.put(f"{BASE_URL}/patients/me", json={"medical_history": "Hypertension, Diabetes Type 2"}, headers=p_headers)
    
    # 3. Test Health Score
    # Base 100 - 15 (age) - 10 (history) = 75
    score_res = requests.get(f"{BASE_URL}/analysis/health-score/{patient_id}", headers=p_headers)
    
    print(f"Health Score Response [{score_res.status_code}]:")
    print(json.dumps(score_res.json(), indent=2))
    
    expected_score = 75
    if score_res.json().get("score") == expected_score:
        print("Scoring algorithm works correctly!")
    else:
        print(f"Expected {expected_score}, got {score_res.json().get('score')}")

if __name__ == "__main__":
    test_health_score()
