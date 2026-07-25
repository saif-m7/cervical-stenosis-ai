import { Brain, Activity } from "lucide-react";

/**
 * Navbar — top navigation bar with brand logo and status pill
 */
function Navbar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-sm">
      <nav
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between"
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-md shadow-blue-200">
            <Brain className="w-5 h-5 text-white" strokeWidth={2} />
          </div>
          <div>
            <span className="text-lg font-bold text-slate-900 tracking-tight">
              Cervical Spine AI
            </span>
            <span className="hidden sm:inline ml-2 text-xs font-medium text-slate-400 uppercase tracking-widest">
              Diagnostics
            </span>
          </div>
        </div>

        {/* Status pill */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <Activity className="w-3.5 h-3.5 text-emerald-600" strokeWidth={2.5} />
          <span className="text-xs font-semibold text-emerald-700 hidden sm:inline">
            AI Online
          </span>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
