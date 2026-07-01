import api from "./api";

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

export interface DatingMatch {
  id: string;
  sender_id: string;
  receiver_id: string;
  status:
    | "PENDING"
    | "ACCEPTED"
    | "REJECTED"
    | "COMMITTED"
    | "COMPLETED"
    | "CANCELLED";
  is_mystery: boolean;
  scheduled_at?: string;
  venue_name?: string;
  created_at: string;
  updated_at: string;
  partner?: {
    id: string;
    username: string;
    display_name: string;
    reliability_score: number;
    identity_tier: number;
    bio?: string;
    gender?: string;
    min_required_rs: number;
  };
}

export const getDatingProfile = async (): Promise<DatingProfile | null> => {
  try {
    const res = await api.get("/dating/profile");
    return res.data.profile;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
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

export interface DatingChatMessage {
  id: string;
  room_id: string;
  user_id: string;
  content: string;
  message_type: "text" | "image";
  attachment_url?: string;
  display_name?: string;
  username?: string;
  profile_photo_url?: string;
  read_status?: "DELIVERED" | "SEEN";
  created_at: string;
}

export interface DatingChatRoomSummary {
  room_id: string;
  match_id: string;
  match_status: string;
  partner: {
    id: string;
    username: string;
    display_name: string;
    profile_photo_url?: string;
    reliability_score: number;
    identity_tier: number;
  };
  latest_message?: DatingChatMessage;
  unread_count: number;
}

export const initDatingChatRoom = async (matchId: string): Promise<string> => {
  const res = await api.post(`/dating/matches/${matchId}/chat`);
  return res.data.roomId;
};

export const listDatingChatRooms = async (): Promise<
  DatingChatRoomSummary[]
> => {
  const res = await api.get("/dating/chat/rooms");
  return res.data.rooms || [];
};

export const getDatingMessages = async (
  roomId: string,
  limit = 20,
  before?: string,
): Promise<DatingChatMessage[]> => {
  const res = await api.get(`/dating/chat/rooms/${roomId}/messages`, {
    params: { limit, before },
  });
  return res.data.messages || [];
};

export const sendDatingMessage = async (
  roomId: string,
  content: string,
  message_type: "text" | "image" = "text",
  attachment_url?: string,
): Promise<DatingChatMessage> => {
  const res = await api.post(`/dating/chat/rooms/${roomId}/messages`, {
    content,
    message_type,
    attachment_url,
  });
  return res.data.message;
};

export const markDatingChatSeen = async (roomId: string): Promise<void> => {
  await api.post(`/dating/chat/rooms/${roomId}/seen`);
};

export const getDatingUnreadCount = async (): Promise<number> => {
  const res = await api.get("/dating/chat/unread-count");
  return res.data.unreadCount || 0;
};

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

export interface UserEmergencyContact {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  relationship: string;
  created_at: string;
}

export const addEmergencyContact = async (data: { name: string; phone: string; relationship: string }): Promise<UserEmergencyContact> => {
  const res = await api.post('/dating/safety/emergency-contacts', data);
  return res.data.contact;
};

export const listEmergencyContacts = async (): Promise<UserEmergencyContact[]> => {
  const res = await api.get('/dating/safety/emergency-contacts');
  return res.data.contacts;
};

export const deleteEmergencyContact = async (id: string): Promise<void> => {
  await api.delete(`/dating/safety/emergency-contacts/${id}`);
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const triggerSos = async (data: { challenge_id?: string; latitude?: number; longitude?: number; reason?: string }): Promise<any> => {
  const res = await api.post('/dating/safety/sos', data);
  return res.data;
};

export const submitChallengeRating = async (
  challengeId: string,
  data: { ratee_id: string; safety_rating: number; trust_rating: number; comments?: string },
// eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<any> => {
  const res = await api.post(`/dating/safety/challenges/${challengeId}/rate`, data);
  return res.data.rating;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const cancelChallenge = async (challengeId: string, reason: string): Promise<any> => {
  const res = await api.post(`/dating/safety/challenges/${challengeId}/cancel`, { reason });
  return res.data;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const blockUser = async (blockedUserId: string): Promise<any> => {
  const res = await api.post('/user/block', { blocked_user_id: blockedUserId });
  return res.data;
};

export const reportUser = async (data: {
  reported_user_id: string;
  category: 'HARASSMENT' | 'SPAM' | 'SAFETY' | 'NO_SHOW' | 'OTHER';
  reason: string;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
}): Promise<any> => {
  const res = await api.post('/user/report', data);
  return res.data;
};



