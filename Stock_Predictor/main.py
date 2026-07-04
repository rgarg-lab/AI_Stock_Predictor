from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import yfinance as yf

from models import train_models
from fusion import run_fusion
from history import run_history
from gemini_summary import generate_summary

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory cache: models train once per server run, everything else reuses
# them. Restart the server (Ctrl+C, rerun uvicorn) to get a fresh prediction.
_cache = {"models": None, "fusion": None, "summary": None, "history": None}


def _get_models_cached():
    if _cache["models"] is None:
        _cache["models"] = train_models()
    return _cache["models"]


def _get_fusion_cached():
    if _cache["fusion"] is None:
        _cache["fusion"] = run_fusion(historical_subset_accuracy=60.0, models=_get_models_cached())
    return _cache["fusion"]


@app.get("/")
def home():
    return {"message": "Backend is running"}


@app.get("/api/dashboard")
def dashboard():
    try:
        fusion_data = _get_fusion_cached()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Fusion prediction failed: {e}")

    try:
        stock = yf.Ticker("RELIANCE.NS")
        market_cap = stock.info.get("marketCap")
        market_cap_str = f"₹{market_cap / 1e12:.1f}T" if market_cap else "N/A"
    except Exception:
        market_cap_str = "N/A"

    move = fusion_data["expected_move_pct"]
    confidence = fusion_data.get("historical_subset_accuracy_pct", 60)

    lower_move = min(fusion_data["technical_move_pct"], fusion_data["macro_move_pct"])
    upper_move = max(fusion_data["technical_move_pct"], fusion_data["macro_move_pct"])

    if move > 0.3:
        recommendation = "BUY"
    elif move < -0.3:
        recommendation = "SELL"
    else:
        recommendation = "HOLD"

    return {
        "symbol": "RELIANCE.NS",
        "latestClose": fusion_data["latest_close"],
        "direction": fusion_data["direction"],
        "predictedMove": move,
        "predictedMoveLow": round(lower_move, 4),
        "predictedMoveHigh": round(upper_move, 4),
        "confidence": confidence,
        "predictedHigh": fusion_data["predicted_high"],
        "predictedLow": fusion_data["predicted_low"],
        "marketCap": market_cap_str,
        "recommendation": recommendation,
        "sessionDate": fusion_data["date"],
    }


@app.get("/api/summary")
def summary():
    try:
        fusion_data = _get_fusion_cached()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Fusion prediction failed: {e}")

    if _cache["summary"] is None:
        try:
            _cache["summary"] = generate_summary(fusion_data)
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Gemini summary failed: {e}")

    return _cache["summary"]


@app.get("/api/history")
def history(days: int = 60):
    try:
        if _cache["history"] is None:
            _cache["history"] = run_history(n_days=days, models=_get_models_cached())
        return _cache["history"]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"History backtest failed: {e}")