from pathlib import Path
import numpy as np
import pandas as pd
import zarr

ROOT = Path("data/CropClimateX")
COUNTIES = ["01033", "01077", "01079", "01083", "01089", "42005"]

MODIS_BANDS = [
    "sur_refl_b01", "sur_refl_b02", "sur_refl_b03",
    "sur_refl_b04", "sur_refl_b06"
]
DAYMET_BANDS = ["tmax", "tmin", "prcp", "vp", "srad"]
SOIL_BANDS = [
    "bulk_density", "cec", "clay", "ph",
    "sand", "silt", "soc"
]
DEM_BANDS = ["elevation", "slope", "aspect", "curvature"]


def temporal_features(modality, bands):
    path = ROOT / modality / "Mean.csv"
    df = pd.read_csv(path, dtype={"geoid": str})
    df["geoid"] = df["geoid"].str.zfill(5)
    df["time"] = pd.to_datetime(df["time"])

    columns = [f"band_{b}" for b in bands]
    missing = [c for c in columns if c not in df.columns]
    if missing:
        raise ValueError(f"{modality}: missing columns {missing}")

    df = df[df["geoid"].isin(COUNTIES)]
    df = df[
        (df["time"].dt.month >= 4) &
        (df["time"].dt.month <= 11)
    ].copy()
    df["year"] = df["time"].dt.year

    grouped = df.groupby(["geoid", "year"])[columns].agg(["mean", "std"])
    grouped.columns = [
        f"{modality}_{band.replace('band_', '')}_{stat}"
        for band, stat in grouped.columns
    ]
    return grouped.reset_index()


def spatial_features(modality, bands):
    rows = []

    for geoid in COUNTIES:
        stats = {}

        for path in sorted((ROOT / modality).glob(f"{modality}_{geoid}_*.zarr")):
            root = zarr.open_group(str(path), mode="r")

            for group_name in root.group_keys():
                group = root[group_name]

                for band in bands:
                    if band not in group:
                        continue

                    values = np.asarray(group[band][:], dtype=np.float64)
                    values = values[np.isfinite(values)]

                    if values.size == 0:
                        continue

                    if band not in stats:
                        stats[band] = [0.0, 0.0, 0]

                    stats[band][0] += values.sum()
                    stats[band][1] += np.square(values).sum()
                    stats[band][2] += values.size

        row = {"geoid": geoid}

        for band in bands:
            if band not in stats or stats[band][2] == 0:
                raise ValueError(f"No valid {modality}.{band} data for {geoid}")

            total, square_total, count = stats[band]
            mean = total / count
            variance = max(0.0, square_total / count - mean ** 2)

            row[f"{modality}_{band}_mean"] = mean
            row[f"{modality}_{band}_std"] = np.sqrt(variance)

        rows.append(row)

    return pd.DataFrame(rows)


print("1. Extracting MODIS growing-season features...")
modis = temporal_features("modis", MODIS_BANDS)

print("2. Extracting Daymet growing-season features...")
daymet = temporal_features("daymet", DAYMET_BANDS)

print("3. Extracting Soil spatial features...")
soil = spatial_features("soil", SOIL_BANDS)

print("4. Extracting DEM spatial features...")
dem = spatial_features("dem", DEM_BANDS)

print("5. Loading yield labels...")
labels = pd.read_csv(
    ROOT / "yield" / "master_yield_df.csv",
    dtype={"geoid": str, "crop": str}
)
labels["geoid"] = labels["geoid"].str.zfill(5)
labels["year"] = labels["year"].astype(int)
labels = labels[
    labels["geoid"].isin(COUNTIES) &
    labels["year"].between(2018, 2022)
].copy()

labels["yield"] = pd.to_numeric(labels["yield"], errors="coerce")
labels = labels.dropna(subset=["yield"])

print("6. Combining all four modalities with yield labels...")
result = labels.merge(modis, on=["geoid", "year"], how="left")
result = result.merge(daymet, on=["geoid", "year"], how="left")
result = result.merge(soil, on="geoid", how="left")
result = result.merge(dem, on="geoid", how="left")

output_dir = Path("data/processed")
output_dir.mkdir(parents=True, exist_ok=True)
output_path = output_dir / "multimodal_yield_features.csv"

result.to_csv(output_path, index=False)

feature_cols = [
    c for c in result.columns
    if c not in ["geoid", "year", "crop", "yield"]
]

print("\n========== DATASET SUMMARY ==========")
print("Rows:", len(result))
print("Feature columns:", len(feature_cols))
print("Crops:", sorted(result["crop"].unique()))
print("Years:", sorted(result["year"].unique()))
print("Counties:", sorted(result["geoid"].unique()))
print("Missing feature values:", int(result[feature_cols].isna().sum().sum()))
print("Saved:", output_path)
print("\nSample:")
print(result[["geoid", "year", "crop", "yield"]].head(10).to_string(index=False))
