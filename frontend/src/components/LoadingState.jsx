import { Cpu } from "lucide-react";

const MESSAGES = [
  "Loading AI model weights…",
  "Preprocessing MRI slices…",
  "Running inference on each slice…",
  "Aggregating slice predictions…",
  "Calculating confidence scores…",
  "Finalizing diagnostic report…",
];

/**
 * LoadingState — animated loading indicator with rotating messages
 * Uses CSS animation only — no extra deps
 */
function LoadingState() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Analyzing MRI images, please wait"
      className="flex flex-col items-center justify-center py-10 gap-5 animate-fade-in"
    >
      {/* Spinner ring */}
      <div className="relative">
        {/* Outer glow ring */}
        <div className="absolute inset-0 rounded-full bg-blue-400/20 animate-ping" />
        {/* Spinner */}
        <div className="relative w-16 h-16 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin-smooth" />
        {/* Center icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <Cpu className="w-6 h-6 text-blue-600 animate-pulse-soft" />
        </div>
      </div>

      {/* Primary label */}
      <div className="text-center">
        <p className="font-semibold text-slate-800 text-base">
          Analyzing MRI Images
        </p>
        <p className="text-slate-400 text-sm mt-1">
          This may take a few seconds…
        </p>
      </div>

      {/* Step pill indicators (animated with CSS only) */}
      <div className="flex gap-1.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full bg-blue-300 animate-pulse-soft"
            style={{ animationDelay: `${i * 0.15}s` }}
            aria-hidden="true"
          />
        ))}
      </div>
    </div>
  );
}

export default LoadingState;
