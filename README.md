# 🌍 Groundwater Level & Borewell Suitability Prediction

> ML-powered system to predict groundwater depth and borewell suitability using geospatial data and SVR.

---

## 📌 Overview
This project predicts **groundwater depth** and **borewell suitability** for locations in Satara District, Maharashtra.

Users input latitude and longitude → the system:
1. Finds the nearest grid point  
2. Extracts environmental features  
3. Uses a machine learning model to predict groundwater depth  
4. Classifies suitability (Highly Suitable / Moderate / Not Suitable)

---

## 🧠 Machine Learning Model
- Model: **Support Vector Regression (SVR)**
- Kernel: **RBF**
- Features:
  - Elevation
  - Slope
  - Water Distance
  - Rainfall
  - Temperature
  - Soil Clay %

---

## ⚙️ Tech Stack
- **Frontend:** React (Vite) + Tailwind CSS  
- **Backend:** Flask (Python)  
- **ML:** scikit-learn  
- **API:** REST  

---

## ✨ Features
- 📍 Location-based prediction  
- 🤖 ML-powered depth estimation  
- 🎯 Suitability classification  
- 🔄 Retry & error handling  
- 🌐 API health monitoring  
- 📱 Responsive UI  
- 📍 Geolocation support  

---

## 🧪 How It Works

```
User Input (lat/lon)
        ↓
Nearest Grid Point
        ↓
Feature Extraction (6 parameters)
        ↓
ML Model (SVR)
        ↓
Predict Depth
        ↓
Classify Suitability
```

---

## 📁 Project Structure

```
project/
├── app.py
├── model.pkl
├── data_lookup.csv
├── requirements.txt
└── frontend/
    ├── src/
    └── ...
```

---

## 🚀 How to Run

### 1. Clone Repository
```bash
git clone https://github.com/Yash21082005/Groundwater_Prediction_Project1.git
cd Groundwater_Prediction_Project1
```

### 2. Run Backend
```bash
pip install -r requirements.txt
python app.py
```
Backend runs on: http://localhost:5000

---

### 3. Run Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on: http://localhost:5173

---

## 🔍 API Endpoints

### GET /health
Returns API status

### POST /predict

#### Request
```json
{
  "latitude": 17.68,
  "longitude": 73.95
}
```

#### Response
```json
{
  "predicted_groundwater_depth_m": 5.22,
  "suitability": "Moderate"
}
```

---

## 📊 Model Performance
- R² Score: **0.87**
- RMSE: **0.78 m**
- MAE: **0.61 m**

---

## ⚠️ Notes
- Works only within Satara district dataset  
- Uses nearest grid approximation  
- Predictions depend on dataset quality  

---

## 👨‍💻 Team
- Yash Vandre  
- Shree Takalkar  
- Yash Mulik  
- Mohit Sharma  

---

## ⭐ Show some support
If you like this project, give it a ⭐ on GitHub!
