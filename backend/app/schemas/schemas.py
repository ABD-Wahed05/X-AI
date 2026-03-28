from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime


# ─── Auth ────────────────────────────────────────────────────────────────────
class UserRegister(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    consent: bool


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenRefresh(BaseModel):
    refresh_token: str


class UserOut(BaseModel):
    id: int
    email: str
    role: str
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Survey ───────────────────────────────────────────────────────────────────
class SurveyFeatures(BaseModel):
    emotional_exhaustion: int = Field(ge=0, le=10)
    anxiety_frequency: int = Field(ge=0, le=4)        # 0=Never … 4=Always
    depressive_thoughts: int = Field(ge=0, le=4)
    sleep_hours_avg: float = Field(ge=0, le=12)
    sleep_quality: int = Field(ge=1, le=5)
    insomnia_days_per_week: int = Field(ge=0, le=7)
    work_hours_per_day: float = Field(ge=0, le=18)
    workload_pressure: int = Field(ge=1, le=10)
    work_life_balance: int = Field(ge=1, le=5)
    social_support_score: int = Field(ge=1, le=10)
    loneliness_score: int = Field(ge=1, le=10)
    physical_activity_days: int = Field(ge=0, le=7)
    stress_level: int = Field(ge=0, le=10)
    motivation_level: int = Field(ge=1, le=5)
    coping_ability: int = Field(ge=1, le=5)


class SubmissionOut(BaseModel):
    id: int
    submitted_at: datetime
    feature_vector: Dict[str, Any]
    prediction_id: Optional[int] = None

    class Config:
        from_attributes = True


# ─── Prediction ───────────────────────────────────────────────────────────────
class PredictionOut(BaseModel):
    id: int
    submission_id: int
    model_version: str
    risk_label: int
    risk_label_text: str
    probabilities: Dict[str, float]
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Explanation ──────────────────────────────────────────────────────────────
class ExplanationOut(BaseModel):
    id: int
    prediction_id: int
    shap_values: List[float]
    shap_base_value: float
    lime_weights: List[Dict[str, Any]]
    feature_names: List[str]
    feature_values: List[float]

    class Config:
        from_attributes = True


# ─── Admin ────────────────────────────────────────────────────────────────────
class ModelVersionOut(BaseModel):
    id: int
    model_name: str
    version: str
    metrics: Dict[str, Any]
    is_active: bool
    promoted_at: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True


class AdminMetrics(BaseModel):
    total_predictions: int
    low_risk_count: int
    moderate_risk_count: int
    high_risk_count: int
    total_users: int
    predictions_last_7_days: int
