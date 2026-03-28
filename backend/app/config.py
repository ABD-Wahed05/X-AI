import os
from dotenv import load_dotenv

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY", "mindguard-xai-secret-key-change-in-production-2026")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60
REFRESH_TOKEN_EXPIRE_DAYS = 7

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./mindguard.db")

# app/config.py is at backend/app/config.py, so 2 levels up = backend/
_BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_ML_DIR = os.path.join(_BACKEND_DIR, "ml_pipeline")

MODEL_PATH = os.path.join(_ML_DIR, "model.joblib")
EXPLAINER_PATH = os.path.join(_ML_DIR, "shap_explainer.joblib")
BACKGROUND_DATA_PATH = os.path.join(_ML_DIR, "background_data.joblib")

RISK_LABELS = {0: "Low Risk", 1: "Moderate Risk", 2: "High Risk"}
RISK_COLORS = {0: "#10b981", 1: "#f59e0b", 2: "#ef4444"}

FEATURE_NAMES = [
    "emotional_exhaustion",
    "anxiety_frequency",
    "depressive_thoughts",
    "sleep_hours_avg",
    "sleep_quality",
    "insomnia_days_per_week",
    "work_hours_per_day",
    "workload_pressure",
    "work_life_balance",
    "social_support_score",
    "loneliness_score",
    "physical_activity_days",
    "stress_level",
    "motivation_level",
    "coping_ability",
]
