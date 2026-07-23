import tensorflow as tf
import numpy as np
import cv2
import os
from collections import Counter

# -----------------------------
# Load model
# -----------------------------
model = tf.keras.models.load_model("stenosis_model.h5")

grades = ["Grade 0", "Grade 1", "Grade 2", "Grade 3"]
meanings = ["Normal", "Mild Stenosis", "Moderate Stenosis", "Severe Stenosis"]

# -----------------------------
# Folder path
# -----------------------------
folder_path = "../dataset/test/grade1"

all_probs = []
all_labels = []

# -----------------------------
# Process images
# -----------------------------
for file in os.listdir(folder_path):
    path = os.path.join(folder_path, file)

    img = cv2.imread(path)
    if img is None:
        continue

    img = cv2.resize(img, (128, 128))
    img = img / 255.0
    img = np.expand_dims(img, axis=0)

    pred = model.predict(img, verbose=0)[0]

    all_probs.append(pred)
    all_labels.append(np.argmax(pred))

# -----------------------------
# Check images
# -----------------------------
if len(all_probs) == 0:
    print("❌ No valid images found")
    exit()

# -----------------------------
# Combine predictions
# -----------------------------
avg_prediction = np.mean(all_probs, axis=0)

vote = Counter(all_labels)
majority_class = vote.most_common(1)[0][0]

if majority_class == np.argmax(avg_prediction):
    final_index = majority_class
else:
    final_index = int(np.argmax(avg_prediction))

confidence = float(avg_prediction[final_index])

# -----------------------------
# 🚨 STRICT INVALID CHECK
# -----------------------------
max_conf = float(np.max(avg_prediction))
sorted_probs = sorted(avg_prediction)
second_conf = float(sorted_probs[-2])

diff = max_conf - second_conf

# ❌ Reject random images completely
if max_conf < 0.35 or diff < 0.05:
    print("\n❌ Please upload valid MRI images only")
    exit()

# -----------------------------
# VALID RESULT
# -----------------------------
grade = grades[final_index]
meaning = meanings[final_index]

# Warning logic
if confidence < 0.4:
    warning = "Low confidence → Further clinical evaluation required"
elif confidence < 0.6:
    warning = "Moderate confidence"
else:
    warning = "High confidence"

# -----------------------------
# FINAL OUTPUT
# -----------------------------
print("\n🧠 Diagnosis Result")
print("----------------------")
print(f"{grade} ({meaning})")
print(f"Confidence: {round(confidence, 3)}")
print(f"Warning: {warning}")
print(f"Slices used: {len(all_probs)}")