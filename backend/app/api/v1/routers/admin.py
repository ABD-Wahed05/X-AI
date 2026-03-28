from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from typing import List

from app.models.database import get_db, User, Prediction, ModelRegistry
from app.schemas.schemas import AdminMetrics, ModelVersionOut
from app.services.auth_service import require_admin

router = APIRouter(prefix="/api/v1/admin", tags=["Admin"])


@router.get("/metrics", response_model=AdminMetrics)
def get_metrics(db: Session = Depends(get_db), _: User = Depends(require_admin)):
    total = db.query(Prediction).count()
    low = db.query(Prediction).filter(Prediction.risk_label == 0).count()
    mod = db.query(Prediction).filter(Prediction.risk_label == 1).count()
    high = db.query(Prediction).filter(Prediction.risk_label == 2).count()
    users = db.query(User).count()
    week_ago = datetime.utcnow() - timedelta(days=7)
    last7 = db.query(Prediction).filter(Prediction.created_at >= week_ago).count()
    return AdminMetrics(
        total_predictions=total,
        low_risk_count=low,
        moderate_risk_count=mod,
        high_risk_count=high,
        total_users=users,
        predictions_last_7_days=last7,
    )


@router.get("/models", response_model=List[ModelVersionOut])
def list_models(db: Session = Depends(get_db), _: User = Depends(require_admin)):
    return db.query(ModelRegistry).order_by(ModelRegistry.created_at.desc()).all()


@router.put("/models/{version}/promote")
def promote_model(version: str, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    db.query(ModelRegistry).update({"is_active": False})
    model = db.query(ModelRegistry).filter(ModelRegistry.version == version).first()
    if model:
        model.is_active = True
        model.promoted_at = datetime.utcnow()
        db.commit()
    return {"status": "promoted", "version": version}


@router.post("/models/retrain")
def trigger_retrain(_: User = Depends(require_admin)):
    return {"status": "queued", "message": "Model retraining queued. In production this would dispatch a Celery task."}
