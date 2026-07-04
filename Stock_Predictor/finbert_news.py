import pandas as pd
from transformers import pipeline

# ======================================
# LOAD FINBERT
# ======================================

print("Loading FinBERT...")

classifier = pipeline(
    "text-classification",
    model="ProsusAI/finbert",
    tokenizer="ProsusAI/finbert"
)

# ======================================
# LOAD FILES
# ======================================

existing = pd.read_csv("all_news_sentiment_finbert_sorted.csv")
new_news = pd.read_csv("impact_news.csv")

# ======================================
# RUN FINBERT
# ======================================

labels = []
scores = []

print("Calculating sentiment...")

for text in new_news["Impact_Statement"]:

    result = classifier(
        str(text),
        truncation=True,
        max_length=512
    )[0]

    labels.append(result["label"])
    scores.append(round(float(result["score"]), 6))

# ======================================
# CREATE NEW ROWS
# ======================================

new_rows = pd.DataFrame({
    "Date": new_news["Date"],
    "Headline": new_news["Impact_Statement"],
    "Sentiment_Label": labels,
    "Sentiment_Score": scores
})
# ======================================
# APPEND TO EXISTING FILE
# ======================================

updated = pd.concat([existing, new_rows], ignore_index=True)

# Convert Date to datetime
updated["Date"] = pd.to_datetime(updated["Date"])

# Sort by date
updated = updated.sort_values("Date")



# Convert back to YYYY-MM-DD
updated["Date"] = updated["Date"].dt.strftime("%Y-%m-%d")

# ======================================
# SAVE
# ======================================

updated.to_csv(
    "all_news_sentiment_finbert_sorted.csv",
    index=False
)

print("\nDone!")
print(f"Added {len(new_rows)} news articles.")
print(f"Total rows: {len(updated)}")