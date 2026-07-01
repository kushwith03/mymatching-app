import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Shield, Users, Check, ArrowRight } from "lucide-react";
import { useJoinClubFlow } from "@/hooks/useClubFlows";

interface ClubCardProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  club: any;
  isMember: boolean;
  isLoggedIn: boolean;
}

export default function ClubCard({
  club,
  isMember,
  isLoggedIn,
}: ClubCardProps) {
  const navigate = useNavigate();
  const { handleJoin, isPending } = useJoinClubFlow();

  const onJoinClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await handleJoin(club.id, isLoggedIn);
  };

  return (
    <div
      onClick={() => navigate(`/clubs/${club.slug || club.id}`)}
      className="bg-white border border-gray-200/80 rounded-2xl shadow-sm hover:shadow-md hover:border-gray-300 transition-all duration-200 cursor-pointer flex flex-col group relative overflow-hidden"
    >
      {/* Cover Image Background */}
      <div className="h-24 w-full bg-gray-100 relative">
        {club.cover_image_url ? (
          <img
            src={club.cover_image_url}
            alt=""
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-gray-100 to-gray-200" />
        )}
        {club.is_private && (
          <span className="absolute top-2 right-2 bg-black/50 text-white px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 backdrop-blur-sm">
            <Shield size={10} /> Private
          </span>
        )}
      </div>

      <div className="p-6 pt-0 relative flex-1 flex flex-col">
        {/* Logo Overlay */}
        <div className="flex items-end justify-between mb-3 -mt-8 relative z-10">
          {club.logo_url ? (
            <img
              src={club.logo_url}
              alt={club.name}
              className="w-16 h-16 rounded-xl object-cover border-4 border-white shadow-sm bg-white"
            />
          ) : (
            <div className="w-16 h-16 rounded-xl border-4 border-white shadow-sm bg-[#064E3B] flex items-center justify-center text-white font-bold text-2xl">
              {club.name.slice(0, 2).toUpperCase()}
            </div>
          )}
        </div>

        <div>
          <h3 className="font-bold text-gray-900 text-lg group-hover:text-[#064E3B] transition-colors leading-tight line-clamp-1">
            {club.name}
          </h3>
          <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
            <span className="flex items-center gap-1">
              <Users size={12} />
              {club.member_count || 1} members
            </span>
            <span className="px-1.5 py-0.5 bg-gray-100 rounded-full font-medium">
              {club.category}
            </span>
            <span>{club.city}</span>
          </div>
        </div>

        <p className="text-gray-600 text-sm mt-4 mb-6 flex-1 line-clamp-2">
          {club.description || "No description provided."}
        </p>

        {/* Card Action Buttons */}
        <div className="flex gap-2">
          {isMember ? (
            <button
              disabled
              className="flex-1 py-2 px-3 bg-gray-100 text-gray-600 font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 opacity-70"
            >
              <Check size={12} />
              <span>Joined</span>
            </button>
          ) : (
            <button
              onClick={onJoinClick}
              disabled={isPending}
              className="flex-1 py-2 px-3 bg-[#064E3B] text-white font-semibold rounded-xl text-xs hover:bg-[#043427] transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              {club.is_private ? "Request to Join" : "Join Club"}
            </button>
          )}
          <Link
            to={`/clubs/${club.slug || club.id}`}
            onClick={(e) => e.stopPropagation()}
            className={`flex-1 py-2 px-3 border border-[#064E3B] text-[#064E3B] font-semibold rounded-xl text-xs hover:bg-[#064E3B]/5 transition-all flex items-center justify-center gap-1.5`}
          >
            <span>View Club</span>
            <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </div>
  );
}
