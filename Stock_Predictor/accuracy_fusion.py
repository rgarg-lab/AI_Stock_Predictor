import pandas as pd
import numpy as np

from xgboost import XGBRegressor


TECHNICAL_FILE = "reliance_final_dataset_news_decay2.csv"
MACRO_FILE = "reliance_macro_agents_6.csv"


tech_df = pd.read_csv(TECHNICAL_FILE)
macro_df = pd.read_csv(MACRO_FILE)

tech_df["Date"] = pd.to_datetime(tech_df["Date"])
macro_df["Date"] = pd.to_datetime(macro_df["Date"])

tech_df = tech_df.sort_values("Date").reset_index(drop=True)
macro_df = macro_df.sort_values("Date").reset_index(drop=True)


# ==================================================
# TARGETS
# ==================================================

tech_df["Next_Close"] = tech_df["Close"].shift(-1)
tech_df["Next_High"] = tech_df["High"].shift(-1)
tech_df["Next_Low"] = tech_df["Low"].shift(-1)

tech_df["Target"] = tech_df["Next_Close"] / tech_df["Close"] - 1
tech_df["Target_Percent"] = tech_df["Target"] * 100

macro_df["Next_Close"] = macro_df["Close"].shift(-1)
macro_df["Next_High"] = macro_df["High"].shift(-1)
macro_df["Next_Low"] = macro_df["Low"].shift(-1)

macro_df["Target"] = macro_df["Next_Close"] / macro_df["Close"] - 1
macro_df["Target_Percent"] = macro_df["Target"] * 100

# Fill feature blanks first
tech_df = tech_df.ffill()
macro_df = macro_df.ffill()

# Only remove rows where actual next-day target is missing
tech_df = tech_df.dropna(subset=[
    "Target",
    "Target_Percent",
    "Next_Close",
    "Next_High",
    "Next_Low"
]).reset_index(drop=True)

macro_df = macro_df.dropna(subset=[
    "Target",
    "Target_Percent",
    "Next_Close",
    "Next_High",
    "Next_Low"
]).reset_index(drop=True)
# ==================================================
# FEATURES
# ==================================================

tech_drop_cols = [
    "Date",
    "Target",
    "Target_Percent",
    "Next_Close",
    "Next_High",
    "Next_Low"
]

tech_features = [
    col for col in tech_df.columns
    if col not in tech_drop_cols
]


macro_features = [
    col for col in macro_df.columns
    if any(x in col for x in [
        "Brent",
        "USDINR",
        "Nifty",
        "IndiaVIX",
        "SP500",
        "Nasdaq",
        "DowJones",
        "Gold"
    ])
]


# ==================================================
# TRAIN TEST SPLIT
# Train: 2017-2024
# Test : 2025-2026
# ==================================================

tech_train = tech_df[
    (tech_df["Date"] >= "2017-01-01") &
    (tech_df["Date"] <= "2024-12-31")
]

tech_test = tech_df[
    tech_df["Date"] >= "2025-01-01"
]

macro_train = macro_df[
    (macro_df["Date"] >= "2017-01-01") &
    (macro_df["Date"] <= "2024-12-31")
]

macro_test = macro_df[
    macro_df["Date"] >= "2025-01-01"
]


# ==================================================
# MODELS
# ==================================================

tech_model = XGBRegressor(
    n_estimators=322,
    max_depth=3,
    learning_rate=0.03,
    subsample=0.8,
    colsample_bytree=0.8,
    random_state=42
)

macro_model = XGBRegressor(
    n_estimators=526,
    max_depth=7,
    learning_rate=0.03,
    subsample=0.8,
    colsample_bytree=0.8,
    random_state=42
)


tech_model.fit(
    tech_train[tech_features],
    tech_train["Target_Percent"]
)

macro_model.fit(
    macro_train[macro_features],
    macro_train["Target_Percent"]
)


# ==================================================
# PREDICTIONS
# ==================================================

tech_test = tech_test.copy()
macro_test = macro_test.copy()

tech_test["Technical_Move_%"] = tech_model.predict(
    tech_test[tech_features]
)

macro_test["Macro_Move_%"] = macro_model.predict(
    macro_test[macro_features]
)

# only if your macro model is still 100x inflated
macro_test["Macro_Move_%"] = macro_test["Macro_Move_%"] / 100


# ==================================================
# MERGE BOTH AGENTS BY DATE
# ==================================================

final = tech_test[[
    "Date",
    "Close",
    "Next_High",
    "Next_Low",
    "Technical_Move_%"
]].merge(
    macro_test[[
        "Date",
        "Macro_Move_%"
    ]],
    on="Date",
    how="inner"
)


# ==================================================
# FUSION RANGE
# ==================================================

final["Lower_Move_%"] = final[[
    "Technical_Move_%",
    "Macro_Move_%"
]].min(axis=1)

final["Upper_Move_%"] = final[[
    "Technical_Move_%",
    "Macro_Move_%"
]].max(axis=1)

final["Predicted_Low_Price"] = (
    final["Close"] *
    (1 + final["Lower_Move_%"] / 100)
)

final["Predicted_High_Price"] = (
    final["Close"] *
    (1 + final["Upper_Move_%"] / 100)
)


# ==================================================
# RANGE EVALUATION
# ==================================================

final["Strict_Inside"] = (
    (final["Predicted_Low_Price"] >= final["Next_Low"]) &
    (final["Predicted_High_Price"] <= final["Next_High"])
)

final["Overlap"] = (
    (final["Predicted_High_Price"] >= final["Next_Low"]) &
    (final["Predicted_Low_Price"] <= final["Next_High"])
)

final["Actual_Range_Width"] = (
    final["Next_High"] -
    final["Next_Low"]
)

final["Predicted_Range_Width"] = (
    final["Predicted_High_Price"] -
    final["Predicted_Low_Price"]
)
# ==================================================
# PARTIAL OVERLAP METRICS
# ==================================================

overlap_length = (
    np.minimum(
        final["Predicted_High_Price"],
        final["Next_High"]
    )
    -
    np.maximum(
        final["Predicted_Low_Price"],
        final["Next_Low"]
    )
)

overlap_length = overlap_length.clip(lower=0)


predicted_width = (
    final["Predicted_High_Price"]
    -
    final["Predicted_Low_Price"]
)

actual_width = (
    final["Next_High"]
    -
    final["Next_Low"]
)


# How much of our prediction was actually correct
final["Overlap_Precision_%"] = (
    overlap_length /
    predicted_width.replace(0, np.nan)
) * 100


# How much of the actual market movement we captured
final["Overlap_Recall_%"] = (
    overlap_length /
    actual_width.replace(0, np.nan)
) * 100


final["Overlap_Precision_%"] = (
    final["Overlap_Precision_%"]
    .fillna(0)
    .clip(0, 100)
)

final["Overlap_Recall_%"] = (
    final["Overlap_Recall_%"]
    .fillna(0)
    .clip(0, 100)
)

# ==================================================
# RESULTS
# ==================================================

print("\n" + "=" * 80)
print("FUSION RANGE BACKTEST RESULTS")
print("=" * 80)

print("Total Days              :", len(final))
print("Date Range              :", final["Date"].min(), "to", final["Date"].max())

print("\nStrict Inside Count     :", final["Strict_Inside"].sum())
print("Strict Inside Accuracy  :", round(final["Strict_Inside"].mean() * 100, 2), "%")

print("\nOverlap Count           :", final["Overlap"].sum())
print("Overlap Accuracy        :", round(final["Overlap"].mean() * 100, 2), "%")

print("\nAverage Overlap Precision :", round(final["Overlap_Precision_%"].mean(), 2), "%")
print("Average Overlap Recall    :", round(final["Overlap_Recall_%"].mean(), 2), "%")

print("\nAvg Actual Range Width  :", round(actual_width.mean(), 2))
print("Avg Pred Range Width    :", round(predicted_width.mean(), 2))
print(final[[
    "Date",
    "Close",
    "Technical_Move_%",
    "Macro_Move_%",
    "Lower_Move_%",
    "Upper_Move_%",
    "Predicted_Low_Price",
    "Predicted_High_Price",
    "Next_Low",
    "Next_High",
    "Strict_Inside",
    "Overlap"
]].tail(20))