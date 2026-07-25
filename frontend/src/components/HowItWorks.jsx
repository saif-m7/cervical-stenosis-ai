import { Cpu, Scan, BarChart3 } from "lucide-react";

const STEPS = [
  {
    icon: Scan,
    label: "Upload Images",
    step: "01",
    description:
      "Upload your cervical spine MRI slices in any standard image format. Multiple slices produce more accurate results.",
    color: "from-blue-500 to-cyan-500",
    bg: "bg-blue-50",
    icon_color: "text-blue-600",
  },
  {
    icon: Cpu,
    label: "AI Analysis",
    step: "02",
    description:
      "Our deep learning model processes each MRI slice, aggregates predictions, and determines stenosis severity.",
    color: "from-indigo-500 to-purple-500",
    bg: "bg-indigo-50",
    icon_color: "text-indigo-600",
  },
  {
    icon: BarChart3,
    label: "Review Results",
    step: "03",
    description:
      "Receive a detailed report including stenosis grade, confidence score, clinical description, and recommendations.",
    color: "from-violet-500 to-fuchsia-500",
    bg: "bg-violet-50",
    icon_color: "text-violet-600",
  },
];

/**
 * HowItWorks — three-step process explanation cards
 */
function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="py-24 bg-gradient-to-b from-slate-50 to-white"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center mb-14">
          <span className="inline-block text-xs font-semibold tracking-widest text-blue-600 uppercase bg-blue-50 px-3 py-1 rounded-full mb-3">
            Simple Process
          </span>
          <h2
            id="how-it-works-heading"
            className="text-3xl sm:text-4xl font-bold text-slate-900"
          >
            How It Works
          </h2>
          <p className="text-slate-500 mt-3 max-w-xl mx-auto leading-relaxed">
            Three steps to get your AI-assisted cervical stenosis analysis in seconds
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Connector line (desktop only) */}
          <div
            className="hidden md:block absolute top-[52px] left-[calc(16.66%+24px)] right-[calc(16.66%+24px)] h-px border-t-2 border-dashed border-slate-200 z-0"
            aria-hidden="true"
          />

          {STEPS.map(({ icon: Icon, label, step, description, bg, icon_color }, i) => (
            <div
              key={step}
              className={`stat-card relative bg-white rounded-2xl p-7 shadow-sm border border-slate-100 hover:border-blue-100 z-10 animate-fade-in-up delay-${(i + 1) * 100}`}
            >
              {/* Step number */}
              <div className="absolute top-5 right-5 text-xs font-bold text-slate-300 tabular-nums">
                {step}
              </div>

              {/* Icon */}
              <div
                className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center mb-5`}
              >
                <Icon className={`w-6 h-6 ${icon_color}`} strokeWidth={1.8} />
              </div>

              <h3 className="font-bold text-slate-900 text-lg mb-2">{label}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
