import requests
import json
import time

BASE_URL = "http://localhost:8001"
TS = int(time.time())

def test_phase10_flow():
    # 1. Register a Patient
    p_data = {
        "name": "Verification Patient",
        "email": f"v_patient_{TS}@example.com",
        "password": "password123",
        "role": "patient",
        "location_city": "New York",
        "age": 30
    }
    r = requests.post(f"{BASE_URL}/auth/register", json=p_data)
    if r.status_code != 200:
        print(f"Patient registration failed: {r.text}")
    
    # Login Patient
    p_login_res = requests.post(f"{BASE_URL}/auth/login", data={"username": p_data["email"], "password": p_data["password"]})
    if p_login_res.status_code != 200:
         print(f"Patient login failed: {p_login_res.text}")
         return
    p_token = p_login_res.json()["access_token"]
    p_headers = {"Authorization": f"Bearer {p_token}"}
    
    # 2. Register a Doctor
    d_data = {
        "name": "Verification Doctor",
        "email": f"v_doctor_{TS}@example.com",
        "password": "password123",
        "role": "doctor",
        "location_city": "New York",
        "specialty": "Cardiology"
    }
    r = requests.post(f"{BASE_URL}/auth/register", json=d_data)
    if r.status_code != 200:
        print(f"Doctor registration failed: {r.text}")
    
    # Login Doctor
    d_login_res = requests.post(f"{BASE_URL}/auth/login", data={"username": d_data["email"], "password": d_data["password"]})
    if d_login_res.status_code != 200:
         print(f"Doctor login failed: {d_login_res.text}")
         return
    d_token = d_login_res.json()["access_token"]
    d_headers = {"Authorization": f"Bearer {d_token}"}
    
    print("--- Testing Profile Update (Patient) ---")
    u_res = requests.put(f"{BASE_URL}/patients/me", json={"age": 35, "location_city": "Boston"}, headers=p_headers)
    print(f"Update Patient: {u_res.status_code}")
    updated_p = requests.get(f"{BASE_URL}/patients/me", headers=p_headers).json()
    print(f"New Age: {updated_p['age']} (Expected: 35)")
    
    print("\n--- Testing Profile Update (Doctor) ---")
    du_res = requests.put(f"{BASE_URL}/doctors/me", json={"experience_years": 10, "clinic_address": "Medical Center"}, headers=d_headers)
    print(f"Update Doctor: {du_res.status_code}")
    updated_d = requests.get(f"{BASE_URL}/doctors/me", headers=d_headers).json()
    print(f"Experience: {updated_d['experience_years']} (Expected: 10)")
    
    print("\n--- Testing Notifications (Manual check) ---")
    notifs = requests.get(f"{BASE_URL}/networking/notifications", headers=d_headers).json()
    print(f"Doctor Notifications: {len(notifs)}")

if __name__ == "__main__":
    try:
        test_phase10_flow()
    except Exception as e:
        print(f"Verification failed: {e}")
