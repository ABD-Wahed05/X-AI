from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, JSON, Boolean, ForeignKey, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime
from app.config import DATABASE_URL

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email_hash = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(String, default="user")  # user, admin, data_scientist
    consent_given = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    submissions = relationship("SurveySubmission", back_populates="user")
    audit_logs = relationship("AuditLog", back_populates="user")


class SurveySubmission(Base):
    __tablename__ = "survey_submissions"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    submitted_at = Column(DateTime, default=datetime.utcnow)
    feature_vector = Column(JSON)
    user = relationship("User", back_populates="submissions")
    prediction = relationship("Prediction", back_populates="submission", uselist=False)


class Prediction(Base):
    __tablename__ = "predictions"
    id = Column(Integer, primary_key=True, index=True)
    submission_id = Column(Integer, ForeignKey("survey_submissions.id"))
    model_version = Column(String, default="1.0.0")
    risk_label = Column(Integer)
    risk_label_text = Column(String)
    probabilities = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)
    submission = relationship("SurveySubmission", back_populates="prediction")
    explanation = relationship("Explanation", back_populates="prediction", uselist=False)


class Explanation(Base):
    __tablename__ = "explanations"
    id = Column(Integer, primary_key=True, index=True)
    prediction_id = Column(Integer, ForeignKey("predictions.id"))
    shap_values = Column(JSON)
    shap_base_value = Column(Float)
    lime_weights = Column(JSON)
    feature_names = Column(JSON)
    feature_values = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)
    prediction = relationship("Prediction", back_populates="explanation")


class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String)
    details = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    ip_hash = Column(String, nullable=True)
    user = relationship("User", back_populates="audit_logs")


class ModelRegistry(Base):
    __tablename__ = "model_registry"
    id = Column(Integer, primary_key=True, index=True)
    model_name = Column(String, default="XGBoostClassifier")
    version = Column(String)
    metrics = Column(JSON)
    is_active = Column(Boolean, default=False)
    promoted_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
