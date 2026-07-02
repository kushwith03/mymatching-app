import { CheckCircle2, Star, Calendar } from "lucide-react";

export default function TrustEndorsements() {
  const reviews = [
    {
      name: "Rahul S.",
      score: 940,
      text: "Reliable, brought great energy to the trek!",
      date: "Hike at Peak",
    },
    {
      name: "Sarah K.",
      score: 880,
      text: "Excellent communication and punctual.",
      date: "Evening Badminton",
    },
  ];

  return (
    <div className="space-y-6 lg:space-y-8 pt-4 lg:pt-0">
      <div className="flex items-center gap-3 text-text-secondary px-2">
        <CheckCircle2 size={18} />
        <h3 className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.2em]">
          Trust Endorsements
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        {reviews.map((review, idx) => (
          <div
            key={idx}
            className="bg-surface border border-surface-dim rounded-2xl lg:rounded-[32px] p-6 lg:p-8 shadow-elevation-1 space-y-4 hover:border-primary/20 transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-canvas flex items-center justify-center text-primary font-bold text-xs shadow-inner">
                  {review.name[0]}
                </div>
                <div>
                  <p className="text-[11px] lg:text-xs font-bold text-text-primary uppercase">
                    {review.name}
                  </p>
                  <p className="text-[9px] font-bold text-primary uppercase tracking-wider">
                    Score: {review.score}
                  </p>
                </div>
              </div>
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={idx + s}
                    size={10}
                    className="lg:size-3 text-amber-400 fill-amber-400"
                  />
                ))}
              </div>
            </div>
            <p className="text-xs lg:text-sm text-text-secondary font-medium italic leading-relaxed">
              "{review.text}"
            </p>
            <div className="pt-2">
              <p className="text-[9px] lg:text-[10px] font-bold text-text-secondary opacity-60 uppercase tracking-widest flex items-center gap-2">
                <Calendar size={12} />
                {review.date}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
