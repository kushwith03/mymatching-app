import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { useTrustOutcomes } from "@/features/trust/hooks/useTrustInsights";
import ReviewPrompt from "@/features/activities/ReviewPrompt";
import TrustDashboardSkeleton from "./components/TrustDashboardSkeleton";
import { useMemo } from "react";

import TrustScoreCard from "./components/TrustScoreCard";
import VerificationCenter from "./components/VerificationCenter";
import ReliabilityStats from "./components/ReliabilityStats";
import MarketplaceRecord from "./components/MarketplaceRecord";

const MOUNT_TIME = Date.now();

export default function TrustDashboard() {
  const { data: trustData, isLoading: isTrustLoading } = useQuery({
    queryKey: ["trust-profile"],
    queryFn: async () => {
      const { data } = await api.get("/trust/me");
      return data.profile;
    },
  });

  const { data: outcomesData } = useTrustOutcomes();

  const placeholders = useMemo(() => {
    return [
      {
        id: "p1",
        activity_title: "Hike at Peak",
        outcome: "ATTENDED",
        created_at: new Date(MOUNT_TIME - 86400000 * 5).toISOString(),
        points: 10,
      },
      {
        id: "p2",
        activity_title: "Evening Badminton",
        outcome: "ATTENDED",
        created_at: new Date(MOUNT_TIME - 86400000 * 12).toISOString(),
        points: 10,
      },
    ];
  }, []);

  if (isTrustLoading) return <TrustDashboardSkeleton />;

  const {
    reliability_score,
    identity_tier,
    completed_activities_count,
    host_rating,
    phone_number,
  } = trustData;
  const scoreBase = Math.round(reliability_score * 200); // Normalize 5.0 to 1000

  const displayOutcomes =
    outcomesData?.length > 0 ? outcomesData : placeholders;

  return (
    <div className="w-full min-h-full bg-[#F9FAFB] p-4 lg:p-10">
      {/* 1. Page Header */}
      <div className="mb-6 lg:mb-10">
        <h1 className="text-xl lg:text-2xl font-bold text-gray-900 tracking-tight">
          Trust & Reputation
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Your fulfillment history and verification status.
        </p>
      </div>

      <div className="space-y-6 lg:space-y-8 max-w-[1400px] mx-auto">
        <ReviewPrompt />

        {/* Top Grid: Primary Trust Card & Verification Center */}
        <div className="grid grid-cols-12 gap-6 lg:gap-8">
          <TrustScoreCard scoreBase={scoreBase} />
          <VerificationCenter
            identityTier={identity_tier}
            hasPhoneNumber={!!phone_number}
          />
        </div>

        {/* Activity Reliability Stats */}
        <ReliabilityStats
          completedActivitiesCount={completed_activities_count}
          hostRating={host_rating}
        />

        {/* Marketplace Record */}
        <MarketplaceRecord outcomes={displayOutcomes} />
      </div>
    </div>
  );
}
