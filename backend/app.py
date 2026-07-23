from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
import numpy as np
import cv2
import os
from collections import Counter

# -----------------------------
# Create app
# -----------------------------
app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = "temp"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# -----------------------------
# Load model
# -----------------------------
model = tf.keras.models.load_model("stenosis_model.h5")

grades = ["Grade 0", "Grade 1", "Grade 2", "Grade 3"]
meanings = ["Normal", "Mild Stenosis", "Moderate Stenosis", "Severe Stenosis"]

# -----------------------------
# Home route
# -----------------------------
@app.route("/")
def home():
    return "Backend Running ✅"

# -----------------------------
# Prediction route
# -----------------------------
@app.route("/predict", methods=["POST"])
def predict():

    files = request.files.getlist("files")

    if not files:
        return jsonify({
            "status": "error",
            "message": "No files uploaded"
        })

    all_probs = []
    all_labels = []

    for file in files:
        filepath = os.path.join(UPLOAD_FOLDER, file.filename)
        file.save(filepath)

        img = cv2.imread(filepath)

        if img is None:
            continue

        img = cv2.resize(img, (128,128))
        img = img / 255.0
        img = np.expand_dims(img, axis=0)

        pred = model.predict(img, verbose=0)[0]

        all_probs.append(pred)
        all_labels.append(int(np.argmax(pred)))

    if len(all_probs) == 0:
        return jsonify({
            "status": "error",
            "message": "Invalid images"
        })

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
    # 🚨 STRICT INVALID CHECK (ONLY FOR RANDOM IMAGES)
    # -----------------------------
    max_conf = float(np.max(avg_prediction))
    sorted_probs = sorted(avg_prediction)
    second_conf = float(sorted_probs[-2])
    diff = max_conf - second_conf

    # 🔥 ONLY reject very low confidence cases
    if max_conf < 0.2 and diff < 0.15:
        return jsonify({
            "status": "invalid",
            "message": "❌ Please upload valid MRI images only"
        })

    # -----------------------------
    # VALID RESULT
    # -----------------------------
    grade = grades[final_index]
    meaning = meanings[final_index]

    # -----------------------------
    # ✅ CORRECT WARNING LOGIC
    # -----------------------------
    if confidence < 0.4:
        warning = "Low confidence → Further clinical evaluation required"
    elif confidence < 0.6:
        warning = "Moderate confidence"
    else:
        warning = "High confidence"

    return jsonify({
        "status": "success",
        "grade": str(grade),
        "description": str(meaning),
        "confidence": float(round(confidence, 3)),
        "warning": str(warning),
        "slices_used": int(len(all_probs))
    })

# -----------------------------
# Run server
# -----------------------------
if __name__ == "__main__":
    app.run(debug=True)