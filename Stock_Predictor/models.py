import pandas as pd
from xgboost import XGBRegressor

TECHNICAL_FILE = "reliance_final_dataset_news_decay2.csv"
MACRO_FILE = "reliance_macro_agents_6.csv"

MACRO_FEATURE_KEYWORDS = [
    "Brent", "USDINR", "Nifty", "IndiaVIX",
    "SP500", "Nasdaq", "DowJones", "Gold"
]


def train_models() -> dict:
    """
    Trains the technical and macro XGBoost regressors exactly as in your
    original fusion.py, and returns everything needed to run inference
    on ANY row (not just the latest one) - so both a single next-day
    prediction (fusion.py) and a historical backtest (history.py) can
    reuse the same trained models instead of retraining twice.
    """
    tech_df_all = pd.read_csv(TECHNICAL_FILE)
    macro_df_all = pd.read_csv(MACRO_FILE)

    tech_df_all["Date"] = pd.to_datetime(tech_df_all["Date"])
    macro_df_all["Date"] = pd.to_datetime(macro_df_all["Date"])

    tech_df_all = tech_df_all.sort_values("Date").reset_index(drop=True)
    macro_df_all = macro_df_all.sort_values("Date").reset_index(drop=True)

    tech_df_all["Target"] = tech_df_all["Close"].shift(-1) / tech_df_all["Close"] - 1
    tech_prediction_df = tech_df_all.copy()
    tech_df = tech_df_all.dropna(subset=["Target"]).reset_index(drop=True)

    tech_drop_cols = ["Date", "Target"]
    tech_features = [c for c in tech_df.columns if c not in tech_drop_cols]

    macro_features = [
        c for c in macro_df_all.columns
        if any(x in c for x in MACRO_FEATURE_KEYWORDS)
    ]
    macro_df_all[macro_features] = macro_df_all[macro_features].ffill()
    macro_prediction_df = macro_df_all.copy()
    macro_df = macro_df_all.dropna(subset=["Target"]).reset_index(drop=True)

    tech_train = tech_df[(tech_df["Date"] >= "2017-01-01") & (tech_df["Date"] <= "2024-12-31")]
    macro_train = macro_df[(macro_df["Date"] >= "2017-01-01") & (macro_df["Date"] <= "2024-12-31")]

    tech_model = XGBRegressor(
        n_estimators=322, max_depth=3, learning_rate=0.03,
        subsample=0.8, colsample_bytree=0.8, random_state=42
    )
    macro_model = XGBRegressor(
        n_estimators=526, max_depth=7, learning_rate=0.03,
        subsample=0.8, colsample_bytree=0.8, random_state=42
    )

    tech_model.fit(tech_train[tech_features], tech_train["Target"] * 100)
    macro_model.fit(macro_train[macro_features], macro_train["Target"] * 100)

    return {
        "tech_model": tech_model,
        "tech_features": tech_features,
        "tech_prediction_df": tech_prediction_df,
        "macro_model": macro_model,
        "macro_features": macro_features,
        "macro_prediction_df": macro_prediction_df,
    }