import api from "@/lib/api";

export type ChallengeCategory =
  | "COFFEE"
  | "LUNCH"
  | "DINNER"
  | "MOVIE"
  | "WALK"
  | "STUDY"
  | "GAMING"
  | "MUSEUM"
  | "CAFE_WORK"
  | "RANDOM";

export type RevealStage = "BLUR_20" | "BLUR_50" | "REVEAL_100";

export interface MysteryChallenge {
  id: string;
  match_id: string;
  title: string;
  curator_notes: string | null;
  total_stages: number;
  current_stage: number;
  is_completed: boolean;
  created_at: string;
  category: ChallengeCategory;
  sender_accepted: boolean;
  receiver_accepted: boolean;
  status:
    | "INVITATION_PENDING"
    | "ACTIVE"
    | "IN_PROGRESS"
    | "DECLINED"
    | "COMPLETED"
    | "CANCELLED"
    | "EMERGENCY_CANCELLED";
  expires_at: string | null;
  reveal_stage?: RevealStage;
  venue_confirmed_at?: string | null;
  venue_lat?: number | null;
  venue_lng?: number | null;
  venue_name?: string | null;
  scheduled_at?: string | null;
  sender_arrived_at?: string | null;
  receiver_arrived_at?: string | null;
  sender_is_late?: boolean;
  receiver_is_late?: boolean;
  started_at?: string | null;
  completed_at?: string | null;
}


export interface MysteryInvitation extends MysteryChallenge {
  sender_id: string;
  receiver_id: string;
  sender_name?: string;
  sender_rs?: number;
  receiver_name?: string;
  receiver_rs?: number;
}

export const initiateMysteryChallenge = async (data: {
  category: ChallengeCategory;
  latitude: number;
  longitude: number;
  min_age_preference?: number;
  max_age_preference?: number;
  max_distance_km?: number;
  min_required_rs?: number;
}): Promise<MysteryChallenge> => {
  const res = await api.post("/dating/mystery/initiate", data);
  return res.data.challenge;
};

export const respondToMysteryChallenge = async (
  challengeId: string,
  action: "ACCEPT" | "DECLINE",
): Promise<MysteryChallenge> => {
  const res = await api.post(`/dating/mystery/${challengeId}/respond`, {
    action,
  });
  return res.data.challenge;
};

export const getMysteryInvitations = async (): Promise<MysteryInvitation[]> => {
  const res = await api.get("/dating/mystery/invitations");
  return res.data.invitations || [];
};

export const getMysteryHistory = async (): Promise<MysteryInvitation[]> => {
  const res = await api.get("/dating/mystery/history");
  return res.data.history || [];
};

export const confirmMysteryVenue = async (
  challengeId: string,
): Promise<MysteryChallenge> => {
  const res = await api.post(`/dating/mystery/${challengeId}/confirm-venue`);
  return res.data.challenge;
};

export const getPartnerPhotoReveal = async (
  challengeId: string,
): Promise<{
  partner_name: string;
  photo_url: string | null;
  reveal_stage: RevealStage;
  venue_confirmed_at: string | null;
}> => {
  const res = await api.get(`/dating/mystery/${challengeId}/partner-photo`);
  return res.data;
};

export const simulateGpsCheckIn = async (
  challengeId: string,
): Promise<MysteryChallenge> => {
  const res = await api.post(`/dating/mystery/${challengeId}/simulate-checkin`);
  return res.data.challenge;
};

export const setMysteryMeetingPoint = async (
  challengeId: string,
  data: { venue_name: string; venue_lat: number; venue_lng: number; scheduled_at?: string },
): Promise<MysteryChallenge> => {
  const res = await api.post(`/dating/mystery/${challengeId}/meeting-point`, data);
  return res.data.challenge;
};

export const performMysteryGpsCheckIn = async (
  challengeId: string,
  latitude: number,
  longitude: number,
): Promise<{ challenge: MysteryChallenge; distanceMeters: number }> => {
  const res = await api.post(`/dating/mystery/${challengeId}/gps-checkin`, { latitude, longitude });
  return res.data;
};

export const completeMysteryChallenge = async (
  challengeId: string,
): Promise<MysteryChallenge> => {
  const res = await api.post(`/dating/mystery/${challengeId}/complete`);
  return res.data.challenge;
};
