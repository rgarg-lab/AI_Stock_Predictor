from models import train_models


def run_fusion(historical_subset_accuracy: float = 60.0, models: dict = None) -> dict:
    """
    Same fusion logic as before (min/max of technical + macro move -> range),
    now just reusing shared trained models instead of retraining every call.
    Pass in an existing `models` dict (from train_models()) to skip training
    entirely - main.py does this so /api/dashboard and /api/history share
    one training run.
    """
    if models is None:
        models = train_models()

    tech_model = models["tech_model"]
    tech_features = models["tech_features"]
    tech_prediction_df = models["tech_prediction_df"]

    macro_model = models["macro_model"]
    macro_features = models["macro_features"]
    macro_prediction_df = models["macro_prediction_df"]

    latest_date = tech_prediction_df.iloc[-1]["Date"]
    latest_close = float(tech_prediction_df.iloc[-1]["Close"])

    technical_move = float(tech_model.predict(tech_prediction_df[tech_features].iloc[[-1]])[0])
    macro_move = float(macro_model.predict(macro_prediction_df[macro_features].iloc[[-1]])[0])
    macro_move = macro_move / 100  # exact same scale-fix as macro_agent.py

    lower_move = min(technical_move, macro_move)
    upper_move = max(technical_move, macro_move)

    predicted_low = latest_close * (1 + lower_move / 100)
    predicted_high = latest_close * (1 + upper_move / 100)

    avg_move = (technical_move + macro_move) / 2
    direction = "UP" if avg_move > 0 else "DOWN"

    return {
        "date": latest_date.strftime("%Y-%m-%d"),
        "latest_close": round(latest_close, 2),
        "technical_move_pct": round(technical_move, 4),
        "macro_move_pct": round(macro_move, 4),
        "expected_move_pct": round(avg_move, 4),
        "predicted_low": round(predicted_low, 2),
        "predicted_high": round(predicted_high, 2),
        "direction": direction,
        "historical_subset_accuracy_pct": historical_subset_accuracy,
    }


if __name__ == "__main__":
    result = run_fusion()
    print("\n" + "=" * 80)
    print("FINAL NEXT TRADING DAY PREDICTION")
    print("=" * 80)
    print("Prediction From Date   :", result["date"])
    print("Current Close          :", result["latest_close"])
    print("\nTechnical Prediction   :", result["technical_move_pct"], "%")
    print("Macro Prediction       :", result["macro_move_pct"], "%")
    print("\nExpected Price Range   : ₹", result["predicted_low"], "to ₹", result["predicted_high"])