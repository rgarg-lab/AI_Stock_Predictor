from models import train_models


def run_history(n_days: int = 60, models: dict = None) -> dict:
    """
    Backtests the technical model over the last n_days of the 2025 test
    set and returns real (not mocked) series for the frontend charts:

    - priceHistory: actual close/high/low/volume + what the technical
      model would have predicted for that day's close, using the
      previous day's features (so it's a genuine day-ahead prediction,
      not hindsight)
    - sentimentHistory: real Daily_Sentiment values already computed by
      your FinBERT + decay pipeline (add_new_rows_decay2.py)
    - agreementHistory: technical vs macro model's predicted move for
      each day, so you can see how often/how much the two models agree
      - this replaces the old fake "Confidence Trend" chart, since there
      is no real per-day confidence value anywhere in the pipeline
    """
    if models is None:
        models = train_models()

    tech_model = models["tech_model"]
    tech_features = models["tech_features"]
    tech_df = models["tech_prediction_df"]

    macro_model = models["macro_model"]
    macro_features = models["macro_features"]
    macro_df = models["macro_prediction_df"]

    test_df = tech_df[tech_df["Date"] >= "2025-01-01"].reset_index(drop=True)
    test_df = test_df.tail(n_days + 1).reset_index(drop=True)

    macro_test = macro_df[macro_df["Date"] >= "2025-01-01"].set_index("Date")

    price_history = []
    sentiment_history = []
    agreement_history = []

    for i in range(len(test_df) - 1):
        row = test_df.iloc[[i]]
        next_row = test_df.iloc[i + 1]
        date = test_df.iloc[i]["Date"]
        next_date = next_row["Date"]

        tech_move = float(tech_model.predict(row[tech_features])[0])
        predicted_close = float(row["Close"].iloc[0]) * (1 + tech_move / 100)

        price_history.append({
            "date": next_date.strftime("%Y-%m-%d"),
            "close": round(float(next_row["Close"]), 2),
            "predicted": round(predicted_close, 2),
            "high": round(float(next_row["High"]), 2),
            "low": round(float(next_row["Low"]), 2),
            "volume": int(next_row["Volume"]),
        })

        sentiment_history.append({
            "date": date.strftime("%Y-%m-%d"),
            "sentiment": round(float(row["Daily_Sentiment"].iloc[0]), 3)
            if "Daily_Sentiment" in row.columns else 0.0,
        })

        if date in macro_test.index:
            macro_row = macro_test.loc[[date]]
            macro_move = float(macro_model.predict(macro_row[macro_features])[0]) / 100
            agreement_history.append({
                "date": date.strftime("%Y-%m-%d"),
                "technicalMove": round(tech_move, 3),
                "macroMove": round(macro_move, 3),
            })

    return {
        "priceHistory": price_history,
        "sentimentHistory": sentiment_history,
        "agreementHistory": agreement_history,
    }


if __name__ == "__main__":
    import json
    print(json.dumps(run_history(n_days=10), indent=2))