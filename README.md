# MedAI Support — Medical Decision Support System

MedAI Support is a full-stack medical decision support platform that combines **FastAPI**, **React (Vite)**, **clinical rule validation**, and **Google Gemini AI** to extract biomarkers from medical reports (PDFs and images), generate dual-audience clinical explanations for both doctors and patients, track health trends over time, calculate patient health scores, and connect patients with relevant specialists.

> **Disclaimer:** This project is intended for educational and decision-support purposes only. It is not a medical device and does not replace professional medical advice, diagnosis, or treatment.

---

## Features

- **Multi-Role Access Control:** Separate portals and protected routes for **Patients**, **Doctors**, and **Admins** using JWT authentication (`HS256`).
- **Medical Report Upload & Parsing:** Supports PDF and image report uploads with multi-stage extraction:
  - Structured text extraction via `pdfplumber` (with `PyMuPDF` fallback).
  - Multimodal file extraction via Google Gemini for scanned PDFs and images.
- **Clinical Rules Validation:** Validates extracted lab parameters against built-in reference ranges (`Glucose`, `Hemoglobin`, `WBC`, `Cholesterol`, `TSH`) to flag `LOW`, `NORMAL`, `HIGH`, or `UNKNOWN`.
- **AI-Powered Clinical Reasoning:** Uses `gemini-2.5-flash` (with automatic fallback to `gemini-2.5-pro`) to produce:
  - Technical analysis for doctors (`doctor_explanation`)
  - Empathetic, plain-language summary for patients (`patient_explanation`)
  - Potential differential diagnoses (`differential_diagnosis`)
  - Recommended specialist (`General Physician`, `Cardiologist`, `Dermatologist`, `Neurologist`, or `Pediatrician`)
  - Actionable lifestyle recommendations (`lifestyle_playbook`)
  - Confidence score (`0.1`–`1.0`)
  - Content-aware deduplicated updates to patient medical history
- **Health Score Calculation:** Computes a dynamic score (`5`–`100`) factoring patient age, medical history, abnormal biomarker counts, and AI-detected risk indicators.
- **Biometric Trends & Reporting:**
  - Time-series biomarker aggregation using `pandas`
  - Interactive line charts in the frontend using `recharts`
  - Exportable static PNG trend charts generated with `matplotlib`
- **Specialist Matching & Referrals:** Suggests doctors based on the AI-recommended specialty, sorts by city proximity, allows patients to refer reports for review, and sends in-app notifications to doctors.
- **Admin Dashboard:** Tracks total users, patients, doctors, uploaded reports, and generated AI analyses.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | FastAPI, Uvicorn, SQLAlchemy, Pydantic, SQLite |
| **AI & Document Processing** | Google Generative AI (`gemini-2.5-flash` / `gemini-2.5-pro`), `pdfplumber`, `PyMuPDF` (`fitz`), Pillow |
| **Data & Visualization** | Pandas, Matplotlib |
| **Auth & Security** | JWT (`python-jose`), `passlib` (`pbkdf2_sha256`), `python-dotenv` |
| **Frontend** | React 19, Vite 7, React Router 7, Axios, Recharts, Lucide React |

---

## Project Structure

```text
MedAI-Support/
├── requirements.txt
└── Medical Decision Support System/
    ├── MedAISupport Guide.docx
    ├── MedAISupport_System_Documentation.docx
    ├── .agent/
    │   └── workflows/start-project.md
    ├── backend/
    │   ├── requirements.txt
    │   ├── init_db.py                  # Creates SQLite tables
    │   ├── seed_admin.py               # Seeds a default admin user
    │   └── app/
    │       ├── main.py                 # FastAPI entrypoint & router registration
    │       ├── database.py             # SQLAlchemy engine (medical_system_v2.db)
    │       ├── api/                    # auth, reports, patients, doctors, admin, analysis, networking
    │       ├── llm_engine/engine.py    # GeminiEngine (extraction + reasoning with fallback)
    │       ├── rules_engine/rules.py   # Clinical reference range validation
    │       ├── models/                 # SQLAlchemy models & UserRole enum
    │       ├── schemas/                # Pydantic schemas
    │       ├── services/               # pdf_parser.py, analysis_service.py
    │       └── utils/auth.py           # Password hashing & JWT helpers
    └── frontend/
        ├── package.json
        ├── vite.config.js
        └── src/
            ├── App.jsx                 # Routing & role-based ProtectedRoute setup
            ├── Dashboard.jsx           # Patient dashboard
            ├── context/AuthContext.jsx # Auth state & API integration
            ├── components/             # AnalysisView, ReportUploader, SpecialistFinder, TrendsDashboard, UI
            └── pages/                  # Login, SignUp, PatientProfile, DoctorProfile, ProfileEdit, AdminDashboard
```

---

## Getting Started

### Prerequisites

- **Python** 3.10+
- **Node.js** 18+ and **npm**
- A **Google Gemini API Key**

### 1. Backend Setup

Navigate to the backend directory:

```bash
cd "Medical Decision Support System/backend"
```

Create and activate a virtual environment (optional, recommended):

```bash
# Windows (PowerShell)
python -m venv venv
.\venv\Scripts\Activate.ps1

# macOS / Linux
python3 -m venv venv
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file in `Medical Decision Support System/backend/` with the required environment variables:

```env
GOOGLE_API_KEY=your_google_gemini_api_key
SECRET_KEY=your_strong_jwt_secret_key
```

> If `SECRET_KEY` is omitted, the backend falls back to a built-in development key in `app/utils/auth.py`. Always set a unique secret key for shared or deployed environments.

Initialize the database (and optionally seed the default admin account):

```bash
python init_db.py
python seed_admin.py
```

> `seed_admin.py` creates a default admin account (`admin@example.com` / `admin123`). Change these credentials if deploying outside local development.

Start the FastAPI server on port **8001** (matching the frontend's configured API URL):

```bash
python -m uvicorn app.main:app --reload --port 8001
```

Once running, interactive API docs are available at:
- Swagger UI: `http://localhost:8001/docs`
- ReDoc: `http://localhost:8001/redoc`

### 2. Frontend Setup

Open a new terminal and navigate to the frontend directory:

```bash
cd "Medical Decision Support System/frontend"
```

Install dependencies and start the Vite dev server:

```bash
npm install
npm run dev
```

Access the application at `http://localhost:5173`.

---

## API Overview

| Prefix | Endpoints | Description |
| :--- | :--- | :--- |
| `/auth` | `POST /register`, `POST /login`, `GET /me` | User registration, OAuth2 password login (JWT), and current user lookup |
| `/patients` | `POST /register`, `GET /me`, `GET /{user_id}`, `PUT /me` | Patient profile creation, retrieval, and updates |
| `/doctors` | `GET /me`, `PUT /me` | Doctor profile retrieval and updates |
| `/reports` | `POST /upload`, `GET /list/{patient_id}` | Upload PDF/image medical reports and list reports for a patient |
| `/analysis` | `POST /run/{report_id}`, `GET /{report_id}`, `GET /parameters/{report_id}`, `GET /trends/{patient_id}`, `GET /trends/report/{patient_id}`, `GET /health-score/{patient_id}` | Run AI analysis, fetch parameters/insights, get trend JSON/PNG, and calculate health scores |
| `/networking` | `GET /specialists`, `GET /suggested-for-report/{report_id}`, `POST /refer`, `GET /referred-cases`, `GET /notifications`, `PATCH /notifications/{notification_id}/read` | Specialist discovery, report referrals, and user notifications |
| `/admin` | `GET /stats` | Platform-wide usage statistics (admin only) |

---

## Database Schema

The backend uses SQLite (`sqlite:///./medical_system_v2.db`) by default and can be configured in `app/database.py` to use PostgreSQL or another SQLAlchemy-compatible database. Core tables:

- `users` — Accounts with roles (`admin`, `doctor`, `patient`)
- `patients` — Age, gender, medical history, and city
- `doctors` — Specialty, experience years, city, and clinic address
- `reports` — Uploaded medical report file metadata
- `report_parameters` — Extracted lab values, units, reference ranges, and status flags
- `ai_analysis` — Doctor/patient explanations, differential diagnosis, specialty, lifestyle playbook, and confidence score
- `referred_reports` — Patient-to-doctor case referrals and notes
- `notifications` — In-app alerts with read status

---

## Future Improvements

- Move the hardcoded frontend API base URL (`http://localhost:8001`) into a Vite environment variable (`VITE_API_URL`)
- Expand `ClinicalRules.RANGES` to cover a broader set of lab biomarkers
- Add authentication checks to all `/analysis/*` endpoints and pass the authenticated patient ID dynamically in `TrendsDashboard.jsx`
- Add a root `.gitignore` to exclude `.env`, virtual environments, `__pycache__`, uploaded files, and local `.db` files
