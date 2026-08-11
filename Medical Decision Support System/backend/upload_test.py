import requests
import json
import base64

def get_token():
    # Login as a test patient to get a token
    r = requests.post('http://localhost:8001/auth/login', json={'email': 'test_patient@example.com', 'password': 'password123'})
    if r.status_code == 200:
        return r.json()['access_token']
    # fallback to just testing the endpoint unauthenticated and seeing what the auth middleware does
    return ""

def upload():
    try:
        token = get_token()
        headers = {'Authorization': f'Bearer {token}'} if token else {}
        with open('test_image.png', 'rb') as f:
            files = {'file': f}
            r = requests.post('http://localhost:8001/reports/upload?patient_id=1', files=files, headers=headers)
            print(f"Status: {r.status_code}")
            print(f"Response: {r.text}")
    except Exception as e:
        print(f"Error: {e}")

upload()
