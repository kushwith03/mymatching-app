import {
  Shield,
  MapPin,
  Tag,
  Users,
  ArrowLeft,
  MoreVertical,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ClubProfileHeaderProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  club: any;
  handleJoin: () => void;
  isJoinPending: boolean;
}

export default function ClubProfileHeader({
  club,
  handleJoin,
  isJoinPending,
}: ClubProfileHeaderProps) {
  const navigate = useNavigate();

  return (
    <>
      {/* Header / Cover */}
      <div className="relative h-64 md:h-80 w-full bg-gray-200">
        {club.cover_image_url ? (
          <img
            src={club.cover_image_url}
            alt=""
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-gray-200 to-gray-300" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Top actions */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
          <button
            onClick={() => navigate("/clubs")}
            className="w-10 h-10 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-all"
          >
            <ArrowLeft size={20} />
          </button>
          <button className="w-10 h-10 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-all">
            <MoreVertical size={20} />
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative -mt-16 sm:-mt-24 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 sm:gap-6">
            {/* Logo */}
            <div className="shrink-0 relative">
              {club.logo_url ? (
                <img
                  src={club.logo_url}
                  alt={club.name}
                  className="w-32 h-32 rounded-2xl border-4 border-white shadow-md bg-white object-cover"
                />
              ) : (
                <div className="w-32 h-32 rounded-2xl border-4 border-white shadow-md bg-[#064E3B] flex items-center justify-center text-white text-5xl font-bold">
                  {club.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              {club.is_private && (
                <div className="absolute -top-2 -right-2 bg-black text-white px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm border-2 border-white">
                  <Shield size={12} />
                  Private
                </div>
              )}
            </div>

            {/* Title & Stats */}
            <div className="flex-1 pb-2">
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">
                {club.name}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-gray-600 mt-2">
                <span className="flex items-center gap-1.5 bg-gray-100 px-2.5 py-1 rounded-lg">
                  <Tag size={14} className="text-gray-400" />
                  {club.category}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} className="text-gray-400" />
                  {club.city}
                </span>
                <span className="flex items-center gap-1.5">
                  <Users size={14} className="text-gray-400" />
                  {club.member_count || 1} members
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pb-2 sm:w-auto w-full">
              <button
                onClick={handleJoin}
                disabled={isJoinPending}
                className="w-full sm:w-auto px-6 py-2.5 bg-[#064E3B] text-white font-bold rounded-xl shadow-sm hover:bg-[#043427] transition-all disabled:opacity-50 flex items-center justify-center"
              >
                {isJoinPending ? "Joining..." : "Join Club"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
