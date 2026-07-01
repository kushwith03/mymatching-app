import { useState } from "react";
import { useParams } from "react-router-dom";
import { useClub } from "@/hooks/useClubs";
import { useJoinClubFlow } from "@/hooks/useClubFlows";
import { useAuthStore } from "@/store/authStore";
import { Users, Shield, Calendar, MessageSquare } from "lucide-react";
import ClubFeed from "./components/ClubFeed";
import ClubMembers from "./components/ClubMembers";
import ClubProfileHeader from "./components/ClubProfileHeader";

export default function ClubProfile() {
  const { idOrSlug } = useParams<{ idOrSlug: string }>();
  const { user } = useAuthStore();

  const { data: club, isLoading } = useClub(idOrSlug as string);
  const { handleJoin, isPending: isJoinPending } = useJoinClubFlow();

  const [activeTab, setActiveTab] = useState<
    "feed" | "activities" | "members" | "about"
  >("feed");

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin w-8 h-8 border-4 border-[#064E3B] border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!club) {
    return <div className="text-center py-20">Club not found.</div>;
  }

  return (
    <div className="min-h-full bg-canvas pb-24">
      <ClubProfileHeader
        club={club}
        handleJoin={() => handleJoin(club.id, !!user)}
        isJoinPending={isJoinPending}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-b border-gray-200 mb-8 overflow-x-auto custom-scrollbar">
          <nav className="flex space-x-8 min-w-max px-2">
            {[
              { id: "feed", label: "Feed", icon: MessageSquare },
              { id: "activities", label: "Activities", icon: Calendar },
              { id: "members", label: "Members", icon: Users },
              { id: "about", label: "About", icon: Shield },
            ].map((tab) => (
              <button
                key={tab.id}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                onClick={() => setActiveTab(tab.id as any)}
                className={`
                  whitespace-nowrap py-4 px-1 border-b-2 font-bold text-sm flex items-center gap-2 transition-colors
                  ${
                    activeTab === tab.id
                      ? "border-[#064E3B] text-[#064E3B]"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }
                `}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-3xl border border-gray-200/80 p-6 sm:p-8 min-h-[400px]">
          {activeTab === "feed" && (
            <ClubFeed clubId={club.id} isPrivate={club.is_private} />
          )}
          {activeTab === "activities" && (
            <div className="text-center py-10 text-gray-500">
              Activities feed coming soon.
            </div>
          )}
          {activeTab === "members" && <ClubMembers clubId={club.id} />}
          {activeTab === "about" && (
            <div className="space-y-8 max-w-3xl">
              <section>
                <h3 className="text-lg font-bold text-gray-900 mb-3">
                  About Us
                </h3>
                <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                  {club.description}
                </p>
              </section>
              {club.rules && (
                <section>
                  <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <Shield size={18} className="text-[#064E3B]" />
                    Club Rules
                  </h3>
                  <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
                    <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                      {club.rules}
                    </p>
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
