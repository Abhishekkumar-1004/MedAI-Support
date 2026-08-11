---
description: How to start both backend and frontend servers
---

To start the **Medical Decision Support System**, you need to run two separate terminal processes:

### 1. Start the Backend (FastAPI)
1. Open a terminal.
2. Navigate to the `backend` directory:
   ```powershell
   cd "d:\Medical Decision Support System\backend"
   ```
3. Activate your virtual environment (if you have one).
4. Start the server using Uvicorn:
   ```powershell
   python -m uvicorn app.main:app --reload --port 8001
   ```
   *Note: Using port 8001 as configured in the frontend.*

### 2. Start the Frontend (React/Vite)
1. Open a second terminal.
2. Navigate to the `frontend` directory:
   ```powershell
   cd "d:\Medical Decision Support System\frontend"
   ```
3. Start the development server:
   ```powershell
   npm run dev
   ```

### 3. Access the Application
- **Frontend**: Usually [http://localhost:5173](http://localhost:5173)
- **Backend API Docs**: [http://localhost:8001/docs](http://localhost:8001/docs)
