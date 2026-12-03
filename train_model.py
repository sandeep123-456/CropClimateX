from pathlib import Path
import json
import joblib
import numpy as np
import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.ensemble import RandomForestRegressor, ExtraTreesRegressor
from sklearn.linear_model import Ridge
from sklearn.dummy import DummyRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

DATA = Path("data/processed/multimodal_yield_features.csv")
OUT = Path("outputs")
OUT.mkdir(exist_ok=True)

df = pd.read_csv(DATA, dtype={"geoid": str})
train = df[df.geoid.isin(["01033", "01077", "01079", "01083"])].copy()
val = df[df.geoid == "01089"].copy()
test = df[df.geoid == "42005"].copy()

numeric = [c for c in df.columns if c not in ["geoid", "crop", "yield"]]
categorical = ["crop"]

preprocessor = ColumnTransformer([
    ("numeric", Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scale", StandardScaler())
    ]), numeric),
    ("crop", OneHotEncoder(handle_unknown="ignore"), categorical)
])

models = {
    "Ridge": Ridge(alpha=10),
    "RandomForest": RandomForestRegressor(
        n_estimators=300, max_depth=5,
        min_samples_leaf=2, random_state=42
    ),
    "ExtraTrees": ExtraTreesRegressor(
        n_estimators=300, max_depth=5,
        min_samples_leaf=2, random_state=42
    )
}

X_train, y_train = train[numeric + categorical], train["yield"]
X_val, y_val = val[numeric + categorical], val["yield"]
X_test, y_test = test[numeric + categorical], test["yield"]

print("Train:", len(train), "| Validation:", len(val), "| Test:", len(test))
print("\nValidation comparison:")

results = []

baseline = DummyRegressor(strategy="mean")
baseline.fit(X_train, y_train)
base_pred = baseline.predict(X_val)
print("Mean baseline MAE:", round(mean_absolute_error(y_val, base_pred), 4))

for name, estimator in models.items():
    pipeline = Pipeline([
        ("preprocess", preprocessor),
        ("model", estimator)
    ])
    pipeline.fit(X_train, y_train)
    predictions = pipeline.predict(X_val)
    mae = mean_absolute_error(y_val, predictions)
    results.append((mae, name, estimator))
    print(f"{name}: MAE={mae:.4f}")

results.sort(key=lambda x: x[0])
best_mae, best_name, best_estimator = results[0]

print(f"\nSelected model: {best_name}")

# Refit selected model using train + validation data.
train_val = pd.concat([train, val], ignore_index=True)
final_model = Pipeline([
    ("preprocess", preprocessor),
    ("model", best_estimator)
])
final_model.fit(
    train_val[numeric + categorical],
    train_val["yield"]
)

predictions = final_model.predict(X_test)

mae = mean_absolute_error(y_test, predictions)
rmse = np.sqrt(mean_squared_error(y_test, predictions))
r2 = r2_score(y_test, predictions)

print("\n========== HELD-OUT TEST RESULTS ==========")
print("Model:", best_name)
print("Test samples:", len(test))
print("MAE:", round(mae, 4))
print("RMSE:", round(rmse, 4))
print("R2:", round(r2, 4))

test_results = test[["geoid", "year", "crop", "yield"]].copy()
test_results["predicted_yield"] = predictions
test_results["absolute_error"] = abs(
    test_results["yield"] - test_results["predicted_yield"]
)
test_results.to_csv(OUT / "model_test_predictions.csv", index=False)

joblib.dump(final_model, OUT / "crop_yield_model.joblib")

with open(OUT / "model_metadata.json", "w") as f:
    json.dump({
        "model": best_name,
        "numeric_features": numeric,
        "categorical_features": categorical,
        "target": "yield",
        "train_count": len(train),
        "validation_count": len(val),
        "test_count": len(test),
        "test_mae": mae,
        "test_rmse": rmse,
        "test_r2": r2
    }, f, indent=2)

print("\nSaved model: outputs/crop_yield_model.joblib")
print("Saved test predictions: outputs/model_test_predictions.csv")
print("\nTest predictions:")
print(test_results.to_string(index=False))
