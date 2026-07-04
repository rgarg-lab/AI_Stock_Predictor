import pandas as pd
import numpy as np

from xgboost import XGBClassifier, XGBRegressor

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    mean_absolute_error,
    mean_squared_error,
    r2_score
)

import joblib


DATA_FILE = "reliance_macro_agents_6.csv"

df = pd.read_csv(DATA_FILE)

df["Date"] = pd.to_datetime(df["Date"])
df = df.sort_values("Date").reset_index(drop=True)

print("=" * 50)
print("DATASET LOADED")
print("=" * 50)
print("Shape:", df.shape)
print("Date Range:", df["Date"].min(), "to", df["Date"].max())


macro_features = [
    col for col in df.columns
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

df[macro_features] = df[macro_features].ffill()

prediction_df = df.copy()

df = df.dropna(subset=["Target"]).reset_index(drop=True)

df["Direction_Target"] = (df["Target"] > 0).astype(int)
train_df = df[
    (df["Date"] >= "2017-01-01") &
    (df["Date"] <= "2024-12-31")
]

test_df = df[
    df["Date"] >= "2025-01-01"
]


X_train = train_df[macro_features]
y_train = train_df["Direction_Target"]

X_test = test_df[macro_features]
y_test = test_df["Direction_Target"]


print("\n" + "=" * 50)
print("TRAIN TEST INFO")
print("=" * 50)
print("Training Samples:", len(train_df))
print("Testing Samples :", len(test_df))
print("Train Range:", train_df["Date"].min(), "to", train_df["Date"].max())
print("Test Range :", test_df["Date"].min(), "to", test_df["Date"].max())


direction_model = XGBClassifier(
    n_estimators=526,
    max_depth=7,
    learning_rate=0.03,
    subsample=0.8,
    colsample_bytree=0.8,
    objective="binary:logistic",
    eval_metric="logloss",
    random_state=42
)

print("\nTraining Macro Direction Model...")
direction_model.fit(X_train, y_train)
print("Macro Direction Training Complete")


direction_pred = direction_model.predict(X_test)
direction_prob = direction_model.predict_proba(X_test)


print("\n" + "=" * 50)
print("MACRO DIRECTION MODEL PERFORMANCE")
print("=" * 50)

print("Accuracy  :", round(accuracy_score(y_test, direction_pred) * 100, 2), "%")
print("Precision :", round(precision_score(y_test, direction_pred, zero_division=0), 4))
print("Recall    :", round(recall_score(y_test, direction_pred, zero_division=0), 4))
print("F1 Score  :", round(f1_score(y_test, direction_pred, zero_division=0), 4))

print("\nCONFUSION MATRIX")
print(confusion_matrix(y_test, direction_pred))


y_train_percent = train_df["Target"] * 100
y_test_percent = test_df["Target"] * 100


percent_model = XGBRegressor(
    n_estimators=526,
    max_depth=7,
    learning_rate=0.03,
    subsample=0.8,
    colsample_bytree=0.8,
    random_state=42
)

print("\nTraining Macro Percentage Move Model...")
percent_model.fit(X_train, y_train_percent)
print("Macro Percentage Move Training Complete")


percent_pred = percent_model.predict(X_test)

# Fix scale issue
percent_pred = percent_pred / 100


print("\n" + "=" * 50)
print("MACRO PERCENTAGE MOVE MODEL PERFORMANCE")
print("=" * 50)

print("MAE  :", round(mean_absolute_error(y_test_percent / 100, percent_pred), 4), "%")
print("RMSE :", round(np.sqrt(mean_squared_error(y_test_percent / 100, percent_pred)), 4), "%")
print("R2   :", round(r2_score(y_test_percent / 100, percent_pred), 4))


print("\n" + "=" * 50)
print("ACTUAL MOVE RANGE")
print("=" * 50)

print("Minimum Actual Move :", round((y_test_percent / 100).min(), 4), "%")
print("Maximum Actual Move :", round((y_test_percent / 100).max(), 4), "%")
print("Mean Actual Move    :", round((y_test_percent / 100).mean(), 4), "%")


print("\n" + "=" * 50)
print("PREDICTED MOVE RANGE AFTER DIVIDING BY 100")
print("=" * 50)

print("Minimum Predicted Move :", round(percent_pred.min(), 4), "%")
print("Maximum Predicted Move :", round(percent_pred.max(), 4), "%")
print("Mean Predicted Move    :", round(percent_pred.mean(), 4), "%")


importance = pd.DataFrame({
    "Feature": macro_features,
    "Importance": direction_model.feature_importances_
}).sort_values("Importance", ascending=False)


print("\n" + "=" * 50)
print("TOP 20 MACRO FEATURES")
print("=" * 50)
print(importance.head(20))


result = test_df[["Date", "Open", "High", "Low", "Close"]].copy()

result["Actual_Direction"] = y_test.values
result["Predicted_Direction"] = direction_pred

result["Up_Probability_%"] = direction_prob[:, 1] * 100
result["Down_Probability_%"] = direction_prob[:, 0] * 100

result["Signal"] = np.where(
    result["Predicted_Direction"] == 1,
    "UP",
    "DOWN"
)

result["Confidence_%"] = np.where(
    result["Signal"] == "UP",
    result["Up_Probability_%"],
    result["Down_Probability_%"]
)

result["Actual_Move_%"] = y_test_percent / 100
result["Predicted_Move_%"] = percent_pred

result["Predicted_Next_Close"] = (
    result["Close"] *
    (1 + result["Predicted_Move_%"] / 100)
)

result["Correct"] = (
    result["Actual_Direction"] ==
    result["Predicted_Direction"]
)


latest = result.iloc[-1]

print("\n" + "=" * 80)
print("LATEST MACRO FORECAST")
print("=" * 80)

print("Date                :", latest["Date"])
print("Open                :", round(latest["Open"], 2))
print("High                :", round(latest["High"], 2))
print("Low                 :", round(latest["Low"], 2))
print("Close               :", round(latest["Close"], 2))

print("\nPredicted Direction :", latest["Signal"])
print("Confidence          :", round(latest["Confidence_%"], 2), "%")
print("Up Probability      :", round(latest["Up_Probability_%"], 2), "%")
print("Down Probability    :", round(latest["Down_Probability_%"], 2), "%")
print("Predicted Move      :", round(latest["Predicted_Move_%"], 2), "%")
print("Expected Next Price :", round(latest["Predicted_Next_Close"], 2))


print("\n" + "=" * 80)
print("PROBABILITY RANGE")
print("=" * 80)

print("Minimum Up Probability   :", round(result["Up_Probability_%"].min(), 2), "%")
print("Maximum Up Probability   :", round(result["Up_Probability_%"].max(), 2), "%")

print("Minimum Down Probability :", round(result["Down_Probability_%"].min(), 2), "%")
print("Maximum Down Probability :", round(result["Down_Probability_%"].max(), 2), "%")


max_up = result.loc[result["Up_Probability_%"].idxmax()]
max_down = result.loc[result["Down_Probability_%"].idxmax()]

print("\n" + "=" * 80)
print("MAXIMUM UP SIGNAL")
print("=" * 80)
print("Date           :", max_up["Date"])
print("Close          :", round(max_up["Close"], 2))
print("Up Probability :", round(max_up["Up_Probability_%"], 2), "%")

print("\n" + "=" * 80)
print("MAXIMUM DOWN SIGNAL")
print("=" * 80)
print("Date             :", max_down["Date"])
print("Close            :", round(max_down["Close"], 2))
print("Down Probability :", round(max_down["Down_Probability_%"], 2), "%")


high_conf = result[
    (result["Up_Probability_%"] >= 75) |
    (result["Down_Probability_%"] >= 75)
]

high_conf_accuracy = high_conf["Correct"].mean() * 100

print("\n" + "=" * 80)
print("HIGH CONFIDENCE CHECK")
print("=" * 80)

print("High Confidence Trades :", len(high_conf))
print("High Confidence Accuracy:", round(high_conf_accuracy, 2), "%")


last_row = prediction_df.iloc[-1]

last_date = last_row["Date"]
last_open = last_row["Open"]
last_high = last_row["High"]
last_low = last_row["Low"]
last_close = last_row["Close"]

X_next = prediction_df[macro_features].iloc[[-1]]
next_direction_pred = direction_model.predict(X_next)[0]
next_direction_prob = direction_model.predict_proba(X_next)[0]

up_probability = next_direction_prob[1] * 100
down_probability = next_direction_prob[0] * 100

predicted_return = percent_model.predict(X_next)[0]

# Fix scale issue
predicted_return = predicted_return / 100

expected_price = last_close * (1 + predicted_return / 100)

classifier_direction = "UP" if next_direction_pred == 1 else "DOWN"
regressor_direction = "UP" if predicted_return > 0 else "DOWN"

classifier_confidence = (
    up_probability
    if classifier_direction == "UP"
    else down_probability
)


print("\n" + "=" * 80)
print("NEXT DAY MACRO PREDICTION FOR LAST DATE IN CSV")
print("=" * 80)

print("Last Date in CSV        :", last_date)
print("Yesterday Open          :", round(last_open, 2))
print("Yesterday High          :", round(last_high, 2))
print("Yesterday Low           :", round(last_low, 2))
print("Yesterday Close         :", round(last_close, 2))

print("\nClassifier Direction    :", classifier_direction)
print("Classifier Confidence   :", round(classifier_confidence, 2), "%")
print("Up Probability          :", round(up_probability, 2), "%")
print("Down Probability        :", round(down_probability, 2), "%")

print("\nRegressor Direction     :", regressor_direction)
print("Predicted Move          :", round(predicted_return, 2), "%")
print("Expected Next Price     :", round(expected_price, 2))

if classifier_direction == regressor_direction:
    final_signal = classifier_direction
else:
    final_signal = "MIXED / HOLD"

print("\nFinal Macro Signal      :", final_signal)


joblib.dump(direction_model, "macro_direction_model.pkl")
joblib.dump(percent_model, "macro_percent_model.pkl")

print("\nMacro models saved successfully.")