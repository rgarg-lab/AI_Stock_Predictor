import pandas as pd
import numpy as np
import yfinance as yf
from datetime import timedelta

# ==============================
# FILE SETTINGS
# ==============================

OLD_FEATURE_FILE = "reliance_final_dataset_news_decay2.csv"
NEWS_FILE = "all_news_sentiment_finbert_sorted.csv"
OUTPUT_NEW_ROWS_FILE = "new_feature_rows_to_append.csv"

STOCK = "RELIANCE.NS"
NIFTY = "^NSEI"

LOOKBACK_DAYS = 370   # approx 250 trading days

# ==============================
# LOAD OLD CSV
# ==============================

old_df = pd.read_csv(OLD_FEATURE_FILE)
old_df["Date"] = pd.to_datetime(old_df["Date"])

last_date = old_df["Date"].max()
start_date = last_date - timedelta(days=LOOKBACK_DAYS)

print("Last date in old CSV:", last_date.date())
print("Downloading data from:", start_date.date())

# ==============================
# DOWNLOAD RELIANCE DATA
# ==============================

df = yf.download(
    STOCK,
    start=start_date.strftime("%Y-%m-%d"),
    auto_adjust=False,
    progress=False
)

df = df.reset_index()

if isinstance(df.columns, pd.MultiIndex):
    df.columns = df.columns.get_level_values(0)

df = df[["Date", "Close", "High", "Low", "Open", "Volume"]]
df["Date"] = pd.to_datetime(df["Date"])

# ==============================
# BASIC FEATURES
# ==============================

df["Target"] = (df["Close"].shift(-1) / df["Close"] - 1) * 100
df["Daily_Return"] = df["Close"].pct_change() * 100

df["SMA_10"] = df["Close"].rolling(10).mean()
df["SMA_20"] = df["Close"].rolling(20).mean()
df["SMA_50"] = df["Close"].rolling(50).mean()
df["SMA_200"] = df["Close"].rolling(200).mean()

df["EMA_12"] = df["Close"].ewm(span=12, adjust=False).mean()
df["EMA_26"] = df["Close"].ewm(span=26, adjust=False).mean()

df["MACD"] = df["EMA_12"] - df["EMA_26"]
df["MACD_Signal"] = df["MACD"].ewm(span=9, adjust=False).mean()

delta = df["Close"].diff()
gain = delta.where(delta > 0, 0)
loss = -delta.where(delta < 0, 0)

avg_gain = gain.rolling(14).mean()
avg_loss = loss.rolling(14).mean()

rs = avg_gain / avg_loss
df["RSI"] = 100 - (100 / (1 + rs))

df["Volatility"] = df["Daily_Return"].rolling(20).std()

df["BB_Middle"] = df["SMA_20"]
df["BB_Upper"] = df["BB_Middle"] + 2 * df["Close"].rolling(20).std()
df["BB_Lower"] = df["BB_Middle"] - 2 * df["Close"].rolling(20).std()

df["Volume_MA20"] = df["Volume"].rolling(20).mean()
df["Volume_Change"] = df["Volume"].pct_change() * 100

for i in range(1, 31):
    df[f"Close_Lag_{i}"] = df["Close"].shift(i)

df["High_Low_Spread"] = df["High"] - df["Low"]
df["Open_Close_Spread"] = df["Open"] - df["Close"]

df["Weekly_Return"] = df["Close"].pct_change(5) * 100
df["Monthly_Return"] = df["Close"].pct_change(21) * 100

# ==============================
# NIFTY DATA
# ==============================

nifty = yf.download(
    NIFTY,
    start=start_date.strftime("%Y-%m-%d"),
    auto_adjust=False,
    progress=False
)

if nifty.empty:
    print("NIFTY failed. Using 0 for NIFTY_Return.")
    df["NIFTY_Return"] = 0
    df["Rel_Strength"] = df["Daily_Return"]
else:
    nifty = nifty.reset_index()

    if isinstance(nifty.columns, pd.MultiIndex):
        nifty.columns = nifty.columns.get_level_values(0)

    nifty = nifty[["Date", "Close"]]
    nifty["Date"] = pd.to_datetime(nifty["Date"])
    nifty["NIFTY_Return"] = nifty["Close"].pct_change() * 100
    nifty = nifty[["Date", "NIFTY_Return"]]

    df = df.merge(nifty, on="Date", how="left")
    df["NIFTY_Return"] = df["NIFTY_Return"].fillna(0)
    df["Rel_Strength"] = df["Daily_Return"] - df["NIFTY_Return"]

# ==============================
# NEWS SENTIMENT
# ==============================

news = pd.read_csv(NEWS_FILE)
news["Date"] = pd.to_datetime(news["Date"])

def get_sentiment_value(label, score):
    label = str(label).lower()

    if label == "positive":
        return score
    elif label == "negative":
        return -score
    else:
        return 0

news["Sentiment_Value"] = news.apply(
    lambda row: get_sentiment_value(
        row["Sentiment_Label"],
        row["Sentiment_Score"]
    ),
    axis=1
)

daily_news = news.groupby("Date").agg(
    Daily_Sentiment=("Sentiment_Value", "mean"),
    News_Available=("Sentiment_Value", "count")
).reset_index()

daily_news["News_Available"] = 1

df = df.merge(daily_news, on="Date", how="left")

df["Daily_Sentiment"] = df["Daily_Sentiment"].fillna(0)
df["News_Available"] = df["News_Available"].fillna(0)

# ==============================
# DECAY2 LOGIC
# ==============================

for i in range(1, len(df)):
    if df.loc[i, "News_Available"] == 0:
        df.loc[i, "Daily_Sentiment"] = df.loc[i - 1, "Daily_Sentiment"] * 0.9

# Shift by 1 day to avoid same-day leakage
df["Daily_Sentiment"] = df["Daily_Sentiment"].shift(1)
df["News_Available"] = df["News_Available"].shift(1)

df["Daily_Sentiment"] = df["Daily_Sentiment"].fillna(0)
df["News_Available"] = df["News_Available"].fillna(0)

# ==============================
# CLEAN
# ==============================

ddf = df.replace([np.inf, -np.inf], np.nan)

# Do not drop latest row just because Target is NaN
feature_cols_without_target = [col for col in df.columns if col != "Target"]

df = df.dropna(subset=feature_cols_without_target)

# ==============================
# KEEP ONLY NEW DATES
# ==============================

new_rows = df[df["Date"] > last_date].copy()

# ==============================
# FINAL COLUMN ORDER
# ==============================

final_columns = [
    "Date", "Close", "High", "Low", "Open", "Volume", "Target",
    "Daily_Return", "SMA_10", "SMA_20", "SMA_50", "SMA_200",
    "EMA_12", "EMA_26", "MACD", "MACD_Signal", "RSI",
    "Volatility", "BB_Middle", "BB_Upper", "BB_Lower",
    "Volume_MA20", "Volume_Change",
    "Close_Lag_1", "Close_Lag_2", "Close_Lag_3", "Close_Lag_4",
    "Close_Lag_5", "Close_Lag_6", "Close_Lag_7", "Close_Lag_8",
    "Close_Lag_9", "Close_Lag_10", "Close_Lag_11", "Close_Lag_12",
    "Close_Lag_13", "Close_Lag_14", "Close_Lag_15", "Close_Lag_16",
    "Close_Lag_17", "Close_Lag_18", "Close_Lag_19", "Close_Lag_20",
    "Close_Lag_21", "Close_Lag_22", "Close_Lag_23", "Close_Lag_24",
    "Close_Lag_25", "Close_Lag_26", "Close_Lag_27", "Close_Lag_28",
    "Close_Lag_29", "Close_Lag_30",
    "High_Low_Spread", "Open_Close_Spread",
    "Weekly_Return", "Monthly_Return",
    "Daily_Sentiment", "News_Available",
    "NIFTY_Return", "Rel_Strength"
]

new_rows = new_rows[final_columns]

# ==============================
# SAVE NEW CSV
# ==============================

new_rows.to_csv(OUTPUT_NEW_ROWS_FILE, index=False)

print("\nDone!")
print("New rows generated:", len(new_rows))
print("Saved:", OUTPUT_NEW_ROWS_FILE)

if len(new_rows) > 0:
    print("New date range:", new_rows["Date"].min().date(), "to", new_rows["Date"].max().date())
    print(new_rows.tail())
else:
    print("No new dates found after", last_date.date())