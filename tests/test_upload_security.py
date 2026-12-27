from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
import numpy as np
import cv2
import os
import tempfile
import uuid
from collections import Counter

# -----------------------------
# Create app
# -----------------------------
app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 32 * 1024 * 1024
CORS(app, origins=["http://localhost:5173", "http://127.0.0.1:5173"])

# Allowed extensions and the leading bytes each file type must have
FILE_SIGNATURES = {
    ".png": (b"\x89PNG\r\n\x1a\n",),
    ".jpg": (b"\xff\xd8\xff",),
    ".jpeg": (b"\xff\xd8\xff",),
    ".bmp": (b"BM",),
    ".webp": (b"RIFF",),
}


def upload_extension(file):
    """Return the extension if the name and content are allowed, else None."""
    # The client's file name is used for this check only, never as a path
    extension = os.path.splitext(file.filename or "")[1].lower()
    header = file.stream.read(12)
    file.stream.seek(0)
    if not header.startswith(FILE_SIGNATURES.get(extension, ())):
        return None
    if extension == ".webp" and header[8:12] != b"WEBP":
        return None
    return extension


def safe_destination(folder, extension):
    """A generated path that is guaranteed to be directly inside folder."""
    root = os.path.realpath(folder)
    path = os.path.realpath(os.path.join(root, uuid.uuid4().hex + extension))
    if os.path.dirname(path) != root:
        raise ValueError("Upload path is outside the upload folder")
    return path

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

    accepted = [(f, upload_extension(f)) for f in files]
    accepted = [(f, extension) for f, extension in accepted if extension]

    if not accepted:
        return jsonify({
            "status": "error",
            "message": "Unsupported file type"
        }), 415

    # The folder and everything in it is deleted when the block ends
    with tempfile.TemporaryDirectory(prefix="stenosis_") as folder:
        for file, extension in accepted:
            filepath = safe_destination(folder, extension)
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
    app.run(debug=False)
