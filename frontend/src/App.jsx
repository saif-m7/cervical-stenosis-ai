import { useState, useRef, useCallback } from "react";
import { Sparkles, RotateCcw } from "lucide-react";

/* ── Components ── */
import Navbar       from "./components/Navbar";
import HeroSection  from "./components/HeroSection";
import UploadZone   from "./components/UploadZone";
import LoadingState from "./components/LoadingState";
import ResultCard   from "./components/ResultCard";
import ErrorBanner  from "./components/ErrorBanner";
import HowItWorks   from "./components/HowItWorks";
import Footer       from "./components/Footer";

/* ─────────────────────────────────────────────────────────
   App — Root component
   Owns all state and orchestrates upload → predict → result
───────────────────────────────────────────────────────── */
function App() {
  const [files, setFiles]     = useState([]);
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  const uploadSectionRef = useRef(null);
  const resultRef        = useRef(null);

  /* ── Scroll helpers ── */
  const scrollToUpload = useCallback(() => {
    uploadSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const scrollToResult = useCallback(() => {
    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 150);
  }, []);

  /* ── File change ── */
  const handleFilesChange = useCallback((newFiles) => {
    setFiles(newFiles);
    setError(null);
    // Clear previous result if user picks new images
    setResult(null);
  }, []);

  /* ── Analyse ── */
  const handleUpload = useCallback(async () => {
    if (files.length === 0) {
      setError("Please select at least one MRI image before analysing.");
      return;
    }

    setError(null);
    setLoading(true);
    setResult(null);

    const formData = new FormData();
    files.forEach((f) => formData.append("files", f));

    try {
      const res = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error(`Server responded with status ${res.status}`);
      }

      const data = await res.json();

      /* Handle backend-level invalid image response */
      if (data.status === "invalid" || data.status === "error") {
        setError(data.message || "The backend could not process the images. Please upload valid MRI scans.");
        setLoading(false);
        return;
      }

      setResult(data);
      scrollToResult();
    } catch (err) {
      if (err.name === "TypeError" && err.message.includes("fetch")) {
        setError(
          "Cannot reach the backend server. Ensure the Flask API is running at http://127.0.0.1:5000."
        );
      } else {
        setError(err.message || "An unexpected error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }, [files, scrollToResult]);

  /* ── Reset ── */
  const handleReset = useCallback(() => {
    setFiles([]);
    setResult(null);
    setError(null);
    // Clear native input value via DOM id (existing pattern)
    const input = document.getElementById("fileInput");
    if (input) input.value = "";
    scrollToUpload();
  }, [scrollToUpload]);

  /* ─── Render ─── */
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* ── Fixed top nav ── */}
      <Navbar />

      {/* ── Hero ── */}
      <HeroSection onScrollToUpload={scrollToUpload} />

      {/* ── Main content ── */}
      <main className="pt-16" id="main-content" aria-label="Diagnosis tool">
        {/* Upload + Result section */}
        <section
          ref={uploadSectionRef}
          id="upload-section"
          aria-labelledby="upload-heading"
          className="max-w-3xl mx-auto px-4 sm:px-6 py-16"
        >
          {/* Section heading */}
          <div className="text-center mb-10">
            <span className="inline-block text-xs font-semibold tracking-widest text-blue-600 uppercase bg-blue-50 px-3 py-1 rounded-full mb-3">
              Upload &amp; Analyse
            </span>
            <h2
              id="upload-heading"
              className="text-3xl sm:text-4xl font-bold text-slate-900"
            >
              AI Diagnostic Analysis
            </h2>
            <p className="text-slate-500 mt-3 max-w-xl mx-auto">
              Upload your cervical spine MRI images and receive instant AI-powered stenosis grading
            </p>
          </div>

          {/* Upload card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-8">
            <h3 className="font-bold text-slate-900 text-lg mb-1">
              Upload MRI Images
            </h3>
            <p className="text-slate-400 text-sm mb-6">
              Supports PNG, JPG, JPEG, WEBP. Upload multiple slices for best accuracy.
            </p>

            {/* Drop zone */}
            <UploadZone
              files={files}
              onFilesChange={handleFilesChange}
              disabled={loading}
            />

            {/* Error banner */}
            {error && (
              <div className="mt-4">
                <ErrorBanner message={error} onClose={() => setError(null)} />
              </div>
            )}

            {/* Actions */}
            {!loading && (
              <div className="flex flex-col sm:flex-row gap-3 mt-6">
                <button
                  id="analyse-btn"
                  onClick={handleUpload}
                  disabled={files.length === 0}
                  aria-label="Analyse selected MRI images"
                  className={[
                    "flex-1 inline-flex items-center justify-center gap-2",
                    "px-6 py-3.5 rounded-xl font-semibold text-base",
                    "shadow-lg active:scale-[0.98] transition-all duration-200",
                    files.length === 0
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed shadow-none"
                      : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-200",
                  ].join(" ")}
                >
                  <Sparkles className="w-4 h-4" />
                  Analyse Images
                </button>

                {(files.length > 0 || result) && (
                  <button
                    id="reset-btn"
                    onClick={handleReset}
                    aria-label="Reset and start fresh"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-slate-200 bg-white text-slate-600 font-semibold hover:bg-slate-50 hover:border-slate-300 shadow-sm active:scale-[0.98] transition-all"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reset
                  </button>
                )}
              </div>
            )}

            {/* Loading */}
            {loading && <LoadingState />}
          </div>

          {/* Result card */}
          {result && !loading && (
            <div ref={resultRef} className="mt-6">
              <ResultCard result={result} onReset={handleReset} />
            </div>
          )}
        </section>

        {/* How it works */}
        <HowItWorks />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default App;