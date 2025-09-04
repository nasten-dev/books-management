from __future__ import annotations

# ---------- stdlib ----------
from datetime import datetime
from pathlib import Path
import os
import threading
import webbrowser
from typing import List, Optional

# ---------- FastAPI ----------
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

# ---------- Pydantic ----------
from pydantic import BaseModel, Field, ConfigDict, field_validator

# ---------- SQLAlchemy ----------
from sqlalchemy import Column, Integer, String, DateTime, create_engine, func
from sqlalchemy.orm import declarative_base, sessionmaker, Session

# ---------------------------------
# Paths & DB setup
# ---------------------------------
BASE_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = BASE_DIR / "public"
DB_PATH = BASE_DIR / "books.db"
DATABASE_URL = f"sqlite:///{DB_PATH}"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
Base = declarative_base()


class Book(Base):
    __tablename__ = "books"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    author = Column(String(255), nullable=False)
    published_year = Column(Integer, nullable=True)
    genre = Column(String(100), nullable=True)
    created_at = Column(
        DateTime, 
        server_default=func.current_timestamp())
    updated_at = Column(
        DateTime,
        server_default=func.current_timestamp(),
        onupdate=func.current_timestamp(),
    )


Base.metadata.create_all(bind=engine)

# ---------------------------------
# Schemas (Pydantic v2)
# ---------------------------------
class BookCreate(BaseModel):
    title: str = Field(..., max_length=255)
    author: str = Field(..., max_length=255)
    published_year: Optional[int] = None
    genre: Optional[str] = Field(None, max_length=100)

    @field_validator("genre", mode="before")
    @classmethod
    def normalize_genre(cls, v):
        if v is None:
            return v
        v = str(v).strip().lower()
        return v or None

class BookUpdate(BookCreate):
    title: Optional[str] = Field(None, max_length=255)
    author: Optional[str] = Field(None, max_length=255)

class BookOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    author: str
    published_year: Optional[int]
    genre: Optional[str]
    created_at: datetime
    updated_at: datetime


# ---------------------------------
# App & Middlewares
# ---------------------------------
app = FastAPI(title="Book Management (FastAPI + SQLite)")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # dev only
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# เสิร์ฟ static และหน้าแรก
if PUBLIC_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(PUBLIC_DIR)), name="static")

    @app.get("/", include_in_schema=False)
    def home():
        index_file = PUBLIC_DIR / "index.html"
        if index_file.exists():
            return FileResponse(index_file)
        return {"message": "Frontend not found. Visit /docs for API docs."}
else:
    @app.get("/", include_in_schema=False)
    def home():
        return {"message": "Frontend not found. Visit /docs for API docs."}

# Auto open in browser
OPEN_URL = os.getenv("OPEN_URL", "http://127.0.0.1:8000/")
OPEN_BROWSER_ON_START = os.getenv("OPEN_BROWSER_ON_START", "1") == "1"


@app.on_event("startup")
async def _open_browser_on_start():
    if OPEN_BROWSER_ON_START:
        threading.Timer(0.8, lambda: webbrowser.open(OPEN_URL)).start()


# ---------------------------------
# DB session dependency
# ---------------------------------
def get_db() -> Session:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ---------------------------------
# Endpoints
# ---------------------------------
@app.get("/books", response_model=List[BookOut])
def list_books(db: Session = Depends(get_db)):
    return db.query(Book).order_by(Book.id.desc()).all()


@app.get("/books/{book_id}", response_model=BookOut)
def get_book(book_id: int, db: Session = Depends(get_db)):
    book = db.get(Book, book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return book


@app.post("/books", response_model=BookOut, status_code=201)
def create_book(payload: BookCreate, db: Session = Depends(get_db)):
    book = Book(**payload.model_dump())
    db.add(book)
    db.commit()
    db.refresh(book)
    return book


@app.put("/books/{book_id}", response_model=BookOut)
def update_book(book_id: int, payload: BookUpdate, db: Session = Depends(get_db)):
    book = db.get(Book, book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")

    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(book, k, v)
    db.commit()
    db.refresh(book)
    return book


@app.delete("/books/{book_id}", status_code=204)
def delete_book(book_id: int, db: Session = Depends(get_db)):
    book = db.get(Book, book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    db.delete(book)
    db.commit()
    return
