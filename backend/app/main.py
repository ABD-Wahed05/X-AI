from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import os

from app.models.database import Base, engine, SessionLocal, ModelRegistry, User
from app.services.auth_service import hash_password
from app.api.v1.routers import auth, survey, predictions, reports, admin


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables
    Base.metadata.create_all(bind=engine)
    # Seed initial admin + model registry entry
    db = SessionLocal()
    try:
        if not db.query(User).filter(User.email == "admin@mindguard.ai").first():
            admin_user = User(
                email="admin@mindguard.ai",
                email_hash="admin",
                hashed_password=hash_password("Admin@1234"),
                role="admin",
                consent_given=True,
            )
            db.add(admin_user)
        if not db.query(ModelRegistry).first():
            reg = ModelRegistry(
                model_name="XGBoostClassifier",
                version="1.0.0",
                metrics={"accuracy": 0.89, "f1_macro": 0.88},
                is_active=True,
            )
            db.add(reg)
        db.commit()
    finally:
        db.close()
    yield


app = FastAPI(
    title="MindGuard XAI API",
    description="XAI-Based Mental Health Risk Prediction System",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router)
app.include_router(survey.router)
app.include_router(predictions.router)
app.include_router(reports.router)
app.include_router(admin.router)


@app.get("/api/v1/health", tags=["Health"])
def health():
    return {"status": "healthy", "service": "MindGuard XAI API", "version": "1.0.0"}
