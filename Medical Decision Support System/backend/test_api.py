import requests
import json
import os

BASE_URL = "http://localhost:8001"

def test_role_auth():
    print("--- Starting Phase 6: Multi-role Auth Test ---")
    
    # helper for distinct emails
    import time
    timestamp = int(time.time())
    
    roles = ["patient", "doctor", "admin"]
    tokens = {}
    
    for role in roles:
        email = f"{role}_{timestamp}@example.com"
        print(f"\nTesting {role.upper()} Flow...")
        
        # 1. Register
        print(f"1. Registering {role}...")
        registration_data = {
            "name": f"Test {role.capitalize()}",
            "email": email,
            "password": "password123",
            "role": role
        }
        if role == "patient":
            registration_data["age"] = 30
            registration_data["gender"] = "Male"
            
        resp = requests.post(f"{BASE_URL}/auth/register", json=registration_data)
        if resp.status_code == 200:
            print(f"Success: {role} registered.")
        else:
            print(f"Error {resp.status_code}: {resp.text}")
            continue

        # 2. Login
        print(f"2. Logging in as {role}...")
        resp = requests.post(f"{BASE_URL}/auth/login", data={
            "username": email,
            "password": "password123"
        })
        if resp.status_code == 200:
            token = resp.json()["access_token"]
            tokens[role] = token
            print(f"Success: Received token for {role}.")
        else:
            print(f"Error {resp.status_code}: {resp.text}")
            continue

        # 3. Verify /auth/me
        print(f"3. Verifying /auth/me for {role}...")
        headers = {"Authorization": f"Bearer {token}"}
        resp = requests.get(f"{BASE_URL}/auth/me", headers=headers)
        if resp.status_code == 200:
            user_data = resp.json()
            print(f"Success: Authenticated as {user_data['name']} with role {user_data['role']}.")
        else:
            print(f"Error {resp.status_code}: {resp.text}")

    # 4. Test Protected Endpoint (Unauthorized)
    print("\n4. Testing Protected Endpoint (Unauthorized)...")
    resp = requests.get(f"{BASE_URL}/reports/list/1")
    if resp.status_code == 401:
        print("Success: Unauthorized access blocked (401).")
    else:
        print(f"Failure: Accessed protected endpoint without token (Status {resp.status_code}).")

    # 5. Test Protected Endpoint (Authorized)
    if tokens.get("patient"):
        print("\n5. Testing Protected Endpoint (Authorized as Patient)...")
        headers = {"Authorization": f"Bearer {tokens['patient']}"}
        resp = requests.get(f"{BASE_URL}/reports/list/1", headers=headers)
        if resp.status_code == 200:
            print(f"Success: Access granted (200). Found {len(resp.json())} reports.")
        else:
            print(f"Error {resp.status_code}: {resp.text}")

    print("\n--- Phase 6 Verification Complete ---")

if __name__ == "__main__":
    test_role_auth()
