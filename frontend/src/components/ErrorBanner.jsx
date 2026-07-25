import { XCircle, X } from "lucide-react";

/**
 * ErrorBanner — inline error notification banner (replaces alert())
 *
 * Props:
 *   message  – string to show
 *   onClose  – callback to dismiss
 */
function ErrorBanner({ message, onClose }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200 animate-fade-in"
    >
      <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
      <p className="flex-1 text-sm font-medium text-red-700">{message}</p>
      {onClose && (
        <button
          onClick={onClose}
          aria-label="Dismiss error"
          className="flex-shrink-0 w-6 h-6 rounded-md flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-100 transition"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export default ErrorBanner;
