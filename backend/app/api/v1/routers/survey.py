from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.models.database import get_db, User, SurveySubmission, Prediction, Explanation
from app.schemas.schemas import SurveyFeatures, SubmissionOut, PredictionOut, ExplanationOut
from app.services.auth_service import get_current_user
from app.ml import inference

router = APIRouter(prefix="/api/v1/survey", tags=["Survey"])


@router.post("/submit", response_model=PredictionOut)
def submit_survey(features: SurveyFeatures, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    fv = features.model_dump()

    # Save submission
    submission = SurveySubmission(user_id=current_user.id, feature_vector=fv)
    db.add(submission)
    db.flush()

    # Run prediction
    result = inference.predict(fv)

    pred = Prediction(
        submission_id=submission.id,
        risk_label=result["risk_label"],
        risk_label_text=result["risk_label_text"],
        probabilities=result["probabilities"],
    )
    db.add(pred)
    db.flush()

    # Generate SHAP + LIME explanations
    try:
        shap_data = inference.explain_shap(fv)
        lime_data = inference.explain_lime(fv)
        exp = Explanation(
            prediction_id=pred.id,
            shap_values=shap_data["shap_values"],
            shap_base_value=shap_data["shap_base_value"],
            lime_weights=lime_data["lime_weights"],
            feature_names=shap_data["feature_names"],
            feature_values=shap_data["feature_values"],
        )
        db.add(exp)
    except Exception as e:
        print(f"Explanation error (non-fatal): {e}")

    db.commit()
    db.refresh(pred)
    return pred


@router.get("/history", response_model=List[SubmissionOut])
def get_history(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    submissions = (
        db.query(SurveySubmission)
        .filter(SurveySubmission.user_id == current_user.id)
        .order_by(SurveySubmission.submitted_at.desc())
        .all()
    )
    result = []
    for s in submissions:
        pred_id = s.prediction.id if s.prediction else None
        result.append(SubmissionOut(
            id=s.id,
            submitted_at=s.submitted_at,
            feature_vector=s.feature_vector,
            prediction_id=pred_id,
        ))
    return result
