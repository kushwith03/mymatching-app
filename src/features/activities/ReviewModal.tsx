import { Star, ShieldCheck } from "lucide-react";
import { useState } from "react";

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { rating: number; comment: string }) => void;
  isLoading: boolean;
  targetName: string;
  role: "Host" | "Participant";
}

export default function ReviewModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading,
  targetName,
  role,
}: ReviewModalProps) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in duration-200 border border-gray-100">
        <div className="p-10 space-y-10">
          <div className="text-center space-y-3">
            <div className="flex items-center justify-center gap-2 text-trust-green font-black uppercase tracking-[0.2em] text-xs">
              <ShieldCheck size={16} /> Reputation Registry
            </div>
            <h2 className="text-2xl font-black text-foreground tracking-tight uppercase">
              Rate your {role}
            </h2>
            <p className="text-xs text-trust-blue font-bold uppercase tracking-widest opacity-60">
              Verified Experience with {targetName}
            </p>
          </div>

          <div className="flex justify-center gap-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(star)}
                className="p-1 transition-all hover:scale-125 active:scale-90"
              >
                <Star
                  size={48}
                  className={`transition-colors ${
                    star <= (hoverRating || rating)
                      ? "fill-amber-400 text-amber-400"
                      : "text-gray-100"
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="space-y-3 text-left">
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">
              Constructive Feedback
            </label>
            <textarea
              rows={4}
              maxLength={1000}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={`Document your experience with ${targetName}...`}
              className="w-full px-5 py-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all resize-none text-sm font-medium leading-relaxed"
            />
            <p className="text-[8px] font-bold text-gray-300 uppercase tracking-widest text-right px-1">
              {comment.length} / 1000 characters
            </p>
          </div>

          <div className="bg-gray-50 p-5 rounded-lg border border-gray-100 flex gap-4 items-center">
            <div className="w-8 h-8 rounded-lg bg-trust-green/10 flex items-center justify-center text-trust-green shrink-0">
              <ShieldCheck size={18} />
            </div>
            <p className="text-[10px] font-black text-trust-blue uppercase tracking-widest leading-loose">
              Mutual Reveal Logic: Review is cryptographically locked until both
              parties contribute.
            </p>
          </div>

          <div className="flex gap-4">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-4 rounded-lg font-black text-trust-blue hover:bg-gray-50 transition-colors uppercase text-xs tracking-widest"
            >
              Skip
            </button>
            <button
              onClick={() => onSubmit({ rating, comment })}
              disabled={isLoading || rating === 0}
              className="flex-1 bg-trust-green text-white px-6 py-4 rounded-lg font-black shadow-lg shadow-trust-green/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 uppercase text-xs tracking-widest disabled:bg-gray-200"
            >
              {isLoading ? "Encrypting..." : "Registry Review"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
