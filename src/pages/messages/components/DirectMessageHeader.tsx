import { Link } from "react-router-dom";
import { ChevronLeft, User, Phone, Video } from "lucide-react";
import { useState } from "react";

interface DirectMessageHeaderProps {
  otherUserName: string;
  otherUserUsername?: string;
  otherUserAvatar?: string | null;
}

export default function DirectMessageHeader({
  otherUserName,
  otherUserUsername,
  otherUserAvatar,
}: DirectMessageHeaderProps) {
  const [showToast, setShowToast] = useState(false);

  const handleCallClick = () => {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <>
      {/* Toast Popup */}
      {showToast && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 bg-[#064E3B] text-white px-6 py-3 rounded-full shadow-lg text-sm font-medium animate-in fade-in slide-in-from-top-4">
          Our developers are working on it, it will be available soon
        </div>
      )}

      <header className="px-6 py-4 bg-white border-b border-[#E5E7EB] flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <Link
            to="/messages"
            className="lg:hidden p-2 text-gray-400 hover:text-gray-900 transition-colors bg-gray-50 rounded-full"
          >
            <ChevronLeft size={20} />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to={otherUserUsername ? `/profile/${otherUserUsername}` : "#"}
              className="w-10 h-10 rounded-full bg-[#F8F9FF] border border-gray-200 overflow-hidden flex items-center justify-center text-[#064E3B] hover:opacity-80 transition-opacity"
            >
              {otherUserAvatar ? (
                <img src={otherUserAvatar} alt={otherUserName} className="w-full h-full object-cover" />
              ) : (
                <User size={20} />
              )}
            </Link>
            <div>
              <Link
                to={otherUserUsername ? `/profile/${otherUserUsername}` : "#"}
                className="text-lg font-bold text-gray-900 leading-tight hover:underline"
              >
                {otherUserName}
              </Link>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCallClick}
            className="p-2 text-gray-400 hover:text-[#064E3B] hover:bg-green-50 transition-colors rounded-full"
          >
            <Phone size={20} />
          </button>
          <button
            onClick={handleCallClick}
            className="p-2 text-gray-400 hover:text-[#064E3B] hover:bg-green-50 transition-colors rounded-full"
          >
            <Video size={20} />
          </button>
        </div>
      </header>
    </>
  );
}
