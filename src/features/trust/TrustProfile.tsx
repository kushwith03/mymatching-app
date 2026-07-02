import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useTrustProfile } from "@/features/trust/hooks/useTrustProfile";
import { useTrustOutcomes } from "@/features/trust/hooks/useTrustInsights";
import { ShieldCheck, ChevronLeft } from "lucide-react";
import ReportUserModal from "@/components/trust/ReportUserModal";
import ProfileTrustHeader from "./components/ProfileTrustHeader";
import TrustPortfolio from "./components/TrustPortfolio";
import ProfilePerformanceStats from "./components/ProfilePerformanceStats";
import ReliabilityScoreCard from "./components/ReliabilityScoreCard";
import TrustEndorsements from "./components/TrustEndorsements";
import GamificationBanner from "./components/GamificationBanner";
import TrustProfileSkeleton from "./components/TrustProfileSkeleton";

export default function TrustProfile() {
  const { username } = useParams<{ username: string }>();
  const {
    data: profile,
    isLoading,
    error,
  } = useTrustProfile(username, "username");
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  useTrustOutcomes(profile?.id);

  if (isLoading) return <TrustProfileSkeleton />;

  if (error || !profile)
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-canvas p-12">
        <div className="text-center space-y-6 max-w-md">
          <div className="w-20 h-20 bg-surface rounded-full flex items-center justify-center mx-auto text-text-secondary shadow-elevation-1">
            <ShieldCheck size={40} />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-text-primary tracking-tight uppercase">
              Profile Not Found
            </h1>
            <p className="text-text-secondary font-medium leading-relaxed">
              The requested trust profile could not be located in our registry.
            </p>
          </div>
          <Link
            to="/"
            className="inline-block bg-primary text-surface px-8 py-3 rounded-md font-bold uppercase tracking-widest text-xs shadow-elevation-1 hover:bg-primary-hover transition-colors"
          >
            Back to Explore
          </Link>
        </div>
      </div>
    );

  const joinDate = new Date(profile.created_at).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
  const scoreBase = Math.round(profile.reliability_score * 200);

  return (
    <div className="w-full min-h-screen bg-canvas overflow-y-auto custom-scrollbar">
      <div className="max-w-[1000px] mx-auto p-4 lg:p-8 space-y-8 pb-24 lg:pb-12">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-text-secondary hover:text-primary transition-colors group px-2"
        >
          <ChevronLeft
            size={18}
            className="group-hover:-translate-x-0.5 transition-transform"
          />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">
            Explore
          </span>
        </Link>

        <ProfileTrustHeader profile={profile} joinDate={joinDate} />

        <GamificationBanner userId={profile.id} />

        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8">
          <div className="order-1 lg:col-span-7 space-y-6 lg:space-y-8">
            <TrustPortfolio phoneVerified={!!profile.phone_number} />
            <ProfilePerformanceStats />
          </div>
          <ReliabilityScoreCard
            scoreBase={scoreBase}
            userId={profile.id}
            onReportClick={() => setIsReportModalOpen(true)}
          />
        </div>

        <TrustEndorsements />
      </div>

      <ReportUserModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        reportedUserId={profile.id}
        reportedUserName={profile.display_name}
      />
    </div>
  );
}
