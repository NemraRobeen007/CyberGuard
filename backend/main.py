
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import check_connection
from routes.auth import router as auth_router
from routes.scanner import router as scanner_router
from routes.history import router as history_router
from routes.reports import router as reports_router

app = FastAPI(
    title="CyberGuard API",
    description="CyberGuard Security Platform Backend",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(
    auth_router,
    prefix="/api/auth",
    tags=["Authentication"]
)

app.include_router(
    scanner_router,
    prefix="/api/scanner",
    tags=["Security Scanner"]
)

app.include_router(
    history_router,
    prefix="/api",
    tags=["Scan History"]
)

app.include_router(
    reports_router,
    prefix="/api",
    tags=["Reports"]
)


@app.on_event("startup")
def startup_event():
    check_connection()


@app.get("/")
def home():
    return {
        "message": "Welcome to CyberGuard Backend",
        "status": "Running"
    }


@app.get("/api/test")
def test_api():
    return {
        "message": "CyberGuard API is working successfully!"
    }
