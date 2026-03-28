from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.models.database import get_db, User, Prediction, Explanation
from app.schemas.schemas import PredictionOut, ExplanationOut
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/api/v1", tags=["Predictions & Explanations"])


@router.get("/predictions/{prediction_id}", response_model=PredictionOut)
def get_prediction(prediction_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    pred = db.query(Prediction).filter(Prediction.id == prediction_id).first()
    if not pred:
        raise HTTPException(status_code=404, detail="Prediction not found")
    if pred.submission.user_id != current_user.id and current_user.role not in ("admin",):
        raise HTTPException(status_code=403, detail="Access denied")
    return pred


@router.get("/explanations/{prediction_id}", response_model=ExplanationOut)
def get_explanation(prediction_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    exp = db.query(Explanation).filter(Explanation.prediction_id == prediction_id).first()
    if not exp:
        raise HTTPException(status_code=404, detail="Explanation not found")
    return exp
