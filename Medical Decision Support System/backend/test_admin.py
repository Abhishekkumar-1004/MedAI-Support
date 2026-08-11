import requests
import json

BASE_URL = "http://localhost:8001"

def test_admin_stats():
    # Login Admin
    login_res = requests.post(f"{BASE_URL}/auth/login", data={"username": "admin@example.com", "password": "admin123"})
    if login_res.status_code != 200:
        print(f"Admin login failed: {login_res.text}")
        return
        
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test Stats API
    stats_res = requests.get(f"{BASE_URL}/admin/stats", headers=headers)
    print(f"Stats Response [{stats_res.status_code}]:")
    print(json.dumps(stats_res.json(), indent=2))

if __name__ == "__main__":
    test_admin_stats()
