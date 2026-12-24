
<div align="center">

# 🧠 Cervical Stenosis AI

**Four-class classification of cervical spine MRI images with a custom CNN, Flask API and React interface**

![Python](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-REST_API-000000?logo=flask&logoColor=white)
![TensorFlow](https://img.shields.io/badge/TensorFlow-2.13-FF6F00?logo=tensorflow&logoColor=white)
![Keras](https://img.shields.io/badge/Keras-2.13-D00000?logo=keras&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE)

[GitHub repository](https://github.com/saif-m7/cervical-stenosis-ai)

</div>

> [!WARNING]
> **Research and education only. This is not a medical device.** The model has not been clinically validated. Do not use its output for diagnosis, treatment or any clinical decision. The application can assign a stenosis grade to images that are not MRI scans at all, including blank images and random noise.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Application Screenshots](#screenshots)
- [Features](#features)
- [Technology Stack](#stack)
- [System Architecture](#architecture)
- [Project Structure](#structure)
- [Stenosis Classification](#classes)
- [Getting Started](#getting-started)
- [Usage](#usage)
- [Dataset and Training](#training)
- [DICOM Conversion](#dicom)
- [API Reference](#api)
- [Model Architecture](#model)
- [Model Evaluation](#evaluation)
- [Limitations](#limitations)
- [Contributing](#contributing)
- [License](#license)
- [Medical Disclaimer](#disclaimer)

---

<a id="overview"></a>
## 🔍 Overview

**Cervical spinal stenosis** is a narrowing of the spinal canal in the neck. It can compress the spinal cord or nerve roots and cause pain, numbness, weakness or problems with coordination. MRI is widely used to assess it because it shows soft tissue, including the cord, intervertebral discs, ligaments and cerebrospinal fluid. This makes automated analysis of cervical MRI a useful research topic.

This repository contains an experimental application with three parts:

| Part | Role |
|------|------|
| **React frontend** | Selects images, sends them to the API and shows the result |
| **Flask backend** | Decodes and resizes each image, runs the model and combines the per-image predictions |
| **Keras CNN** | Outputs a probability for each of four classes |

It is a research prototype, **not a clinically validated diagnostic system**. The repository does not document the training data or any performance results for the included model files.

---

<a id="screenshots"></a>
## 🖼 Application Screenshots

Screenshots have not been added yet. Suggested captures, to be stored in a planned `docs/screenshots/` directory:

| Planned file | Content |
|--------------|---------|
| `docs/screenshots/home.png` | Landing section |
| `docs/screenshots/upload.png` | Upload area with selected files |
| `docs/screenshots/result.png` | Result card |

Use only genuine captures of this application, with images you have the right to publish and that contain no patient-identifying information.

---

<a id="features"></a>
## ✨ Features

- 📤 **Multiple image upload** by file picker or drag and drop, with thumbnails and per-file removal
- 🧮 **Four-class classification**: Normal, Mild, Moderate and Severe
- 📊 **Class probability** for the predicted class, with a text warning level
- 🔗 **Multi-image aggregation** by averaging class probabilities
- 🚫 **Unreadable file handling**: files that OpenCV cannot decode are skipped, and a request with none left returns an error. This is **not** MRI detection
- ⚛️ **React interface** with loading, error and result states
- 🔄 **DICOM to PNG script** for preparing training data
- 🖥 **Standalone prediction script** for a folder of images

Aggregation has not been shown to improve accuracy.

---

<a id="stack"></a>
## 🛠 Technology Stack

| Area | Tools |
|------|-------|
| Frontend | React 19, Vite 8, Tailwind CSS 4, Lucide React |
| Backend | Python, Flask, Flask-CORS |
| Machine learning | TensorFlow / Keras, NumPy |
| Image processing | OpenCV; Pillow and SciPy (training data loading and augmentation) |
| DICOM processing | pydicom, OpenCV |
| Evaluation | scikit-learn |

---

<a id="architecture"></a>
## 🏗 System Architecture

```mermaid
flowchart TD
    U([User]) --> F["React frontend"]
    F --> S["Select or drop images"]
    S -->|"POST /predict (multipart, field: files)"| A["Flask REST API"]
    A --> T["Save each file to temp/"]
    T --> D{"OpenCV can decode it?"}
    D -->|No| K["Skip file"]
    D -->|Yes| P["Resize to 128×128, scale to 0–1"]
    P --> M["TensorFlow CNN"]
    M --> Q["Four class probabilities per image"]
    Q --> G["Mean probability across images"]
    G --> C["Predicted class = highest mean"]
    C --> J["JSON response"]
    K -.->|"no file decoded"| J
    J --> R["Result card or error banner"]
```

The frontend calls `http://127.0.0.1:5000/predict` directly. The address is hard-coded in `frontend/src/App.jsx`; there is no Vite proxy.

---

<a id="structure"></a>
## 📁 Project Structure

```text
cervical-stenosis-ai/
├── backend/
│   ├── app.py                 # Flask API
│   └── stenosis_model.h5      # Model used by the API
├── model/
│   ├── train_model.py         # Training and evaluation
│   ├── predict.py             # Folder-based prediction script
│   └── stenosis_model.h5      # Model used by predict.py
├── frontend/
│   ├── public/                # favicon.svg, icons.svg
│   ├── src/
│   │   ├── assets/            # hero.jpg, cervical.avif, SVG logos
│   │   ├── components/
│   │   │   ├── ErrorBanner.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── HeroSection.jsx
│   │   │   ├── HowItWorks.jsx
│   │   │   ├── LoadingState.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ResultCard.jsx
│   │   │   └── UploadZone.jsx
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .gitignore
│   ├── README.md              # Default Vite template notes
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
├── .gitignore
├── convert_dcm.py             # DICOM to PNG converter
├── test_image.png             # Sample input (source not documented)
├── package.json               # Root Tailwind dependencies; not needed to run the app
├── package-lock.json
├── LICENSE
└── README.md
```

`backend/temp/` is created when the server runs. `dataset/` is supplied by you and is ignored by Git.

---

<a id="classes"></a>
## 🏷 Stenosis Classification

| API `grade` | API `description` | Training folder |
|-------------|-------------------|-----------------|
| `Grade 0` | `Normal` | `grade0/` |
| `Grade 1` | `Mild Stenosis` | `grade1/` |
| `Grade 2` | `Moderate Stenosis` | `grade2/` |
| `Grade 3` | `Severe Stenosis` | `grade3/` |

These are the **model's classification labels**, not independently established clinical assessments. The repository does not state which radiological grading system, if any, the training labels follow.

---

<a id="getting-started"></a>
## 🚀 Getting Started

The commands below were checked on Linux with Python 3.11 and Node.js 22. The Windows and macOS variants use standard equivalents but have not been run.

### 1. Prerequisites

- [Git](https://git-scm.com/)
- [Python 3.11](https://www.python.org/downloads/) (TensorFlow 2.13 does not support 3.12 or later)
- [Node.js](https://nodejs.org/) `^20.19.0` or `>=22.12.0`, with npm

A GPU is not required to run the application.

### 2. Clone the repository

```bash
git clone https://github.com/saif-m7/cervical-stenosis-ai.git
cd cervical-stenosis-ai
```

### 3. Create a virtual environment

**Windows PowerShell**

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
```

If PowerShell blocks activation, run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned` and activate again.

**macOS / Linux**

```bash
python3.11 -m venv .venv
source .venv/bin/activate
```

### 4. Install backend dependencies

There is no requirements file, so install the packages directly:

```bash
python -m pip install "tensorflow==2.13.1" "opencv-python==4.11.0.86" flask flask-cors
```

TensorFlow 2.13.1 matches the Keras version (2.13.1) that saved the model files.

### 5. Check the model files

Both models are committed to the repository (about 40 MB each):

| File | Used by |
|------|---------|
| `backend/stenosis_model.h5` | Flask API |
| `model/stenosis_model.h5` | `model/predict.py` |

> [!IMPORTANT]
> The two files share an architecture but have **different weights**, and can give different classes for the same image. On `test_image.png`, the backend model returns Grade 0 and the other returns Grade 2. Which training run produced each is not documented.

### 6. Start the backend

Run this from inside `backend/`, because the model is loaded by relative path:

```bash
cd backend
python app.py
```

The API listens on `http://127.0.0.1:5000`.

### 7. Install the frontend

In a second terminal, from the repository root:

```bash
cd frontend
npm ci
```

### 8. Start the frontend

```bash
npm run dev
```

### 9. Open the application

Open the address Vite prints, normally `http://localhost:5173`.

> [!TIP]
> On macOS, AirPlay Receiver can occupy port 5000. If the backend cannot start, turn AirPlay Receiver off in System Settings.

---

<a id="usage"></a>
## 💡 Usage

1. Start the backend (step 6).
2. Start the frontend (step 8).
3. Open the application in a browser.
4. Add one or more cervical spine MRI images in PNG, JPG/JPEG, WEBP or BMP format. DICOM files are not accepted.
5. Select **Analyse Images**.
6. Read the result: class, probability, warning level and number of images used.

### Interpreting the probability

The number shown as "Model Confidence" is the model's mean softmax output for the predicted class. It is **not a calibrated probability of being correct**.

| Value | API `warning` |
|-------|---------------|
| `>= 0.6` | `High confidence` |
| `>= 0.4` and `< 0.6` | `Moderate confidence` |
| `< 0.4` | `Low confidence → Further clinical evaluation required` |

The result card uses different cut-offs for its own High / Moderate / Low label (above 0.8 and above 0.5). A value of 0.7, for example, shows "Moderate" beside a "High confidence" banner.

### Multi-image aggregation

The API classifies each image separately, averages the four probabilities and picks the highest mean. The code also counts a majority vote, but it never changes the outcome.

- The API cannot check that images come from the same patient, series or spinal level.
- Every image has equal weight, including ones that do not show the narrowed region.
- A few abnormal slices can be diluted by many normal ones.
- `slices_used` counts decoded files, not verified MRI slices.

---

<a id="training"></a>
## 📊 Dataset and Training

The original dataset's source, size, labelling process and licence are **not documented** here, and no dataset is included. Obtain data from its official source and comply with its licence, ethics and usage conditions.

### Directory structure

Place `dataset/` in the repository root:

```text
dataset/
├── train/
│   ├── grade0/
│   ├── grade1/
│   ├── grade2/
│   └── grade3/
├── val/      # same four folders
└── test/     # same four folders
```

### Patient-level splitting

Keep **all images from one patient in a single split**. Otherwise near-identical slices can appear in both training and test data and inflate results. The scripts read whatever folders you provide: they do not split data or check for leakage, and the repository does not show how the original split was made.

### Configuration

| Setting | Value |
|---------|-------|
| Input | 128 × 128, 3 channels |
| Pixel scaling | 1/255 |
| Batch size | 4 |
| Optimizer | Adam, learning rate 0.001 |
| Loss | Categorical cross-entropy |
| Maximum epochs | 30 |
| Augmentation (training only) | Rotation up to 10°, zoom 0.1, horizontal flip |
| Early stopping | `val_loss`, patience 5, best weights restored |

No class weighting or random seed is set.

### Train

With the virtual environment active, from the repository root:

```bash
python -m pip install scikit-learn scipy pillow
cd model
python train_model.py
```

The script trains, evaluates on `dataset/test`, then saves `model/stenosis_model.h5`, **overwriting the existing file**. To use the new model in the API, copy it to the backend (from `model/`, in PowerShell, macOS or Linux):

```bash
cp stenosis_model.h5 ../backend/stenosis_model.h5
```

Back up both originals first if you want to keep them.

### Predict on a folder

`predict.py` has its input folder hard-coded as `../dataset/test/grade1`; edit `folder_path` to change it.

```bash
cd model
python predict.py
```

It treats the whole folder as one case. It also rejects results where the top mean probability is below 0.35 or leads the second by less than 0.05, so it can disagree with the API.

---

<a id="dicom"></a>
## 🔄 DICOM Conversion

`convert_dcm.py` turns single-frame DICOM images into 8-bit PNG files for training.

| | Path (relative to the repository root) |
|--|--|
| Input | `Dataset/{train,val,test}/grade{0..3}/*.dcm` |
| Output | `dataset/{train,val,test}/grade{0..3}/*.png` |

```bash
python -m pip install pydicom "opencv-python==4.11.0.86"
python convert_dcm.py
```

### Known limitations

- `Dataset` and `dataset` differ only in capitalisation. On Windows and on default macOS volumes they are **the same folder**, so PNGs are written beside the source DICOM files. Keep a backup.
- Only files ending in lowercase `.dcm` are read, and subfolders are not searched.
- Each image is min-max normalised on its own. Rescale slope/intercept, window settings, VOI LUTs and `MONOCHROME1` inversion are not applied.
- Multi-frame files are not handled. Some compressed transfer syntaxes need extra pydicom decoder packages.
- There is no per-file error handling, so one bad file stops the run.
- There is no de-identification step. Filenames are carried over, and text burned into pixels remains. De-identify data before use.

This is not a complete implementation of the DICOM standard.

---

<a id="api"></a>
## 📡 API Reference

Base URL: `http://127.0.0.1:5000`

### `GET /`

Returns plain text with status `200`:

```text
Backend Running ✅
```

### `POST /predict`

| Item | Value |
|------|-------|
| Content type | `multipart/form-data` |
| Field | `files`, repeated for each image |
| Formats | Anything `cv2.imread` can decode, such as PNG, JPEG, WEBP or BMP |

From the repository root (macOS / Linux):

```bash
curl -X POST http://127.0.0.1:5000/predict -F "files=@test_image.png"
```

In Windows PowerShell, use `curl.exe` in place of `curl`.

**Success** (`200`), as returned for `test_image.png` by the committed backend model:

```json
{
  "confidence": 0.435,
  "description": "Normal",
  "grade": "Grade 0",
  "slices_used": 1,
  "status": "success",
  "warning": "Moderate confidence"
}
```

**No files** (`200`):

```json
{ "status": "error", "message": "No files uploaded" }
```

**No file could be decoded** (`200`):

```json
{ "status": "error", "message": "Invalid images" }
```

**Invalid-image response**

```json
{ "status": "invalid", "message": "❌ Please upload valid MRI images only" }
```

This response is defined in `app.py` but **cannot currently occur**. It requires the highest of four probabilities to be below 0.2, and that value is always at least 0.25.

Check the `status` field: the application's own errors also use HTTP `200`. Unhandled exceptions produce Flask's `500` response.

---

<a id="model"></a>
## 🧬 Model Architecture

A custom sequential CNN with 3,305,156 parameters. It does not use a pretrained backbone.

```mermaid
flowchart TD
    I["Input 128×128×3"] --> C1["Conv2D, 32 filters, 3×3, ReLU"]
    C1 --> P1["MaxPooling 2×2"]
    P1 --> C2["Conv2D, 64 filters, 3×3, ReLU"]
    C2 --> P2["MaxPooling 2×2"]
    P2 --> C3["Conv2D, 128 filters, 3×3, ReLU"]
    C3 --> P3["MaxPooling 2×2"]
    P3 --> F["Flatten (25,088)"]
    F --> D1["Dense 128, ReLU"]
    D1 --> DR["Dropout 0.5"]
    DR --> O["Dense 4, Softmax"]
```

Multi-image prediction happens outside the network, as described under [Usage](#usage). The CNN sees one 2D image at a time.

---

<a id="evaluation"></a>
## 📈 Model Evaluation

After training, `train_model.py` prints these results for the test split:

| Measure | Meaning |
|---------|---------|
| Accuracy | Share of test images classified correctly |
| Precision | Of the images predicted as a class, the share that belong to it |
| Recall | Of the images belonging to a class, the share that were found |
| F1-score | Harmonic mean of precision and recall |
| Confusion matrix | Counts of true classes (rows) against predicted classes (columns) |

Results are printed to the console and not saved. **No performance figures are published here**, because the repository contains no training outputs or test data to verify them. The evaluation is per image, not per patient, and does not measure the multi-image aggregation or calibration.

---

<a id="limitations"></a>
## ⚠️ Limitations

### Data and validation

- **No external clinical validation**, and no documented performance.
- **Generalisation is unknown** across hospitals, scanners, field strengths, sequences, planes and patient groups.
- **Class imbalance** may be present; training does not compensate for it.
- **Patient-level leakage** cannot be ruled out for the included models.

### Preprocessing and prediction

- Images are resized to 128 × 128 without preserving aspect ratio, which can remove fine detail.
- Training and inference differ: training loads RGB with nearest-neighbour resizing, while the API loads BGR with OpenCV's default bilinear resizing.
- Horizontal flipping may not be anatomically appropriate for every MRI plane.
- There is **no reliable out-of-distribution detection**. Unrelated images receive a grade.
- Probability thresholds are fixed, uncalibrated and unvalidated.
- Mean aggregation has the weaknesses listed under [Usage](#multi-image-aggregation).

### Interface wording

Some interface text, such as "Clinical Grade Model", "Privacy Focused", "accurate" and "AI Online", is not backed by validation, privacy controls or a live status check.

### Security and privacy

Run the application **locally only**. It is not hardened for deployment:

- Flask starts with debug mode on.
- CORS accepts every origin, and there is no authentication or upload size limit.
- Uploaded filenames are not sanitised.
- Uploads are saved in `backend/temp/` and **never deleted automatically**.

Do not upload identifiable patient data.

---

<a id="contributing"></a>
## 🤝 Contributing

Contributions are welcome through issues and pull requests. A `CONTRIBUTING.md` guide is planned.

Useful areas include input validation, upload security, consistent preprocessing, a requirements file, automated tests, patient-level evaluation and dataset documentation.

Frontend checks, from `frontend/`:

```bash
npm run lint
npm run build
```

The build succeeds. Lint currently reports two `no-unused-vars` errors, in `HeroSection.jsx` and `HowItWorks.jsx`.

---

<a id="license"></a>
## 📄 License

Released under the [MIT License](LICENSE), Copyright (c) 2026 SAIF. It permits use, modification and distribution provided the copyright and licence notice are kept, and it provides the software without warranty.

The repository does not document the source or usage terms of `test_image.png`, the image assets or the training data.

---

<a id="disclaimer"></a>
## 🩺 Medical Disclaimer

> [!CAUTION]
> This project is intended exclusively for **educational and research purposes**. It is an experimental machine-learning application and is **not a certified medical device**.
>
> Its predictions **must not be used for diagnosis, treatment or clinical decision-making**.
>
> All medical interpretation must be performed by qualified healthcare professionals.
````
