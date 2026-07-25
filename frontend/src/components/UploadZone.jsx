import { useRef, useState, useCallback } from "react";
import { Upload, X, FileImage, CheckCircle2, AlertCircle } from "lucide-react";

/**
 * UploadZone — drag-and-drop file upload area with file previews
 *
 * Props:
 *   files        – current FileList / File[] value
 *   onFilesChange – (files: File[]) => void
 *   disabled     – boolean
 */
function UploadZone({ files, onFilesChange, disabled }) {
  const inputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);

  /* ── drag handlers ── */
  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    if (e.type === "dragleave") setDragActive(false);
  }, [disabled]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (disabled) return;
    const dropped = Array.from(e.dataTransfer.files).filter((f) =>
      f.type.startsWith("image/")
    );
    if (dropped.length) onFilesChange(dropped);
  }, [disabled, onFilesChange]);

  const handleInputChange = (e) => {
    const selected = Array.from(e.target.files);
    if (selected.length) onFilesChange(selected);
  };

  const removeFile = (index) => {
    const updated = files.filter((_, i) => i !== index);
    onFilesChange(updated);
    if (inputRef.current) inputRef.current.value = "";
  };

  const openPicker = () => {
    if (!disabled) inputRef.current?.click();
  };

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        id="upload-zone"
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="Upload MRI image files"
        aria-disabled={disabled}
        onClick={openPicker}
        onKeyDown={(e) => e.key === "Enter" && openPicker()}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={[
          "dropzone relative rounded-2xl p-8 text-center cursor-pointer select-none",
          "transition-all duration-200",
          dragActive ? "drag-active" : "",
          disabled ? "opacity-50 cursor-not-allowed pointer-events-none" : "",
        ].join(" ")}
      >
        <input
          ref={inputRef}
          id="fileInput"
          type="file"
          multiple
          accept="image/*"
          onChange={handleInputChange}
          className="hidden"
          aria-hidden="true"
          disabled={disabled}
        />

        {/* Icon */}
        <div
          className={[
            "mx-auto w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-all",
            dragActive
              ? "bg-blue-600 scale-110 shadow-lg shadow-blue-200"
              : "bg-blue-100",
          ].join(" ")}
        >
          <Upload
            className={dragActive ? "text-white w-7 h-7" : "text-blue-500 w-7 h-7"}
            strokeWidth={1.8}
          />
        </div>

        {/* Text */}
        {dragActive ? (
          <p className="text-blue-700 font-semibold text-base">
            Release to upload images
          </p>
        ) : (
          <>
            <p className="text-slate-700 font-semibold text-base">
              Drag &amp; drop MRI images here
            </p>
            <p className="text-slate-400 text-sm mt-1">
              or{" "}
              <span className="text-blue-600 font-medium underline underline-offset-2">
                browse files
              </span>{" "}
              from your computer
            </p>
          </>
        )}

        <p className="mt-3 text-xs text-slate-400">
          Supported: PNG, JPG, JPEG, WEBP, BMP · Multiple files allowed
        </p>
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="animate-fade-in space-y-2">
          <div className="flex items-center justify-between px-1">
            <p className="text-sm font-semibold text-slate-700">
              {files.length} file{files.length > 1 ? "s" : ""} selected
            </p>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Ready for analysis
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
            {files.map((file, i) => (
              <div
                key={`${file.name}-${i}`}
                className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 group"
              >
                {/* Thumbnail */}
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {file.type.startsWith("image/") ? (
                    <img
                      src={URL.createObjectURL(file)}
                      alt={file.name}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <FileImage className="w-5 h-5 text-blue-500" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700 truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-slate-400">
                    {(file.size / 1024).toFixed(0)} KB
                  </p>
                </div>

                {/* Remove */}
                {!disabled && (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); removeFile(i); }}
                    aria-label={`Remove ${file.name}`}
                    className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all flex-shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default UploadZone;
