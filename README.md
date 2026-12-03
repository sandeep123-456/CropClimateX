# CropClimateX
## Multimodal AI for Early Crop Stress Detection and Yield Forecasting

CropClimateX is a machine learning project focused on crop yield prediction using multimodal agricultural data.

### Project Overview
The project combines:
- Satellite imagery data (MODIS)
- Weather data (Daymet)
- Soil properties
- Terrain and elevation features

A CNN-LSTM based deep learning architecture is being developed to learn spatial and temporal patterns for crop yield forecasting.

### Technology Stack
- Python
- PyTorch
- PyTorch Lightning
- CNN-LSTM
- Xarray and Zarr
- Pandas, NumPy and Scikit-learn
- React, Tailwind CSS and Recharts (planned frontend)
- FastAPI (planned backend)

### Current Progress
- Dataset subset downloaded and explored.
- Multimodal data loading pipeline configured.
- CNN-LSTM model architecture configured.
- Initial model training and evaluation completed.
- Model tuning and frontend integration in progress.

### Dataset and Research Attribution
This project builds upon the CropClimateX research dataset.

Original dataset: https://huggingface.co/datasets/torchgeo/CropClimateX

Research paper: https://www.nature.com/articles/s41597-026-06611-x

Original repository: https://github.com/drnhhl/CropClimateX

All original research and dataset contributions belong to their respective authors. This repository documents our implementation and ongoing development.

### Disclaimer
This is an ongoing academic project. Model performance and predictions are experimental and should not be treated as validated agricultural recommendations.
