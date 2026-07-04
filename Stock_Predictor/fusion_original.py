import pandas as pd
import numpy as np

from xgboost import XGBRegressor


TECHNICAL_FILE = "reliance_final_dataset_news_decay2.csv"
MACRO_FILE = "reliance_macro_agents_6.csv"


tech_df_all = pd.read_csv(TECHNICAL_FILE)
macro_df_all = pd.read_csv(MACRO_FILE)

tech_df_all["Date"] = pd.to_datetime(tech_df_all["Date"])
macro_df_all["Date"] = pd.to_datetime(macro_df_all["Date"])

tech_df_all = tech_df_all.sort_values("Date").reset_index(drop=True)
macro_df_all = macro_df_all.sort_values("Date").reset_index(drop=True)


# ==================================================
# TECHNICAL TARGETS
# ==================================================

tech_df_all["Target"] = tech_df_all["Close"].shift(-1) / tech_df_all["Close"] - 1

tech_prediction_df = tech_df_all.copy()

tech_df = tech_df_all.dropna(subset=["Target"]).reset_index(drop=True)

tech_drop_cols = [
    "Date",
    "Target"
]

tech_features = [
    col for col in tech_df.columns
    if col not in tech_drop_cols
]


# ==================================================
# MACRO FEATURES AND TARGET
# ==================================================

macro_features = [
    col for col in macro_df_all.columns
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

macro_df_all[macro_features] = macro_df_all[macro_features].ffill()

macro_prediction_df = macro_df_all.copy()

macro_df = macro_df_all.dropna(subset=["Target"]).reset_index(drop=True)


# ==================================================
# TRAIN TEST SPLIT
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


# ==================================================
# TRAIN TECHNICAL MODEL
# exact technical logic
# ==================================================

tech_model.fit(
    tech_train[tech_features],
    tech_train["Target"] * 100
)


# ==================================================
# TRAIN MACRO MODEL
# exact macro logic
# ==================================================

macro_model.fit(
    macro_train[macro_features],
    macro_train["Target"] * 100
)


# ==================================================
# FINAL NEXT TRADING DAY PREDICTION
# ==================================================

latest_date = tech_prediction_df.iloc[-1]["Date"]
latest_close = tech_prediction_df.iloc[-1]["Close"]

technical_move = tech_model.predict(
    tech_prediction_df[tech_features].iloc[[-1]]
)[0]

macro_move = macro_model.predict(
    macro_prediction_df[macro_features].iloc[[-1]]
)[0]

# exact same as macro agent
macro_move = macro_move / 100


lower_move = min(technical_move, macro_move)
upper_move = max(technical_move, macro_move)

predicted_low = latest_close * (1 + lower_move / 100)
predicted_high = latest_close * (1 + upper_move / 100)


print("\n" + "=" * 80)
print("FINAL NEXT TRADING DAY PREDICTION")
print("=" * 80)

print("Prediction From Date   :", latest_date)
print("Current Close          :", round(latest_close, 2))

print("\nTechnical Prediction   :", round(technical_move, 4), "%")
print("Macro Prediction       :", round(macro_move, 4), "%")

print("\nExpected Move Range    :", round(lower_move, 4), "% to", round(upper_move, 4), "%")
print("Expected Price Range   : ₹", round(predicted_low, 2), "to ₹", round(predicted_high, 2))
