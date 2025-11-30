from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routers import auth, students, faculty, events, organisers

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="University Event Management System",
    description="Complete 4-panel event management for universities",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(students.router)
app.include_router(faculty.router)
app.include_router(events.router)
app.include_router(organisers.router)

@app.get("/")
def read_root():
    return {
        "message": "University Event Management System API",
        "docs": "/docs",
        "version": "1.0.0"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}
