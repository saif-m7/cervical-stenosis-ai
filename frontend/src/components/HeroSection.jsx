import { ChevronDown, ShieldCheck, Zap, Lock } from "lucide-react";
import bgImage from "../assets/hero.jpg";

const TRUST_BADGES = [
  { icon: Zap,        label: "Instant AI Analysis" },
  { icon: ShieldCheck, label: "Clinical Grade Model" },
  { icon: Lock,       label: "Privacy Focused" },
];

/**
 * HeroSection — full-bleed banner with CTA and trust badges
 *
 * Props:
 *   onScrollToUpload – callback to scroll user to upload section
 */
function HeroSection({ onScrollToUpload }) {
  return (
    <section
      aria-label="Hero"
      className="relative min-h-[88vh] flex items-center justify-center overflow-hidden"
    >
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${bgImage})` }}
        role="img"
        aria-label="Cervical spine MRI background"
      />

      {/* Dark gradient overlay */}
      <div className="absolute inset-0 hero-overlay" />

      {/* Decorative mesh gradient blobs */}
      <div
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-blue-600/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl"
        aria-hidden="true"
      />

      {/* Content */}
      <div className="relative text-center text-white px-4 max-w-4xl mx-auto">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold tracking-widest uppercase text-blue-200 animate-fade-in">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
          AI-Powered Medical Diagnostics
        </div>

        {/* Headline */}
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.08] tracking-tight animate-fade-in-up delay-100">
          Cervical Spine
          <br />
          <span className="gradient-text">Stenosis Detection</span>
        </h1>

        {/* Subtext */}
        <p className="mt-6 text-gray-300 text-lg sm:text-xl leading-relaxed max-w-2xl mx-auto animate-fade-in-up delay-200">
          Advanced deep learning analysis of cervical MRI images for accurate
          detection and grading of spinal stenosis — in seconds.
        </p>

        {/* CTA */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up delay-300">
          <button
            onClick={onScrollToUpload}
            className="group inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-base shadow-xl shadow-blue-900/40 hover:shadow-blue-700/40 active:scale-[0.98] transition-all duration-200"
            aria-label="Scroll to upload section"
          >
            Start Analysis
            <ChevronDown className="w-4 h-4 group-hover:translate-y-1 transition-transform" />
          </button>
          <p className="text-sm text-slate-400">
            No account required · Free to use · Results in &lt;10s
          </p>
        </div>

        {/* Trust badges */}
        <div className="mt-14 flex flex-wrap justify-center gap-4 animate-fade-in-up delay-400">
          {TRUST_BADGES.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 text-sm font-medium text-gray-200"
            >
              <Icon className="w-4 h-4 text-blue-300" strokeWidth={2} />
              {label}
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <button
        onClick={onScrollToUpload}
        aria-label="Scroll down"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/50 hover:text-white/80 transition animate-bounce-subtle"
      >
        <ChevronDown className="w-8 h-8" strokeWidth={1.5} />
      </button>
    </section>
  );
}

export default HeroSection;
