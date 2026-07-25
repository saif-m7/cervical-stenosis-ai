# 🧠 Cervical Stenosis AI — MRI Diagnosis Tool

> An AI-powered web application that classifies the severity of cervical spinal stenosis from MRI images using a custom-trained Convolutional Neural Network.

![Python](https://img.shields.io/badge/Python-3.10%2B-blue?style=flat-square&logo=python)
![Flask](https://img.shields.io/badge/Flask-2.x-black?style=flat-square&logo=flask)
![TensorFlow](https://img.shields.io/badge/TensorFlow-2.x-orange?style=flat-square&logo=tensorflow)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-38B2AC?style=flat-square&logo=tailwindcss)
![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Stenosis Grading System](#-stenosis-grading-system)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#1-backend-setup)
  - [Frontend Setup](#2-frontend-setup)
- [Usage](#-usage)
- [Dataset & Training](#-dataset--training)
- [DICOM Conversion](#-dicom-conversion)
- [API Reference](#-api-reference)
- [Model Architecture](#-model-architecture)
- [Disclaimer](#-disclaimer)
- [License](#-license)

---

## 🔍 Overview

Cervical stenosis is the narrowing of the spinal canal in the neck region, which can compress the spinal cord and nerves, leading to pain, weakness, and neurological complications. Early and accurate grading of stenosis severity from MRI scans is critical for clinical decision-making.

This project provides an end-to-end solution:
- A **CNN model** trained on cervical spine MRI images to classify stenosis into 4 grades
- A **Flask REST API** that accepts MRI image uploads and returns an AI diagnosis
- A **modern React frontend** that lets clinicians or researchers upload images and instantly view the graded result

---

## ✨ Features

- 📤 **Multi-Image Upload** — Upload multiple MRI slices simultaneously for higher accuracy via ensemble averaging
- 🤖 **AI-Powered Grading** — Custom CNN grades stenosis from Grade 0 (Normal) to Grade 3 (Severe)
- 📊 **Confidence Scoring** — Each prediction comes with a confidence score and a clinical warning level
- 🚫 **Invalid Image Detection** — Automatically rejects non-MRI images with a strict confidence threshold check
- 🔄 **Majority Voting + Averaging** — Combines predictions across multiple slices using both majority vote and probability averaging for robustness
- 🎨 **Modern UI** — Drag-and-drop upload zone, animated result cards, and a responsive design built with React + Tailwind CSS
- 🏥 **DICOM Support** — Includes a converter to transform raw `.dcm` DICOM files into PNG images for training

---

## 🛠 Tech Stack

| Layer     | Technology                                      |
|-----------|-------------------------------------------------|
| **AI/ML** | TensorFlow / Keras, NumPy, OpenCV, scikit-learn |
| **Backend**| Flask, Flask-CORS                              |
| **Frontend**| React 19, Vite 8, Tailwind CSS 4, Lucide React|
| **Data**  | pydicom, OpenCV (DICOM → PNG conversion)        |

---

## 📁 Project Structure

```
cervical-stenosis-ai/
│
├── backend/
│   ├── app.py                  # Flask API server (prediction endpoint)
│   ├── stenosis_model.h5       # Trained CNN model weights
│   └── temp/                   # Temp folder for uploaded images
│
├── model/
│   ├── train_model.py          # Model training script (CNN + evaluation)
│   ├── predict.py              # Standalone CLI prediction script
│   └── stenosis_model.h5       # Trained model (copy/symlink)
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx             # Root component (state & orchestration)
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── HeroSection.jsx
│   │   │   ├── UploadZone.jsx
│   │   │   ├── LoadingState.jsx
│   │   │   ├── ResultCard.jsx
│   │   │   ├── ErrorBanner.jsx
│   │   │   ├── HowItWorks.jsx
│   │   │   └── Footer.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── convert_dcm.py              # DICOM (.dcm) to PNG batch converter
├── test_image.png              # Sample test image
├── package.json
└── README.md
```

---

## 🏥 Stenosis Grading System

The model classifies each MRI scan into one of four grades:

| Grade   | Label               | Description                                              |
|---------|---------------------|----------------------------------------------------------|
| Grade 0 | **Normal**          | No narrowing of the spinal canal                         |
| Grade 1 | **Mild Stenosis**   | Slight narrowing, typically asymptomatic                 |
| Grade 2 | **Moderate Stenosis** | Noticeable narrowing; may cause symptoms               |
| Grade 3 | **Severe Stenosis** | Significant compression; often requires intervention     |

---

## 🚀 Getting Started

### Prerequisites

- Python 3.10 or higher
- Node.js 18 or higher & npm
- A GPU is recommended for training (not required for inference)

---

### 1. Backend Setup

```bash
# Navigate to the backend directory
cd backend

# Create and activate a virtual environment
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

# Install required Python packages
pip install flask flask-cors tensorflow opencv-python numpy

# Start the Flask server
python app.py
```

The backend will start at **`http://127.0.0.1:5000`**.

> **Note:** Make sure `stenosis_model.h5` is present in the `backend/` directory before starting the server.

---

### 2. Frontend Setup

```bash
# Navigate to the frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will be available at **`http://localhost:5173`**.

> The frontend proxies prediction requests to `http://127.0.0.1:5000/predict`. Both servers must be running simultaneously.

---

## 💡 Usage

1. **Start the backend** Flask server (`python app.py` inside `backend/`)
2. **Start the frontend** Vite dev server (`npm run dev` inside `frontend/`)
3. Open **`http://localhost:5173`** in your browser
4. **Upload** one or more cervical spine MRI images (PNG, JPG, JPEG, WEBP)
5. Click **"Analyse Images"**
6. View the **AI diagnosis result**, including:
   - Stenosis grade and description
   - Confidence score
   - Clinical confidence warning
   - Number of MRI slices processed

> 💡 **Tip:** Upload multiple MRI slices from the same patient for a more accurate, ensemble-based prediction.

---

## 📊 Dataset & Training

The model was trained using a structured dataset of labeled cervical spine MRI images organized by stenosis grade.

**Dataset structure expected by `train_model.py`:**

```
dataset/
├── train/
│   ├── grade0/
│   ├── grade1/
│   ├── grade2/
│   └── grade3/
├── val/
│   └── ...
└── test/
    └── ...
```

**To retrain the model:**

```bash
cd model
python train_model.py
```

**Training configuration:**
- Input size: `128 × 128 × 3`
- Batch size: `4`
- Optimizer: `Adam (lr=0.001)`
- Loss: `Categorical Cross-Entropy`
- Augmentation: rotation (10°), zoom (10%), horizontal flip
- Early stopping: patience of 5 epochs on validation loss
- Max epochs: `30`

After training completes, the model is saved as `stenosis_model.h5` with a full classification report and confusion matrix printed to the console.

---

## 🔄 DICOM Conversion

If your source dataset is in DICOM format (`.dcm`), use the provided converter to batch-convert to PNG before training:

```bash
# Install pydicom if not already installed
pip install pydicom

# Run the converter
python convert_dcm.py
```

**Expected source structure:**

```
Dataset/
├── train/
│   ├── grade0/   ← .dcm files here
│   └── ...
└── ...
```

**Output:** Converted PNG images saved to `dataset/` (lowercase), matching the structure expected by the training script.

---

## 📡 API Reference

### `GET /`

Health check — confirms the server is running.

**Response:**
```
Backend Running ✅
```

---

### `POST /predict`

Accepts one or more MRI image files and returns the AI stenosis diagnosis.

**Request:**
- Content-Type: `multipart/form-data`
- Field: `files` (one or more image files)

**Success Response (`200 OK`):**
```json
{
  "status": "success",
  "grade": "Grade 2",
  "description": "Moderate Stenosis",
  "confidence": 0.782,
  "warning": "High confidence",
  "slices_used": 5
}
```

**Invalid Image Response:**
```json
{
  "status": "invalid",
  "message": "❌ Please upload valid MRI images only"
}
```

**Error Response:**
```json
{
  "status": "error",
  "message": "No files uploaded"
}
```

**Confidence Warning Levels:**

| Confidence Score | Warning Level                                          |
|------------------|--------------------------------------------------------|
| ≥ 0.60           | High confidence                                        |
| 0.40 – 0.59      | Moderate confidence                                    |
| < 0.40           | Low confidence → Further clinical evaluation required  |

---

## 🧬 Model Architecture

The CNN uses a sequential architecture with three convolutional blocks followed by a fully-connected classifier:

```
Input (128 × 128 × 3)
  │
  ├─ Conv2D(32, 3×3, ReLU) → MaxPool(2×2)
  ├─ Conv2D(64, 3×3, ReLU) → MaxPool(2×2)
  ├─ Conv2D(128, 3×3, ReLU) → MaxPool(2×2)
  │
  ├─ Flatten
  ├─ Dense(128, ReLU)
  ├─ Dropout(0.5)
  └─ Dense(4, Softmax)  →  [Grade 0, Grade 1, Grade 2, Grade 3]
```

**Multi-slice prediction strategy:**
1. Each uploaded slice is independently classified
2. Per-class probabilities are **averaged** across all slices
3. A **majority vote** is computed across individual slice predictions
4. If both agree → majority vote wins; otherwise → averaged probabilities determine the final grade
5. Images with `max confidence < 0.20` and `confidence gap < 0.15` are rejected as non-MRI

---

## ⚠️ Disclaimer

> This tool is intended for **research and educational purposes only**. It is **not** a certified medical device and must **not** be used as a substitute for professional medical diagnosis, clinical judgment, or treatment decisions. Always consult a qualified radiologist or healthcare professional for medical advice.

---

## 📄 License

This project is licensed under the **MIT License**. See the [LICENSE](LICENSE) file for details.

---

<div align="center">
  Built with ❤️ for advancing AI in medical imaging
</div>
