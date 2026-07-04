import pandas as pd
import yfinance as yf
from datetime import datetime, timedelta

# ==================================================
# FILES
# ==================================================

INPUT_FILE = "reliance_macro_agents_6.csv"
OUTPUT_FILE = "reliance_macro_new_rows.csv"

LOOKBACK_DAYS = 300

# ==================================================
# MACRO TICKERS
# ==================================================

MACRO_TICKERS = {
    "Brent": "BZ=F",
    "USDINR": "INR=X",
    "Nifty": "^NSEI",
    "IndiaVIX": "^INDIAVIX",
    "NiftyEnergy": "^CNXENERGY",
    "SP500": "^GSPC",
    "Nasdaq": "^IXIC",
    "DowJones": "^DJI",
    "Gold": "GC=F"
}

# ==================================================
# FUNCTIONS
# ==================================================

def flatten_columns(df):
    if isinstance(df.columns, pd.MultiIndex):
        df.columns = [col[0] for col in df.columns]
    return df


def download_data(ticker, start, end):
    df = yf.download(
        ticker,
        start=start,
        end=end,
        auto_adjust=False,
        progress=False,
        threads=False
    )

    df = flatten_columns(df)

    if df.empty:
        print("No data downloaded:", ticker)
        return pd.DataFrame()

    df = df.reset_index()

    if "Date" not in df.columns:
        df.rename(columns={df.columns[0]: "Date"}, inplace=True)

    df["Date"] = pd.to_datetime(df["Date"]).dt.tz_localize(None)

    return df


def add_macro_features(df, name):
    df = df.sort_values("Date").copy()

    df[f"{name}_Return_1D"] = df["Close"].pct_change(1) * 100
    df[f"{name}_Return_3D"] = df["Close"].pct_change(3) * 100
    df[f"{name}_Return_7D"] = df["Close"].pct_change(7) * 100
    df[f"{name}_Volatility_7D"] = df[f"{name}_Return_1D"].rolling(7).std()

    return df[[
        "Date",
        f"{name}_Return_1D",
        f"{name}_Return_3D",
        f"{name}_Return_7D",
        f"{name}_Volatility_7D"
    ]]


# ==================================================
# LOAD OLD CSV
# ==================================================

old_df = pd.read_csv(INPUT_FILE)
old_df["Date"] = pd.to_datetime(old_df["Date"])

original_columns = old_df.columns.tolist()
latest_date = old_df["Date"].max()

today = datetime.today()
start_date = latest_date - timedelta(days=LOOKBACK_DAYS)
end_date = today + timedelta(days=1)

print("=" * 70)
print("MACRO NEW ROW GENERATOR")
print("=" * 70)
print("Input file :", INPUT_FILE)
print("Output file:", OUTPUT_FILE)
print("Latest date:", latest_date.date())
print("Today      :", today.date())

# ==================================================
# DOWNLOAD RELIANCE ONLY FOR NEW ROW DATES
# ==================================================

reliance = download_data("RELIANCE.NS", start_date, end_date)

if reliance.empty:
    raise Exception("Reliance data not downloaded")

reliance = reliance.sort_values("Date").copy()

# ==================================================
# RELIANCE TECHNICAL FEATURES
# ==================================================

reliance["Target"] = reliance["Close"].pct_change().shift(-1) * 100
reliance["Daily_Return"] = reliance["Close"].pct_change() * 100

reliance["SMA_10"] = reliance["Close"].rolling(10).mean()
reliance["SMA_20"] = reliance["Close"].rolling(20).mean()
reliance["SMA_50"] = reliance["Close"].rolling(50).mean()
reliance["SMA_200"] = reliance["Close"].rolling(200).mean()

reliance["EMA_12"] = reliance["Close"].ewm(span=12, adjust=False).mean()
reliance["EMA_26"] = reliance["Close"].ewm(span=26, adjust=False).mean()

reliance["MACD"] = reliance["EMA_12"] - reliance["EMA_26"]
reliance["MACD_Signal"] = reliance["MACD"].ewm(span=9, adjust=False).mean()

delta = reliance["Close"].diff()
gain = delta.clip(lower=0)
loss = -delta.clip(upper=0)

avg_gain = gain.rolling(14).mean()
avg_loss = loss.rolling(14).mean()

rs = avg_gain / avg_loss
reliance["RSI"] = 100 - (100 / (1 + rs))

reliance["Volatility"] = reliance["Daily_Return"].rolling(10).std()

reliance["BB_Middle"] = reliance["Close"].rolling(20).mean()
bb_std = reliance["Close"].rolling(20).std()
reliance["BB_Upper"] = reliance["BB_Middle"] + (2 * bb_std)
reliance["BB_Lower"] = reliance["BB_Middle"] - (2 * bb_std)

reliance["Volume_MA20"] = reliance["Volume"].rolling(20).mean()
reliance["Volume_Change"] = reliance["Volume"].pct_change() * 100

for i in range(1, 31):
    reliance[f"Close_Lag_{i}"] = reliance["Close"].shift(i)

reliance["High_Low_Spread"] = reliance["High"] - reliance["Low"]
reliance["Open_Close_Spread"] = reliance["Open"] - reliance["Close"]

reliance["Weekly_Return"] = reliance["Close"].pct_change(5) * 100
reliance["Monthly_Return"] = reliance["Close"].pct_change(21) * 100

# ==================================================
# NEWS PLACEHOLDER
# ==================================================

if "Daily_Sentiment" in original_columns:
    reliance["Daily_Sentiment"] = 0

if "News_Available" in original_columns:
    reliance["News_Available"] = 0

# ==================================================
# DOWNLOAD MACRO DATA
# ==================================================

macro_final = None

for name, ticker in MACRO_TICKERS.items():
    print("Downloading:", name, ticker)

    macro = download_data(ticker, start_date, end_date)

    if macro.empty:
        continue

    macro_features = add_macro_features(macro, name)

    if macro_final is None:
        macro_final = macro_features
    else:
        macro_final = pd.merge(
            macro_final,
            macro_features,
            on="Date",
            how="outer"
        )

if macro_final is None:
    raise Exception("No macro data downloaded")

macro_final = macro_final.sort_values("Date")

# ==================================================
# MERGE RELIANCE + MACRO
# ==================================================

new_data = pd.merge(
    reliance,
    macro_final,
    on="Date",
    how="left"
)

# ==================================================
# EXTRA FEATURES
# ==================================================

if "Nifty_Return_1D" in new_data.columns:
    new_data["NIFTY_Return"] = new_data["Nifty_Return_1D"]
    new_data["Rel_Strength"] = new_data["Daily_Return"] - new_data["NIFTY_Return"]

# ==================================================
# KEEP ONLY NEW ROWS
# ==================================================

new_rows = new_data[new_data["Date"] > latest_date].copy()

# ==================================================
# FORCE SAME COLUMN ORDER
# ==================================================

for col in original_columns:
    if col not in new_rows.columns:
        new_rows[col] = pd.NA

new_rows = new_rows[original_columns]

# ==================================================
# SAVE ONLY NEW ROWS
# ==================================================

new_rows.to_csv(OUTPUT_FILE, index=False)

print("=" * 70)
print("NEW ROW FILE CREATED")
print("=" * 70)
print("Rows generated:", len(new_rows))
print("Saved as      :", OUTPUT_FILE)
print("Date range    :", new_rows["Date"].min(), "to", new_rows["Date"].max())