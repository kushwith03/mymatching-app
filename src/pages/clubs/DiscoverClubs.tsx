import { useState } from "react";
import { useClubs, useMyClubs } from "@/hooks/useClubs";
import { Link } from "react-router-dom";
import { Search, Plus, Users } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import ClubCard from "./components/ClubCard";

export default function DiscoverClubs() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"explore" | "my-clubs">("explore");
  const { user } = useAuthStore();

  const { data: allClubsResponse, isLoading: isLoadingAll } =
    useClubs(searchQuery);
  const { data: myClubs, isLoading: isLoadingMy } = useMyClubs();

  const clubsToDisplay =
    activeTab === "explore" ? allClubsResponse?.clubs || [] : myClubs || [];
  const isLoading = activeTab === "explore" ? isLoadingAll : isLoadingMy;

  const isMember = (clubId: string) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return myClubs?.some((c: any) => c.id === clubId) ?? false;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Clubs & Squads</h1>
          <p className="text-gray-500 mt-1">
            Connect and coordinate activities with trusted interest communities.
          </p>
        </div>
        {user && (
          <Link
            to="/clubs/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#064E3B] text-white font-semibold rounded-xl hover:bg-[#043427] transition-all shadow-sm hover:shadow active:scale-95"
          >
            <Plus size={18} />
            <span>Create Club</span>
          </Link>
        )}
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-4 mb-6">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("explore")}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
              activeTab === "explore"
                ? "bg-[#064E3B]/10 text-[#064E3B]"
                : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            Explore Clubs
          </button>
          {user && (
            <button
              onClick={() => setActiveTab("my-clubs")}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
                activeTab === "my-clubs"
                  ? "bg-[#064E3B]/10 text-[#064E3B]"
                  : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              My Clubs
            </button>
          )}
        </div>

        <div className="relative w-full md:w-80">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search clubs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 focus:border-[#064E3B] text-sm"
          />
        </div>
      </div>

      {/* Main Content Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="animate-spin w-8 h-8 border-4 border-[#064E3B] border-t-transparent rounded-full" />
        </div>
      ) : clubsToDisplay && clubsToDisplay.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clubsToDisplay.map((club: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) => {
            const joined = isMember(club.id);
            return (
              <ClubCard
                key={club.id}
                club={club}
                isMember={joined}
                isLoggedIn={!!user}
              />
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-white border border-dashed border-gray-200 rounded-3xl">
          <Users size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-bold text-gray-900 mb-1">
            No clubs found
          </h3>
          <p className="text-gray-500 text-sm max-w-xs mx-auto mb-6">
            Try adjusting your search terms or explore other categories.
          </p>
          {user && (
            <Link
              to="/clubs/create"
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#064E3B] text-white font-semibold rounded-xl text-sm hover:bg-[#043427] transition-all"
            >
              <Plus size={16} />
              <span>Create First Club</span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}