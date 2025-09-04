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