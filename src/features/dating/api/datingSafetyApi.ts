import api from "@/lib/api";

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

export const triggerSos = async (data: { challenge_id?: string; latitude?: number; longitude?: number; reason?: string }): Promise<any> => {
  const res = await api.post('/dating/safety/sos', data);
  return res.data;
};

export const submitChallengeRating = async (
  challengeId: string,
  data: { ratee_id: string; safety_rating: number; trust_rating: number; comments?: string },
): Promise<any> => {
  const res = await api.post(`/dating/safety/challenges/${challengeId}/rate`, data);
  return res.data.rating;
};

export const cancelChallenge = async (challengeId: string, reason: string): Promise<any> => {
  const res = await api.post(`/dating/safety/challenges/${challengeId}/cancel`, { reason });
  return res.data;
};

export const blockUser = async (blockedUserId: string): Promise<any> => {
  const res = await api.post('/user/block', { blocked_user_id: blockedUserId });
  return res.data;
};

export const reportUser = async (data: {
  reported_user_id: string;
  category: 'HARASSMENT' | 'SPAM' | 'SAFETY' | 'NO_SHOW' | 'OTHER';
  reason: string;
}): Promise<any> => {
  const res = await api.post('/user/report', data);
  return res.data;
};
