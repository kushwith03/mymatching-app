import { useNavigate } from "react-router-dom";
import {
  useJoinClub,
  useCreateClub,
  useCreateClubPost,
  useApproveClubMember,
  CreateClubPayload,
} from "@/features/clubs/hooks/useClubs";
import { reportError } from "@/lib/errorReporting";

export function useJoinClubFlow() {
  const navigate = useNavigate();
  const joinMutation = useJoinClub();

  const handleJoin = async (clubId: string, isLoggedIn: boolean) => {
    if (!isLoggedIn) {
      navigate("/auth/login");
      return;
    }
    try {
      await joinMutation.mutateAsync(clubId);
    } catch (error) {
      reportError("Failed to join club:", error, { clubId });
    }
  };

  return { handleJoin, isPending: joinMutation.isPending };
}

export function useCreateClubFlow() {
  const navigate = useNavigate();
  const createMutation = useCreateClub();

  const handleCreate = async (payload: CreateClubPayload) => {
    try {
      const newClub = await createMutation.mutateAsync(payload);
      if (newClub && newClub.id) {
        navigate(`/clubs/${newClub.id}`);
      }
    } catch (error) {
      reportError("Failed to create club:", error, { payload });
      throw error;
    }
  };

  return { handleCreate, isPending: createMutation.isPending };
}

export function useCreatePostFlow(clubId: string) {
  const createPost = useCreateClubPost();

  const handleCreatePost = async (content: string, isAnnouncement: boolean) => {
    if (!content.trim()) return;
    try {
      await createPost.mutateAsync({
        clubId,
        payload: { content, is_announcement: isAnnouncement },
      });
      return true;
    } catch (err) {
      reportError("Failed to post", err, { clubId, isAnnouncement });
      return false;
    }
  };

  return { handleCreatePost, isPending: createPost.isPending };
}

export function useApproveMemberFlow() {
  const approveMutation = useApproveClubMember();

  const handleApprove = async (clubId: string, userId: string) => {
    try {
      await approveMutation.mutateAsync({ clubId, userId });
    } catch (err) {
      reportError("Failed to approve:", err, { clubId, userId });
    }
  };

  return { handleApprove, isPending: approveMutation.isPending };
}
