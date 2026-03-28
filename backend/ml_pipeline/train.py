"""
MindGuard XAI — ML Training Pipeline
Generates a 5000-row synthetic dataset and trains a RandomForestClassifier (3-class).
Produces: model.joblib, shap_explainer.joblib, background_data.joblib
"""

import os
import numpy as np
import pandas as pd
import joblib
import shap
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score

np.random.seed(42)
N = 5000

OUTPUT_DIR = os.path.dirname(os.path.abspath(__file__))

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

def generate_dataset(n=N):
    data = {
        "emotional_exhaustion":    np.random.randint(0, 11, n),
        "anxiety_frequency":       np.random.randint(0, 5, n),
        "depressive_thoughts":     np.random.randint(0, 5, n),
        "sleep_hours_avg":         np.random.uniform(3, 10, n).round(1),
        "sleep_quality":           np.random.randint(1, 6, n),
        "insomnia_days_per_week":  np.random.randint(0, 8, n),
        "work_hours_per_day":      np.random.uniform(2, 16, n).round(1),
        "workload_pressure":       np.random.randint(1, 11, n),
        "work_life_balance":       np.random.randint(1, 6, n),
        "social_support_score":    np.random.randint(1, 11, n),
        "loneliness_score":        np.random.randint(1, 11, n),
        "physical_activity_days":  np.random.randint(0, 8, n),
        "stress_level":            np.random.randint(0, 11, n),
        "motivation_level":        np.random.randint(1, 6, n),
        "coping_ability":          np.random.randint(1, 6, n),
    }
    df = pd.DataFrame(data)

    # Domain-calibrated risk score
    risk_score = (
        df["emotional_exhaustion"] * 0.15
        + df["anxiety_frequency"] * 0.12
        + df["depressive_thoughts"] * 0.13
        + (8 - df["sleep_hours_avg"]) * 0.06
        + (6 - df["sleep_quality"]) * 0.04
        + df["insomnia_days_per_week"] * 0.05
        + df["workload_pressure"] * 0.08
        + (6 - df["work_life_balance"]) * 0.05
        + (11 - df["social_support_score"]) * 0.06
        + df["loneliness_score"] * 0.07
        + (8 - df["physical_activity_days"]) * 0.04
        + df["stress_level"] * 0.10
        + (6 - df["motivation_level"]) * 0.03
        + (6 - df["coping_ability"]) * 0.05
        + np.random.uniform(-0.5, 0.5, n)
    )

    # Map to 3 classes: 0=Low, 1=Moderate, 2=High
    q33, q66 = np.percentile(risk_score, [33, 66])
    labels = np.where(risk_score < q33, 0, np.where(risk_score < q66, 1, 2))
    df["label"] = labels
    return df


def train():
    print("Generating synthetic dataset...")
    df = generate_dataset()
    X = df[FEATURE_NAMES].values
    y = df["label"].values

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

    print("Training RandomForest classifier...")
    model = RandomForestClassifier(
        n_estimators=300,
        max_depth=12,
        min_samples_split=5,
        class_weight='balanced',
        random_state=42,
        n_jobs=-1,
    )
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"\nAccuracy: {acc:.4f}")
    print(classification_report(y_test, y_pred, target_names=["Low", "Moderate", "High"]))

    metrics = {
        "accuracy": round(acc, 4),
        "n_train": len(X_train),
        "n_test": len(X_test),
    }

    # Save model
    model_path = os.path.join(OUTPUT_DIR, "model.joblib")
    joblib.dump(model, model_path)
    print(f"Model saved → {model_path}")

    # Save background data sample for SHAP/LIME
    bg_idx = np.random.choice(len(X_train), size=200, replace=False)
    # Cast X_train (which might be typed as Sized by the IDE) to an ndarray to fix typings.
    background = np.asarray(X_train)[bg_idx]
    bg_path = os.path.join(OUTPUT_DIR, "background_data.joblib")
    joblib.dump(background, bg_path)
    print(f"Background data saved → {bg_path}")

    # Pre-build and save SHAP explainer
    print("Building SHAP TreeExplainer...")
    explainer = shap.TreeExplainer(model, background)
    exp_path = os.path.join(OUTPUT_DIR, "shap_explainer.joblib")
    joblib.dump(explainer, exp_path)
    print(f"SHAP explainer saved → {exp_path}")

    print("\n✅ Training complete!")
    return metrics


if __name__ == "__main__":
    train()
