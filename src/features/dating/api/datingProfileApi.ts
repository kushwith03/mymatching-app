import api from "@/lib/api";
import { DatingMatch } from "./datingChatApi";

export interface DatingProfile {
  id: string;
  user_id: string;
  bio?: string;
  gender: "MALE" | "FEMALE" | "NON_BINARY" | "OTHER";
  interested_in: ("MALE" | "FEMALE" | "NON_BINARY" | "OTHER")[];
  min_age_preference: number;
  max_age_preference: number;
  max_distance_km: number;
  is_mystery_opt_in: boolean;
  min_required_rs: number;
  community_guidelines_accepted?: boolean;
  age_confirmed?: boolean;
  created_at: string;
  updated_at: string;
}

export interface CandidateProfile extends DatingProfile {
  username: string;
  display_name: string;
  reliability_score: number;
  identity_tier: number;
  distance_meters?: number;
}

export const getDatingProfile = async (): Promise<DatingProfile | null> => {
  try {
    const res = await api.get("/dating/profile");
    return res.data.profile;
  } catch (error: any) {
    if (error.response?.status === 404) return null;
    throw error;
  }
};

export const createDatingProfile = async (
  data: Partial<DatingProfile>,
): Promise<DatingProfile> => {
  const res = await api.post("/dating/profile", data);
  return res.data.profile;
};

export const updateDatingProfile = async (
  data: Partial<DatingProfile>,
): Promise<DatingProfile> => {
  const res = await api.put("/dating/profile", data);
  return res.data.profile;
};

export const discoverCandidates = async (params?: {
  latitude?: number;
  longitude?: number;
  limit?: number;
  offset?: number;
}): Promise<CandidateProfile[]> => {
  const res = await api.get("/dating/discovery", { params });
  return res.data.candidates || [];
};

export const swipeCandidate = async (
  target_user_id: string,
  action: "LIKE" | "PASS" | "SUPER_LIKE",
): Promise<{ isMutual: boolean; match?: DatingMatch }> => {
  const res = await api.post("/dating/swipe", { target_user_id, action });
  return res.data;
};

export const getDatingMatches = async (): Promise<DatingMatch[]> => {
  const res = await api.get("/dating/matches");
  return res.data.matches || [];
};
