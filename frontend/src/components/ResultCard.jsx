import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  Minus,
  TrendingUp,
  Clock,
  Stethoscope,
  RefreshCw,
} from "lucide-react";

/* ─────────────────────────────────────────
   Helpers (same logic as original App.jsx)
───────────────────────────────────────── */
function extractGrade(g) {
  const match = g?.toString().match(/\d+/);
  return match ? Number(match[0]) : 0;
}

const GRADE_CONFIG = {
  0: {
    label: "Normal",
    subtitle: "No stenosis detected",
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
    bar: "bg-emerald-500",
    text: "text-emerald-700",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    icon: CheckCircle2,
  },
  1: {
    label: "Mild",
    subtitle: "Mild stenosis present",
    badge: "bg-amber-100 text-amber-700 border-amber-200",
    bar: "bg-amber-500",
    text: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-200",
    icon: Minus,
  },
  2: {
    label: "Moderate",
    subtitle: "Moderate stenosis detected",
    badge: "bg-orange-100 text-orange-700 border-orange-200",
    bar: "bg-orange-500",
    text: "text-orange-700",
    bg: "bg-orange-50",
    border: "border-orange-200",
    icon: AlertTriangle,
  },
  3: {
    label: "Severe",
    subtitle: "Severe stenosis — urgent review",
    badge: "bg-red-100 text-red-700 border-red-200",
    bar: "bg-red-500",
    text: "text-red-700",
    bg: "bg-red-50",
    border: "border-red-200",
    icon: XCircle,
  },
};

function getConfidenceLevel(c) {
  if (c > 0.8) return { label: "High", color: "text-emerald-600", barColor: "bg-emerald-500" };
  if (c > 0.5) return { label: "Moderate", color: "text-amber-600", barColor: "bg-amber-500" };
  return { label: "Low", color: "text-red-500", barColor: "bg-red-500" };
}

/**
 * ResultCard — shows AI prediction results in a structured, visual card
 *
 * Props:
 *   result  – API response object { grade, description, confidence, warning, slices_used }
 *   onReset – callback to clear results
 */
function ResultCard({ result, onReset }) {
  const grade = extractGrade(result.grade);
  const config = GRADE_CONFIG[grade] ?? GRADE_CONFIG[0];
  const SeverityIcon = config.icon;
  const confidence = Number(result.confidence);
  const confLevel = getConfidenceLevel(confidence);
  const pct = Math.round(confidence * 100);

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden animate-fade-in-up">
      {/* ── Header band ── */}
      <div className={`${config.bg} ${config.border} border-b px-6 py-4`}>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${config.bg} border ${config.border} flex items-center justify-center`}>
              <SeverityIcon className={`w-5 h-5 ${config.text}`} strokeWidth={2} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg leading-tight">
                Analysis Results
              </h3>
              <p className="text-xs text-slate-500">
                Completed at {new Date().toLocaleTimeString()}
              </p>
            </div>
          </div>

          {/* Reset button */}
          <button
            onClick={onReset}
            aria-label="Reset and start new analysis"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-50 border border-transparent hover:border-blue-200 transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            New Analysis
          </button>
        </div>
      </div>

      <div className="px-6 py-5 space-y-5">
        {/* ── Grade + Description ── */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          {/* Grade badge */}
          <div
            className={`grade-badge border ${config.badge} text-sm flex-shrink-0`}
            role="status"
            aria-label={`Stenosis grade: ${grade}, ${config.label}`}
          >
            <SeverityIcon className="w-4 h-4" strokeWidth={2.5} />
            Grade {grade} — {config.label}
          </div>

          {/* Description */}
          <p className={`font-semibold text-base ${config.text}`}>
            {result.description}
          </p>
        </div>

        {/* ── Confidence bar ── */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-slate-400" />
              <span className="text-sm font-semibold text-slate-700">
                Model Confidence
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-sm font-bold ${confLevel.color}`}>
                {confLevel.label}
              </span>
              <span className="text-sm font-bold text-slate-900 tabular-nums">
                {pct}%
              </span>
            </div>
          </div>

          {/* Track */}
          <div
            className="h-3 bg-slate-100 rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Confidence: ${pct}%`}
          >
            <div
              className={`h-full rounded-full confidence-bar ${confLevel.barColor} transition-all`}
              style={{ width: `${pct}%` }}
            />
          </div>

          {/* Class probabilities breakdown */}
          <div className="mt-3 grid grid-cols-4 gap-2">
            {["Normal", "Mild", "Moderate", "Severe"].map((label, i) => {
              const isActive = i === grade;
              return (
                <div
                  key={label}
                  className={`text-center p-2 rounded-lg text-xs ${
                    isActive
                      ? `${config.bg} ${config.border} border font-bold ${config.text}`
                      : "bg-slate-50 text-slate-400"
                  }`}
                >
                  <div className="font-semibold">{label}</div>
                  {isActive && (
                    <div className="mt-0.5 text-[10px]">{pct}%</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Stats row ── */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
            <div className="flex items-center gap-2 mb-1">
              <Info className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                Slices Analyzed
              </span>
            </div>
            <p className="text-2xl font-bold text-slate-900 tabular-nums">
              {result.slices_used}
            </p>
          </div>

          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                Analyzed At
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-900">
              {new Date().toLocaleString()}
            </p>
          </div>
        </div>

        {/* ── Warning / confidence notice ── */}
        <div
          className={`flex gap-3 p-4 rounded-xl border ${
            confidence < 0.4
              ? "bg-red-50 border-red-200"
              : confidence < 0.6
              ? "bg-amber-50 border-amber-200"
              : "bg-blue-50 border-blue-200"
          }`}
          role="alert"
        >
          <AlertTriangle
            className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
              confidence < 0.4
                ? "text-red-500"
                : confidence < 0.6
                ? "text-amber-500"
                : "text-blue-500"
            }`}
          />
          <div>
            <p
              className={`text-sm font-semibold ${
                confidence < 0.4
                  ? "text-red-700"
                  : confidence < 0.6
                  ? "text-amber-700"
                  : "text-blue-700"
              }`}
            >
              {result.warning}
            </p>
          </div>
        </div>

        {/* ── Recommendation ── */}
        <div className="flex items-start gap-3 p-4 rounded-xl bg-indigo-50 border border-indigo-200">
          <Stethoscope className="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-indigo-800">
              Clinical Recommendation
            </p>
            <p className="text-sm text-indigo-600 mt-0.5">
              Results should be reviewed by a qualified radiologist or spine specialist
              before any clinical decisions are made. This tool is for AI-assisted
              screening only.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResultCard;
