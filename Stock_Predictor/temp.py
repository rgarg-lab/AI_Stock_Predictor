import yfinance as yf

ticker = "RELIANCE.NS"

df = yf.download(
    ticker,
    period="10d",
    auto_adjust=False,
    progress=False
)

print(df)
print("\nLatest available trading date:", df.index[-1].date())