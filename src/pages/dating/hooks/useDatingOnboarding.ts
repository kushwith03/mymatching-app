import { useState } from 'react';
import { createDatingProfile } from '@/lib/datingApi';
import api from '@/lib/api';
import { useQueryClient } from '@tanstack/react-query';

import { useUser } from '@/hooks/useUser';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function useDatingOnboarding(onSuccess: (profile: any) => void) {
  const { data: serverUser, refetch } = useUser();
  const queryClient = useQueryClient();

  const [bio, setBio] = useState('');
  const [gender, setGender] = useState<'MALE' | 'FEMALE' | 'NON_BINARY' | 'OTHER'>('MALE');
  const [interestedIn, setInterestedIn] = useState<('MALE' | 'FEMALE' | 'NON_BINARY' | 'OTHER')[]>(['FEMALE']);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [guidelinesAccepted, setGuidelinesAccepted] = useState(false);
  const [verifyingSelfie, setVerifyingSelfie] = useState(false);

  const phoneVerified = !!serverUser?.phone_number || !!serverUser?.verifications_status?.phone_verified;
  const selfieVerified = !!serverUser?.verifications_status?.selfie_verified || !!serverUser?.verification_details?.status;
  const ageVerified = (!!serverUser?.verifications_status?.age_verified && serverUser?.verifications_status?.age_verified) || ageConfirmed;

  const canCreateProfile = phoneVerified && selfieVerified && ageVerified && guidelinesAccepted;

  const handleVerifySelfie = async () => {
    setVerifyingSelfie(true);
    try {
      await api.post('/auth/verify-identity/selfie');
      await refetch();
    } catch (err) {
      console.error('Failed to verify selfie liveness', err);
    } finally {
      setVerifyingSelfie(false);
    }
  };

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canCreateProfile) return;
    setCreating(true);
    setError(null);
    try {
      const newProfile = await createDatingProfile({
        bio,
        gender,
        interested_in: interestedIn,
        min_age_preference: 18,
        max_age_preference: 50,
        max_distance_km: 25,
        is_mystery_opt_in: true,
        min_required_rs: 4.0,
        community_guidelines_accepted: guidelinesAccepted,
        age_confirmed: ageVerified,
      });
      queryClient.setQueryData(['dating-profile'], newProfile);
      onSuccess(newProfile);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(
        err.response?.data?.error || err.message || 'Failed to create dating profile'
      );
    } finally {
      setCreating(false);
    }
  };

  const toggleInterestedIn = (g: 'MALE' | 'FEMALE' | 'NON_BINARY' | 'OTHER') => {
    if (interestedIn.includes(g)) {
      if (interestedIn.length > 1) setInterestedIn(interestedIn.filter((item) => item !== g));
    } else {
      setInterestedIn([...interestedIn, g]);
    }
  };

  return {
    bio,
    setBio,
    gender,
    setGender,
    interestedIn,
    toggleInterestedIn,
    creating,
    error,
    ageConfirmed,
    setAgeConfirmed,
    guidelinesAccepted,
    setGuidelinesAccepted,
    verifyingSelfie,
    handleVerifySelfie,
    phoneVerified,
    selfieVerified,
    ageVerified,
    canCreateProfile,
    handleCreateProfile,
    user: serverUser,
  };
}
