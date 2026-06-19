import { useNavigate } from 'react-router-dom';
import { useJoinClub, useCreateClub, useCreateClubPost, useApproveClubMember, CreateClubPayload } from '@/hooks/useClubs';

export function useJoinClubFlow() {
  const navigate = useNavigate();
  const joinMutation = useJoinClub();

  const handleJoin = async (clubId: string, isLoggedIn: boolean) => {
    if (!isLoggedIn) {
      navigate('/auth/login');
      return;
    }
    try {
      await joinMutation.mutateAsync(clubId);
    } catch (error) {
      console.error('Failed to join club:', error);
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
      console.error('Failed to create club:', error);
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
      await createPost.mutateAsync({ clubId, payload: { content, is_announcement: isAnnouncement } });
      return true;
    } catch (err) {
      console.error('Failed to post', err);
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
      console.error('Failed to approve:', err);
    }
  };

  return { handleApprove, isPending: approveMutation.isPending };
}
