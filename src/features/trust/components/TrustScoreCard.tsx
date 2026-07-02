import { HelpCircle } from "lucide-react";

interface TrustScoreCardProps {
  scoreBase: number;
}

export default function TrustScoreCard({ scoreBase }: TrustScoreCardProps) {
  return (
    <div className="col-span-12 lg:col-span-5 bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-3xl p-8 lg:p-10 flex flex-col items-center justify-center relative overflow-hidden shadow-soft-xl">
      <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-white" />

      <div className="relative z-10 text-center space-y-4 lg:space-y-6">
        <div className="relative inline-flex items-center justify-center">
          <svg
            viewBox="0 0 192 192"
            className="w-40 h-40 lg:w-48 lg:h-48 transform -rotate-90"
          >
            <circle
              cx="96"
              cy="96"
              r="88"
              stroke="currentColor"
              strokeWidth="12"
              fill="transparent"
              className="text-gray-100"
            />
            <circle
              cx="96"
              cy="96"
              r="88"
              stroke="currentColor"
              strokeWidth="12"
              fill="transparent"
              strokeDasharray={552.92}
              strokeDashoffset={552.92 - 552.92 * (scoreBase / 1000)}
              strokeLinecap="round"
              className="text-[#064E3B] transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center space-y-1">
            <span className="text-4xl lg:text-5xl font-black text-gray-900 tracking-tighter">
              {scoreBase}
            </span>
            <span className="text-[12px] font-medium text-gray-400">
              / 1000
            </span>
          </div>
        </div>

        <div className="space-y-1.5 lg:space-y-2">
          <div className="flex items-center justify-center gap-2">
            <h2 className="text-base lg:text-lg font-bold text-gray-900">
              Reputation Level
            </h2>
            <button
              className="text-gray-300 hover:text-gray-600 transition-colors"
              title="What influences this?"
            >
              <HelpCircle size={14} />
            </button>
          </div>
          <p className="text-[10px] lg:text-xs text-gray-500 font-medium px-4 lg:px-8 leading-relaxed">
            Your score is calculated based on attendance, hosting quality, and
            community feedback.
          </p>
        </div>
      </div>
    </div>
  );
}
