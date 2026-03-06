# Career Platform - Python Backend

A FastAPI backend for the AI-powered career platform.

## Quick Start

### 1. Prerequisites
- Python 3.11+
- PostgreSQL running locally

### 2. Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Setup environment
cp .env.example .env
# Edit .env with your database credentials
```

### 3. Create Database

```bash
# In PostgreSQL
createdb career_platform
```

### 4. Run Server

```bash
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`
- Swagger docs: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## API Endpoints

### Auth
- `POST /api/auth/signup` - Register new user (with role selection)
- `POST /api/auth/login` - Login and get JWT token

### Users
- `GET /api/users/me` - Get current user profile
- `PUT /api/users/me/profile` - Update profile

### Jobs
- `GET /api/jobs` - List active jobs (public)
- `GET /api/jobs/my` - List HR's own jobs
- `POST /api/jobs` - Create job (HR/Admin)
- `PUT /api/jobs/{id}` - Update job (HR/Admin)
- `DELETE /api/jobs/{id}` - Delete job (HR/Admin)

### Applications
- `GET /api/applications/my` - My applications
- `GET /api/applications/job/{id}` - Job applications (HR)
- `POST /api/applications` - Apply to job (Student/Jobseeker)
- `PUT /api/applications/{id}` - Update status (HR)
- `DELETE /api/applications/{id}` - Withdraw application

### Companies
- `GET /api/companies` - List all companies
- `POST /api/companies` - Create company (HR/Admin)
- `PUT /api/companies/{id}` - Update company

## Deployment to AWS

### Option 1: AWS ECS (Docker)

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Option 2: AWS Lambda + API Gateway
Use [Mangum](https://github.com/jordanerr/mangum) adapter:

```bash
pip install mangum
```

```python
from mangum import Mangum
from app.main import app
handler = Mangum(app)
```

### Option 3: AWS EC2
Deploy directly with uvicorn behind nginx.

## Frontend Connection

Set `VITE_API_URL=http://localhost:8000` in your frontend `.env` and use the API client at `src/lib/api.ts`.
