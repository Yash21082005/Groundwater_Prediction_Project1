# 🌍 Groundwater Level & Borewell Suitability Prediction

## 📌 Overview
This system predicts groundwater depth and borewell suitability using a machine learning model. Users input latitude and longitude, and the system returns predicted groundwater depth along with suitability classification.

## 🧠 Machine Learning Model
- Model: Support Vector Regression (SVR)
- Kernel: RBF
- Features Used:
  - Elevation
  - Slope
  - Water Distance
  - Rainfall
  - Temperature
  - Soil Clay Percentage

## ⚙️ Tech Stack
- Backend: Flask (Python)
- Frontend: React (Vite) + Tailwind CSS
- ML: scikit-learn
- API: REST

## 📁 Project Structure
project/
├── app.py
├── model.pkl
├── data_lookup.csv
├── requirements.txt
└── frontend/
    ├── src/
    └── ...

## 🚀 How to Run

### 1. Clone Repository
```bash
git clone <your-repo-url>
cd project
```

### 2. Run Backend
```bash
pip install -r requirements.txt
python app.py
```

Backend runs on: http://localhost:5000

### 3. Run Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: http://localhost:5173

## 🔍 API Endpoints

### GET /health
Returns API status

### POST /predict
Request:
```json
{
  "latitude": 17.68,
  "longitude": 73.95
}
```

Response:
```json
{
  "predicted_groundwater_depth_m": 5.22,
  "suitability": "Moderate"
}
```

## 🎯 Features
- ML-based prediction
- Nearest grid point mapping
- Error handling & retry
- API health monitoring
- Geolocation support
- Responsive UI

## 📊 Model Performance
- R² Score: 0.87
- RMSE: 0.78 m
- MAE: 0.61 m

## 👨‍💻 Team
- Yash Vandre
- Shree Takalkar
- Yash Mulik
- Mohit Sharma

