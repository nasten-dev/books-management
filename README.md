## Installation

#### Prerequisites
- Python 3.10+ (recommended 3.12)
- No external DB required — `books.db` is created on first run

#### 1) Create & activate a virtual environment
**Windows (PowerShell)**
```powershell
python -m venv .venv
.\.venv\Scripts\activate
python -m pip install --upgrade pip
```

#### 2) Install dependencies
**bash**
```bash
$ pip install -r requirements.txt
```

## Running the app
**bash**
```bash
# Run server
$ uvicorn main:app --reload

# And open browser to go http://127.0.0.1:8000/docs for Swagger
```

## About this project

#### Overview
Simple **Book Management** CRUD app. Backend is a FastAPI JSON API with SQLite; a lightweight HTML + Tailwind (CDN) + vanilla JS frontend is served by the same process.

#### Features
- Create / Read / Update / Delete books.
- Responsive design supports all screen sizes.
- Loading / Error State.
- Validation via Pydantic. (e.g., `genre` normalized to lowercase)
- OpenAPI/Swagger docs at `/docs`
- Static frontend served at `/` (assets under `/static`)
- No Node/DB setup required; single `uvicorn` command.

#### Tech stack
- **Backend:** Python 3.10+, FastAPI, SQLAlchemy, Pydantic v2
- **Database:** SQLite (`books.db` auto-created on first run)
- **Frontend:** HTML, Tailwind CSS (CDN), JavaScript (vanilla)
- **Dev convenience:** CORS enabled for `*` (dev only), auto-open browser on startup

#### Database schema
```sql
CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(255) NOT NULL,
  published_year INT,
  genre VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);