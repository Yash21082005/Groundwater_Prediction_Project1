import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.svm import SVR
from sklearn.metrics import r2_score, mean_squared_error, classification_report
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
import joblib
import os

os.makedirs("model", exist_ok=True)

df = pd.read_csv("data/dataset.csv")

df.columns = df.columns.str.strip()

df = df.dropna()


X = df[
    [
        "Elevation",
        "slope",
        "Water_Dist_m",
        "Rainfall_mm",
        "Temperature",
        "Soil_Clay_pct",
    ]
]

y = df["Groundwater_Depth_m"]


X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)


model = Pipeline([
    ("scaler", StandardScaler()),
    ("svr", SVR(kernel="rbf", C=100, gamma=0.1, epsilon=0.1))
])


model.fit(X_train, y_train)


y_pred = model.predict(X_test)

print("========== REGRESSION METRICS ==========")
print("R2 Score:", r2_score(y_test, y_pred))
print("RMSE:", np.sqrt(mean_squared_error(y_test, y_pred)))


def classify(depth):
    if depth < 5:
        return 0  
    elif depth < 8:
        return 1  
    else:
        return 2   

y_test_class = [classify(y) for y in y_test]
y_pred_class = [classify(y) for y in y_pred]

print("\n========== CLASSIFICATION METRICS ==========")
print(classification_report(
    y_test_class,
    y_pred_class,
    target_names=["Highly Suitable", "Moderate", "Not Suitable"]
))


joblib.dump(model, "model/model.pkl")

df.to_csv("model/data_lookup.csv", index=False)

print("\nSVM Model and data saved successfully!")