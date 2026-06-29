export interface Group {
  id: string;
  name: string;
  description: string | null;
  avatar_url: string | null;
  owner_id: string | null;
  is_private: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  user_role?: "OWNER" | "ADMIN" | "MEMBER";
}

export type GroupRole = "OWNER" | "ADMIN" | "MEMBER";

export interface GroupMember {
  user_id: string;
  display_name: string;
  username: string;
  profile_photo_url: string | null;
  reliability_score: number;
  role: GroupRole;
  joined_at: string;
}

export interface GroupDetails {
  group: Group;
  members: GroupMember[];
  userMembership: {
    group_id: string;
    user_id: string;
    role: GroupRole;
    joined_at: string;
  } | null;
  chatRoomId: string;
}

export interface CreateGroupDTO {
  name: string;
  description?: string;
  avatar_url?: string;
  is_private?: boolean;
}
