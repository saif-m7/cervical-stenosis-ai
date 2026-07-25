import { Heart } from "lucide-react";

/**
 * Footer — minimal brand footer with disclaimer
 */
function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 mt-0">
      {/* Top border accent */}
      <div className="h-1 bg-gradient-to-r from-blue-600 via-indigo-500 to-violet-500" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <h3 className="text-white font-bold text-lg mb-2">Cervical Spine AI</h3>
            <p className="text-sm leading-relaxed">
              Advanced deep learning for cervical spine stenosis detection and grading from MRI scans.
            </p>
          </div>

          {/* Disclaimer */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-2 uppercase tracking-wider">
              Medical Disclaimer
            </h4>
            <p className="text-xs leading-relaxed text-slate-500">
              This tool is intended for research and educational purposes only. Results must be
              reviewed by a qualified medical professional before clinical use. Not a substitute
              for professional diagnosis.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-2 uppercase tracking-wider">
              Technology
            </h4>
            <ul className="space-y-1 text-sm">
              <li>TensorFlow / Keras</li>
              <li>Flask REST API</li>
              <li>React + Tailwind CSS</li>
              <li>Computer Vision (OpenCV)</li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} Cervical Spine AI Diagnostics. All rights reserved.
          </p>
          <p className="text-xs flex items-center gap-1.5 text-slate-500">
            Built with{" "}
            <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
            for medical AI research
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
