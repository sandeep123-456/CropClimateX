# CropClimateX 🌱

**Live Demo:** https://crop-climate-x.vercel.app/

**Backend API:** https://cropclimatex-api.onrender.com

# CropClimateX
## Multimodal AI for Crop Yield Prediction and Environmental Analysis

CropClimateX is an academic machine learning project that explores crop yield prediction using multiple sources of agricultural and environmental data.

The project combines satellite, weather, soil, and terrain features to train a machine learning model and provide yield predictions through an interactive web dashboard.

## Project Overview

CropClimateX uses four major data sources:

- **MODIS:** Satellite-derived surface reflectance features
- **Daymet:** Daily weather and climate observations
- **Soil:** Soil properties such as pH, clay, sand, and organic carbon
- **DEM:** Terrain features including elevation, slope, aspect, and curvature

The extracted features are combined with historical crop yield records to create a multimodal dataset for model training.

## Model and Methodology

The current implementation uses a **Random Forest Regressor** from Scikit-learn.

Workflow:
1. Load and process satellite, climate, soil, and terrain data.
2. Extract statistical features for each county and year.
3. Combine the features with historical crop yield labels.
4. Train and evaluate regression models using a county-based data split.
5. Generate predictions through the FastAPI backend.

The current prototype contains 86 samples from 6 counties, covering 2018–2022 and four crop types: corn, cotton, oats, and soybeans.

## Model Evaluation

Evaluation was performed on a held-out county containing 15 test samples.

| Metric | Result |
|---|---:|
| Mean Absolute Error (MAE) | 1.81 |
| Root Mean Squared Error (RMSE) | 2.43 |
| R² Score | 0.36 |

These results represent an initial experimental evaluation on a small dataset subset. They do not establish generalization across other regions or growing seasons.

## Technology Stack

**Machine Learning and Data Processing**
- Python
- Scikit-learn
- Pandas and NumPy
- Xarray and Zarr
- Joblib

**Backend**
- FastAPI
- Uvicorn

**Frontend**
- React
- Tailwind CSS
- Recharts

## Application Features

- Interactive crop, county, and year selection
- Model-based crop yield prediction
- Actual vs. predicted yield comparison
- Model evaluation metrics
- Crop-wise prediction error analysis
- Environmental data feature integration

Predictions are currently supported only for county, crop, and year combinations available in the processed dataset (2018–2022). The application uses the corresponding stored multimodal features as model input; it does not yet fetch live satellite or weather data.

## Project Structure

```text
CropClimateX/
├── backend/
│   └── main.py
├── frontend/
│   └── src/
│       └── App.jsx
├── data/
│   ├── CropClimateX/
│   └── processed/
│       └── multimodal_yield_features.csv
├── outputs/
│   ├── crop_yield_model.joblib
│   ├── model_metadata.json
│   └── model_test_predictions.csv
├── build_features.py
├── train_model.py
└── README.md
```

## Running the Project

### 1. Backend

Create and activate a Python environment, install the required dependencies, and run:

```bash
python -m uvicorn backend.main:app --reload
```

The API will be available at:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 2. Frontend

Navigate to the frontend directory:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL provided by Vite in your terminal.

## Dataset and Research Attribution

This project builds upon the CropClimateX research dataset.

- Dataset: https://huggingface.co/datasets/torchgeo/CropClimateX
- Research Paper: https://www.nature.com/articles/s41597-026-06611-x
- Original Repository: https://github.com/drnhhl/CropClimateX

All original research and dataset contributions belong to their respective authors. This repository documents an implementation using a limited subset of the original dataset.

## Limitations and Future Work

- The current dataset subset covers only six counties.
- The evaluation sample is small and requires broader validation.
- Live satellite and weather data integration is not implemented.
- Direct crop stress classification is not currently implemented.
- Future work may explore larger datasets, improved temporal modelling, and validated crop stress detection.

## Disclaimer

This is an academic prototype. Predictions and evaluation results are experimental and should not be treated as validated agricultural or farming recommendations.
