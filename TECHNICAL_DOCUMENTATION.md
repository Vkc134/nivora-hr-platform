# Nexzibyte - Technical Blueprint & Documentation

## 1. PROJECT OVERVIEW
- **Project Purpose**: An AI-powered career discovery and management platform designed to connect students and job seekers with opportunities while providing automated job scraping and AI-driven career guidance.
- **Main Functionality**:
    - Automated Job Scraping (Google, Microsoft, Accenture, ATS engines like Workday/Greenhouse).
    - Job Application Management & Tracking.
    - HR Job Posting and Candidate Management.
    - AI Career Assistant (Conversational Guidance).
    - Webinar & Student Project Tracking.
- **Type of Application**: Full-Stack Web Application (SPA) with a RESTful API backend and background worker services.

---

## 2. COMPLETE FOLDER STRUCTURE
```text
career-compass-ai-main/
├── backend/                        # FastAPI Backend
│   ├── app/                        # Main Application Logic
│   │   ├── routers/                # API Endpoints (Auth, Jobs, Users, etc.)
│   │   ├── scraper/                # Job Scraping Subsystem
│   │   │   ├── scrapers/           # Specific Scraper Engines (Google, Workday, etc.)
│   │   │   ├── utils/              # Scraper Helpers
│   │   │   └── scraper_orchestrator.py
│   │   ├── main.py                 # Backend Entry Point
│   │   ├── models.py               # Beanie ODM Models (MongoDB)
│   │   ├── schemas.py              # Pydantic Validation Schemas
│   │   ├── database.py             # DB Connection Logic
│   │   └── auth_utils.py           # JWT & Bcrypt Utilities
│   └── requirements.txt            # Python Dependencies
├── src/                            # React Frontend (Vite)
│   ├── components/                 # Reusable UI Components
│   │   ├── ui/                     # Shadcn UI Base Components
│   │   └── dashboard/              # Feature-specific Components
│   ├── pages/                      # Page-level Components
│   ├── contexts/                   # State Management (UserContext)
│   ├── lib/                        # API Client (Axios/Fetch wrapping)
│   └── layouts/                    # Navigation & Shells
├── public/                         # Static Assets
├── package.json                    # Frontend Dependencies
└── tailwind.config.js              # Styling Configuration
```

---

## 3. ENTRY POINT ANALYSIS
### Backend (`backend/app/main.py`)
- **Initialization**: Uses `FastAPI()` with a custom `lifespan` manager.
- **Startup Flow**:
    1.  `lifespan` triggers.
    2.  `init_db()`: Connects to MongoDB and initializes Beanie models for the main store.
    3.  `init_scraper_db()`: Connects to a separate raw data store for scrapers.
    4.  `ScraperOrchestrator`: Initialized and started to manage background scraping tasks.
    5.  Routers are attached via `app.include_router`.

### Frontend (`src/main.jsx`)
- **Initialization**: standard Vite/React entry.
- **Root**: Wraps the app in `QueryClientProvider` (TanStack Query) and `UserProvider` (Custom Auth Context).

---

## 4. ARCHITECTURE BREAKDOWN
- **Pattern**: **Modular Monolith** with a decoupled Frontend.
- **Backend Architecture**: Layered approach:
    - **Router Layer**: Handles HTTP requests and status codes.
    - **Schema Layer**: Pydantic models for request/response serialization.
    - **Model Layer**: Beanie ODM for database persistence.
    - **Service Layer (Scraper)**: Independent background orchestrator for data ingestion.
- **Frontend Architecture**: Component-based React with **Tailwind CSS** and **Shadcn UI**. State is managed via `UserContext` and `React Query`.

---

## 5. MODULE-BY-MODULE EXPLANATION
- **`backend/app/scraper/`**: Most complex module. Uses `Playwright` for headless browsing. Supports direct scraping (e.g., Google) and ATS-specific engines (Greenhouse/Workday).
- **`backend/app/auth_utils.py`**: Handles password hashing (`bcrypt`) and JWT token generation/validation.
- **`src/contexts/UserContext.jsx`**: Manages the global authenticated user state, persists tokens to `localStorage`.

---

## 6. API STRUCTURE
| Route | Method | Description | Role Required |
|---|---|---|---|
| `/api/auth/login` | POST | Authenticate user & return JWT | Clear |
| `/api/jobs` | GET | List all active jobs | Any |
| `/api/jobs` | POST | Create a new job post | HR / Admin |
| `/api/applications` | POST | Apply to a job | Student / JobSeeker |
| `/api/users/activity`| GET | Admin view of user engage | Admin |
| `/api/notifications` | GET | Fetch user notifications | Auth User |

---

## 7. DATABASE DESIGN
- **Type**: NoSQL (MongoDB).
- **ORM**: Beanie (Async ODM for Pydantic).
- **Key Collections**:
    - `users`: Core identity, roles, and GDPR timestamps.
    - `profiles`: Detailed student/professional metadata.
    - `jobs`: Stores both internal and external (scraped) job postings.
    - `applications`: Links users to jobs with status (`screening`, `interview`, etc.).
    - `scraped_jobs`: Raw data store for unprocessed job leads.

---

## 8. AI / SERVICES ANALYSIS
- **AI Assistant**: Currently implemented as a **Rule-Based Engine** (`src/components/dashboard/AIAssistant.jsx`) using categorization and mock responses. 
- **Scraper Service**: Uses `Playwright` to bypass JS-heavy career pages. 
- **Notification Service**: Transactional system using `app/notify_utils.py` to alert users of status changes.

---

## 9. CONFIGURATION & ENVIRONMENT
- **Secrets**: Managed via `backend/.env`.
- **CORS**: Dynamic origin loading from `CORS_ORIGINS` env var, with support for multiple local development ports.
- **Security**: JWT tokens are signed using a `SECRET_KEY` and satisfy Pydantic V2 validation via `Optional[UUID]` and `Field(default=None)`.

---

## 10. SCALABILITY & LIMITATIONS
- **Bottlenecks**: 
    - Scraping is currently running in-process via the orchestrator. For 1M+ users, this should be moved to a task queue like **Celery** or **RabbitMQ**.
    - Search uses MongoDB Regex, which will slow down at scale. Needs **Elasticsearch** or **MongoDB Atlas Search**.
- **Limitations**:
    - No Load Balancing configuration.
    - Mocked AI responses.

---

## 11. SAFE MODIFICATION GUIDE
- **SAFE TO MODIFY**: 
    - `src/components/` (UI tweaks).
    - `backend/app/routers/` (Adding new features).
    - `backend/app/schemas.py` (Request/Response data updates).
- **HANDLE WITH CARE**:
    - `backend/app/models.py` (Database schema changes require migrations/re-init).
    - `backend/app/main.py` (Core lifecycle & Middlewares).
    - `backend/app/scraper/scraper_orchestrator.py` (Concurrency & scheduler logic).

---

## 12. FUTURE-PROOFING & RECOMMENDATIONS
1.  **Modular Refactor**: Split the `scraper` into a separate microservice to avoid blocking the main API thread.
2.  **AI Integration**: Replace the mock bot in `AIAssistant.jsx` with an **OpenRouter** or **OpenAI** API stream.
3.  **Search**: Implement Vector Search for better "AI Job Matching".
4.  **Security**: Move from `localStorage` to `HttpOnly` Cookies for JWT to prevent XSS token theft.
