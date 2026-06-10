import { Star } from 'lucide-react';
import { useState } from 'react';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { rating: number; comment: string }) => void;
  isLoading: boolean;
  targetName: string;
  role: 'Host' | 'Participant';
}

export default function ReviewModal({ isOpen, onClose, onSubmit, isLoading, targetName, role }: ReviewModalProps) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-8 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-foreground tracking-tight">Review your {role}</h2>
            <p className="text-sm text-trust-blue font-medium">How was your experience with <span className="text-trust-green font-bold">{targetName}</span>?</p>
          </div>

          <div className="flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(star)}
                className="p-1 transition-transform hover:scale-110 active:scale-95"
              >
                <Star 
                  size={40} 
                  className={`transition-colors ${
                    star <= (hoverRating || rating) 
                      ? 'fill-amber-400 text-amber-400' 
                      : 'text-gray-200'
                  }`} 
                />
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <label className="block text-sm font-bold text-foreground">Write a comment (Optional)</label>
            <textarea
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={`Share what you liked about ${targetName}'s contribution to the activity...`}
              className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-trust-green/20 focus:border-trust-green transition-all resize-none text-sm leading-relaxed"
            />
          </div>

          <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 flex gap-3 text-trust-blue">
             <div className="w-5 h-5 rounded-full bg-trust-green/10 flex items-center justify-center text-trust-green shrink-0">
               <span className="text-[10px] font-bold">!</span>
             </div>
             <p className="text-[11px] font-medium leading-relaxed italic">
               Review Lock: Your review will remain hidden until {targetName} also submits theirs, or 48 hours pass.
             </p>
          </div>

          <div className="flex gap-4">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-4 rounded-2xl font-bold text-trust-blue hover:bg-gray-50 transition-colors"
            >
              Skip
            </button>
            <button
              onClick={() => onSubmit({ rating, comment })}
              disabled={isLoading || rating === 0}
              className="flex-1 bg-trust-green text-white px-6 py-4 rounded-2xl font-bold shadow-lg shadow-trust-green/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:bg-gray-300"
            >
              {isLoading ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
