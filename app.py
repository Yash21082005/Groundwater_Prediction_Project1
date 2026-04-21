import logging

import joblib
import numpy as np
import pandas as pd
from flask import Flask, jsonify, request
from flask_cors import CORS

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Load artifacts at startup
model = joblib.load("model.pkl")
df = pd.read_csv("data_lookup.csv")
df.columns = df.columns.str.strip()
logger.info("Model and dataset loaded successfully. %d grid points.", len(df))


def _to_float(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def classify_suitability(depth_m: float) -> str:
    if depth_m < 5:
        return "Highly Suitable"
    if depth_m < 8:
        return "Moderate"
    return "Not Suitable"


@app.get("/health")
def health():
    return jsonify({"status": "ok", "grid_points": int(len(df))})


@app.post("/predict")
def predict():
    try:
        payload = request.get_json(silent=True) or {}
        lat = _to_float(payload.get("latitude"))
        lon = _to_float(payload.get("longitude"))

        if lat is None or lon is None:
            return (
                jsonify(
                    {
                        "error": "Invalid input. latitude and longitude are required numeric fields."
                    }
                ),
                400,
            )

        logger.info("Received predict request — lat: %s, lon: %s", lat, lon)

        lats = df["Latitude"].values
        lons = df["Longitude"].values
        distances = np.sqrt((lats - lat) ** 2 + (lons - lon) ** 2)
        idx = int(np.argmin(distances))
        min_dist = float(distances[idx])

        if min_dist > 0.1:
            return (
                jsonify(
                    {
                        "error": "Location outside supported Satara dataset range. Please enter coordinates within Satara district (lat 17.2–18.0, lon 73.5–74.5)."
                    }
                ),
                422,
            )

        row = df.iloc[idx]
        logger.info(
            "Nearest grid index: %d, distance: %.4f degrees, lat: %.4f, lon: %.4f",
            idx,
            min_dist,
            float(row["Latitude"]),
            float(row["Longitude"]),
        )

        features = [
            float(row["Elevation"]),
            float(row["slope"]),
            float(row["Water_Dist_m"]),
            float(row["Rainfall_mm"]),
            float(row["Temperature"]),
            float(row["Soil_Clay_pct"]),
        ]

        features_array = np.array(features).reshape(1, 6)
        depth = float(model.predict(features_array)[0])
        logger.info("Predicted groundwater depth: %.2f m", depth)

        suitability = classify_suitability(depth)

        return jsonify(
            {
                "predicted_groundwater_depth_m": round(depth, 2),
                "suitability": suitability,
                "nearest_lat": float(row["Latitude"]),
                "nearest_lon": float(row["Longitude"]),
                "distance_degrees": round(min_dist, 4),
                "features_used": {
                    "elevation": float(row["Elevation"]),
                    "slope": float(row["slope"]),
                    "water_dist_m": float(row["Water_Dist_m"]),
                    "rainfall_mm": float(row["Rainfall_mm"]),
                    "temperature": float(row["Temperature"]),
                    "soil_clay_pct": float(row["Soil_Clay_pct"]),
                },
            }
        )
    except Exception as e:
        logger.error("Prediction error: %s", str(e))
        return (
            jsonify({"error": "Internal server error during prediction."}),
            500,
        )


if __name__ == "__main__":
    app.run(debug=True, port=5000)