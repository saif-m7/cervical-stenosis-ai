import { useState, useRef } from "react";
import bgImage from "./assets/hero.jpg";

function App() {
  const [files, setFiles] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // ✅ NEW REF (for smooth scroll)
  const resultRef = useRef(null);

  const handleChange = (e) => setFiles(e.target.files);

  const handleUpload = async () => {
    if (files.length === 0) {
      alert("Please select MRI images");
      return;
    }

    const formData = new FormData();
    Array.from(files).forEach((f) => formData.append("files", f));

    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      setResult(data);

      // ✅ SMOOTH SCROLL (fix jump)
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 200);

    } catch {
      alert("Backend error");
    }

    setLoading(false);
  };

  const handleReset = () => {
    setFiles([]);
    setResult(null);
    document.getElementById("fileInput").value = "";
  };

  const extractGrade = (g) => {
    const match = g?.toString().match(/\d+/);
    return match ? Number(match[0]) : 0;
  };

  const getColor = (g) => {
    g = extractGrade(g);
    if (g === 0) return "bg-green-100 text-green-700";
    if (g === 1) return "bg-yellow-100 text-yellow-700";
    if (g === 2) return "bg-orange-100 text-orange-700";
    if (g === 3) return "bg-red-100 text-red-700";
    return "bg-gray-100 text-gray-700";
  };
  const getDescriptionColor = (g) => {
    const grade = extractGrade(g);

    if (grade === 0) return "text-green-600";
    if (grade === 1) return "text-yellow-500";
    if (grade === 2) return "text-orange-500";
    if (grade === 3) return "text-red-600";
    return "text-gray-600";
  };

  // (keeping your functions as is)
  const getSeverity = (g) => {
    if (g === 0) return "Normal";
    if (g === 1) return "Mild";
    if (g === 2) return "Moderate";
    if (g === 3) return "Severe";
  };

  const getConfidenceLabel = (c) => {
    if (c > 0.8) return "High confidence prediction";
    if (c > 0.5) return "Moderate confidence";
    return "Low confidence — review recommended";
  };

  const getConfidenceColor = (c) => {
    if (c > 0.8) return "bg-green-500";
    if (c > 0.5) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* 🔷 HERO */}
      <div
        className="h-[75vh] bg-cover bg-center relative flex items-center justify-center text-center px-4"
        style={{ backgroundImage: `url(${bgImage})` }}
      >
        <div className="absolute inset-0 bg-blue-900/60 backdrop-blur-[4px]"></div>
        <div className="relative text-white max-w-3xl">
          <div className="inline-block mb-4 px-4 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs tracking-widest text-white shadow-sm">
            AI-POWERED MEDICAL DIAGNOSTICS
          </div>

          <h1 className="text-5xl md:text-6xl font-semibold leading-tight">
            Cervical Spine <br />
            <span className="text-blue-300">
              Stenosis Detection
            </span>
          </h1>

          <p className="mt-4 text-gray-200 text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
            Advanced AI-powered analysis of MRI images for accurate detection
            and grading of cervical spine stenosis
          </p>
        </div>
      </div>

      {/* 🔷 UPLOAD SECTION */}
      <div className="max-w-3xl mx-auto mt-16 px-4">

        <h2 className="text-2xl font-semibold text-center">
          AI Diagnostic Analysis
        </h2>

        <p className="text-center text-gray-500 mt-2">
          Upload MRI images for instant stenosis detection and grading
        </p>

        <div className="bg-white mt-8 p-6 rounded-2xl shadow-lg hover:shadow-xl transition">

          <h3 className="font-semibold mb-4 text-lg">
            Upload MRI Images
          </h3>

          <label className="block border-2 border-dashed border-gray-300 p-10 rounded-xl text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition">
            <input
              id="fileInput"
              type="file"
              multiple
              onChange={handleChange}
              className="hidden"
            />
            <p className="text-gray-600">
              Drag and drop MRI images here <br />
              <span className="text-sm text-gray-400">
                or click to browse files
              </span>
            </p>
          </label>

          {files.length > 0 && (
            <div className="mt-4 bg-blue-50 p-3 rounded-lg flex justify-between text-sm">
              <span>{files.length} file selected</span>
              <span className="text-blue-600 font-medium">
                Ready for analysis
              </span>
            </div>
          )}

          <div className="flex gap-4 mt-6">

            <button
              onClick={handleUpload}
              className="flex-1 bg-gradient-to-r from-blue-600 to-blue-500 text-white py-2 rounded-lg shadow-md hover:shadow-lg active:scale-95 transition"
            >
              Analyze Images
            </button>

            <button
              onClick={handleReset}
              className="px-4 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-100 shadow-sm hover:shadow transition active:scale-95"
            >
              Reset
            </button>

          </div>

          {loading && (
            <div className="mt-6 flex flex-col items-center">
              <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
              <p className="mt-3 text-blue-600 font-medium">
                Analyzing MRI images...
              </p>
            </div>
          )}
        </div>

        {/* 🔷 RESULT */}
        {result && (
          <div
            ref={resultRef}
            className="bg-white mt-6 p-6 rounded-2xl shadow-lg animate-[fadeIn_0.5s_ease]"
          >

            <h3 className="font-semibold mb-4 text-lg">
              Analysis Results
            </h3>

            <div className="flex items-center gap-4">
              <span className={`px-3 py-1 rounded-lg ${getColor(result.grade)}`}>
                Grade {extractGrade(result.grade)}
              </span>
            </div>

            <p className={`mt-3 font-medium ${getDescriptionColor(result.grade)}`}>
              {result.description}
            </p>

            <div className="mt-4">
              <div className="flex justify-between text-sm">
                <span>Confidence Score</span>
                <span>{Number(result.confidence).toFixed(2)}</span>
              </div>

              <div className="bg-gray-200 h-2 rounded-full mt-1">
                <div
                  className={`${getConfidenceColor(result.confidence)} h-2 rounded-full transition-all duration-700`}
                  style={{ width: `${result.confidence * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="mt-4 bg-red-50 border border-red-200 p-3 rounded-lg text-red-700">
              ⚠ {result.warning}
            </div>

            <p className="text-sm text-gray-500 mt-3">
              Slices Used: {result.slices_used}
            </p>

            <p className="text-sm text-gray-500">
              Analyzed at: {new Date().toLocaleString()}
            </p>

            <p className="mt-3 text-blue-600 text-sm">
              Recommendation: Consult a specialist for further evaluation
            </p>

          </div>
        )}

      </div>

      {/* 🔷 HOW IT WORKS (UNCHANGED) */}
      <div className="mt-20 py-20 bg-gradient-to-b from-blue-50 to-white text-center">

        <h2 className="text-3xl font-semibold">
          How It Works
        </h2>

        <p className="text-gray-500 mt-3">
          Three simple steps to get your AI-powered diagnosis
        </p>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto mt-12 px-4">

          <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition hover:-translate-y-1">
            <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center rounded-full bg-blue-100 text-blue-600 text-xl">
              ⬆️
            </div>
            <h3 className="font-semibold text-lg">1. Upload Images</h3>
            <p className="text-sm text-gray-500 mt-2">
              Upload your cervical spine MRI images in supported formats
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition hover:-translate-y-1">
            <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center rounded-full bg-blue-100 text-blue-600 text-xl">
              🧠
            </div>
            <h3 className="font-semibold text-lg">2. AI Analysis</h3>
            <p className="text-sm text-gray-500 mt-2">
              Our AI model analyzes MRI slices and detects stenosis severity
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition hover:-translate-y-1">
            <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center rounded-full bg-blue-100 text-blue-600 text-xl">
              📊
            </div>
            <h3 className="font-semibold text-lg">3. Get Results</h3>
            <p className="text-sm text-gray-500 mt-2">
              View stenosis grade, confidence score, and clinical warning
            </p>
          </div>

        </div>
      </div>

    </div>
  );
}

export default App;