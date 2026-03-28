import joblib
import numpy as np
import shap
import lime
import lime.lime_tabular
import os
from app.config import MODEL_PATH, EXPLAINER_PATH, BACKGROUND_DATA_PATH, FEATURE_NAMES, RISK_LABELS

_model = None
_explainer = None
_background = None
_lime_explainer = None


def _load_assets():
    global _model, _explainer, _background, _lime_explainer
    if _model is None:
        _model = joblib.load(MODEL_PATH)
        _background = joblib.load(BACKGROUND_DATA_PATH)
        _explainer = shap.TreeExplainer(_model, _background)
        _lime_explainer = lime.lime_tabular.LimeTabularExplainer(
            _background,
            feature_names=FEATURE_NAMES,
            class_names=list(RISK_LABELS.values()),
            mode="classification",
            discretize_continuous=False,
        )


def predict(feature_vector: dict) -> dict:
    _load_assets()
    if _model is None:
        raise RuntimeError("ML Model failed to load.")
    arr = np.array([[feature_vector[f] for f in FEATURE_NAMES]], dtype=float)
    proba = _model.predict_proba(arr)[0]
    risk_label = int(np.argmax(proba))
    return {
        "risk_label": risk_label,
        "risk_label_text": RISK_LABELS[risk_label],
        "probabilities": {
            "Low Risk": float(proba[0]),
            "Moderate Risk": float(proba[1]),
            "High Risk": float(proba[2]),
        },
    }


def explain_shap(feature_vector: dict) -> dict:
    _load_assets()
    if _model is None or _explainer is None:
        raise RuntimeError("ML Model or Explainer failed to load.")
    arr = np.array([[feature_vector[f] for f in FEATURE_NAMES]], dtype=float)
    # TreeExplainer.shap_values() for RF can return list[ndarray] or ndarray(samples, features, classes)
    proba = _model.predict_proba(arr)[0]
    predicted_class = int(np.argmax(proba))
    sv = _explainer.shap_values(arr)
    
    # Handle the case where sv is (samples, features, classes) or list of (samples, features)
    if isinstance(sv, list):
        # Case: list of arrays (one per class)
        shap_vals = sv[predicted_class][0].tolist()
    elif len(sv.shape) == 3:
        # Case: 3D array (samples, features, classes)
        shap_vals = sv[0, :, predicted_class].tolist()
    else:
        # Case: single class output or other
        shap_vals = sv[0].tolist()
        
    base_vals = _explainer.expected_value
    # expected_value can be list, array, or scalar
    if isinstance(base_vals, (list, np.ndarray)):
        base_val = float(base_vals[predicted_class])
    else:
        base_val = float(base_vals)
    return {
        "shap_values": shap_vals,
        "shap_base_value": base_val,
        "feature_names": FEATURE_NAMES,
        "feature_values": arr[0].tolist(),
    }


def explain_lime(feature_vector: dict) -> dict:
    _load_assets()
    if _model is None or _lime_explainer is None:
        raise RuntimeError("ML Model or LIME Explainer failed to load.")
    arr = np.array([feature_vector[f] for f in FEATURE_NAMES], dtype=float)
    proba = _model.predict_proba(arr.reshape(1, -1))[0]
    predicted_class = int(np.argmax(proba))
    exp = _lime_explainer.explain_instance(
        arr,
        _model.predict_proba,
        num_features=15,
        top_labels=1,
        labels=(predicted_class,),
    )
    weights = [
        {"feature": feat, "weight": float(w)}
        for feat, w in exp.as_list(label=predicted_class)
    ]
    return {"lime_weights": weights}
