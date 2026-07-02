import api from "@/lib/api";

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
