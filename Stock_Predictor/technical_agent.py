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


df_all = pd.read_csv("reliance_final_dataset_news_decay2.csv")

df_all["Date"] = pd.to_datetime(df_all["Date"])
df_all = df_all.sort_values("Date").reset_index(drop=True)

df_all["Target"] = df_all["Close"].shift(-1) / df_all["Close"] - 1
df_all["Direction_Target"] = (df_all["Target"] > 0).astype(int)

prediction_df = df_all.copy()

df = df_all.dropna(subset=["Target"]).reset_index(drop=True)

drop_cols = [
    "Date",
    "Target",
    "Direction_Target"
]

features = [col for col in df.columns if col not in drop_cols]


train_df = df[
    (df["Date"] >= "2017-01-01") &
    (df["Date"] <= "2024-12-31")
]

test_df = df[
    df["Date"] >= "2025-01-01"
]


X_train = train_df[features]
y_train = train_df["Direction_Target"]

X_test = test_df[features]
y_test = test_df["Direction_Target"]


print("=" * 50)
print("DATASET INFO")
print("=" * 50)

print("Total Samples    :", len(df))
print("Training Samples :", len(train_df))
print("Testing Samples  :", len(test_df))

print("\nTrain Range :", train_df["Date"].min(), "to", train_df["Date"].max())
print("Test Range  :", test_df["Date"].min(), "to", test_df["Date"].max())


direction_model = XGBClassifier(
    n_estimators=322,
    max_depth=3,
    learning_rate=0.03,
    subsample=0.8,
    colsample_bytree=0.8,
    eval_metric="logloss",
    random_state=42
)

print("\nTraining Direction Model...")
direction_model.fit(X_train, y_train)
print("Direction Training Complete")


direction_pred = direction_model.predict(X_test)
direction_prob = direction_model.predict_proba(X_test)[:, 1] * 100


y_train_percent = train_df["Target"] * 100
y_test_percent = test_df["Target"] * 100


percent_model = XGBRegressor(
    n_estimators=322,
    max_depth=3,
    learning_rate=0.03,
    subsample=0.8,
    colsample_bytree=0.8,
    random_state=42
)

print("\nTraining Percentage Move Model...")
percent_model.fit(X_train, y_train_percent)
print("Percentage Move Training Complete")


percent_pred = percent_model.predict(X_test)


print("\n" + "=" * 50)
print("DIRECTION MODEL PERFORMANCE")
print("=" * 50)

print("Accuracy  :", round(accuracy_score(y_test, direction_pred) * 100, 2), "%")
print("Precision :", round(precision_score(y_test, direction_pred), 4))
print("Recall    :", round(recall_score(y_test, direction_pred), 4))
print("F1 Score  :", round(f1_score(y_test, direction_pred), 4))

print("\nCONFUSION MATRIX")
print(confusion_matrix(y_test, direction_pred))


print("\n" + "=" * 50)
print("PERCENTAGE MOVE MODEL PERFORMANCE")
print("=" * 50)

print("MAE  :", round(mean_absolute_error(y_test_percent, percent_pred), 4), "%")
print("RMSE :", round(np.sqrt(mean_squared_error(y_test_percent, percent_pred)), 4), "%")
print("R2   :", round(r2_score(y_test_percent, percent_pred), 4))


result = test_df[["Date", "Open", "High", "Low", "Close"]].copy()

result["Actual_Direction"] = y_test.values
result["Predicted_Direction"] = direction_pred

result["Up_Probability_%"] = direction_prob
result["Down_Probability_%"] = 100 - direction_prob

result["Actual_Move_%"] = y_test_percent.values
result["Predicted_Move_%"] = percent_pred

result["Signal"] = np.where(
    result["Predicted_Direction"] == 1,
    "UP",
    "DOWN"
)

result["Confidence_%"] = np.where(
    result["Predicted_Direction"] == 1,
    result["Up_Probability_%"],
    result["Down_Probability_%"]
)

result["Predicted_Next_Close"] = (
    result["Close"] *
    (1 + result["Predicted_Move_%"] / 100)
)


latest = result.iloc[-1]

importance_df = pd.DataFrame({
    "Feature": features,
    "Importance": direction_model.feature_importances_
})

importance_df = importance_df.sort_values(
    by="Importance",
    ascending=False
).reset_index(drop=True)


print("\n" + "=" * 50)
print("LATEST TEST PREDICTION")
print("=" * 50)

print("Date                  :", latest["Date"])
print("Open                  :", round(latest["Open"], 2))
print("High                  :", round(latest["High"], 2))
print("Low                   :", round(latest["Low"], 2))
print("Close                 :", round(latest["Close"], 2))
print("Predicted Direction   :", latest["Signal"])
print("Confidence            :", round(latest["Confidence_%"], 2), "%")
print("Predicted Move        :", round(latest["Predicted_Move_%"], 2), "%")
print("Predicted Next Close  :", round(latest["Predicted_Next_Close"], 2))


print("\n" + "=" * 50)
print("TOP 20 FEATURES")
print("=" * 50)

print(importance_df.head(20))


# ==================================================
# NEXT DAY PREDICTION FOR LAST DATE IN CSV
# ==================================================

last_row = prediction_df.iloc[-1]

last_date = last_row["Date"]
last_open = last_row["Open"]
last_high = last_row["High"]
last_low = last_row["Low"]
last_close = last_row["Close"]

X_next = prediction_df[features].iloc[[-1]]

next_direction_pred = direction_model.predict(X_next)[0]
next_direction_prob = direction_model.predict_proba(X_next)[0]

up_probability = next_direction_prob[1] * 100
down_probability = next_direction_prob[0] * 100

predicted_return = percent_model.predict(X_next)[0]

expected_price = last_close * (1 + predicted_return / 100)

direction = "UP" if predicted_return > 0 else "DOWN"

confidence = up_probability if direction == "UP" else down_probability


print("\n" + "=" * 50)
print("NEXT DAY PREDICTION FOR LAST DATE IN CSV")
print("=" * 50)

print("Last Date in CSV       :", last_date)
print("Yesterday Open         :", round(last_open, 2))
print("Yesterday High         :", round(last_high, 2))
print("Yesterday Low          :", round(last_low, 2))
print("Yesterday Close        :", round(last_close, 2))

print("\nPredicted Direction    :", direction)
print("Confidence             :", round(confidence, 2), "%")
# print("Up Probability         :", round(up_probability, 2), "%")
# print("Down Probability       :", round(down_probability, 2), "%")
print("Predicted Move         :", round(predicted_return, 2), "%")
print("Expected Next Price    :", round(expected_price, 2))