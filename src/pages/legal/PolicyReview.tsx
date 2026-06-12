import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Check, ShieldCheck, AlertCircle } from 'lucide-react';
import clsx from 'clsx';

interface Policy {
  id: string;
  slug: string;
  title: string;
  version: string;
  content: string;
  policy_scope: string;
}

const PolicyReview: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [agreedIds, setAgreedIds] = useState<Set<string>>(new Set());

  const { data: policies, isLoading } = useQuery<Policy[]>({
    queryKey: ['policies', 'active'],
    queryFn: async () => {
      const response = await api.get('/legal/active');
      return response.data;
    },
  });

  const recordAgreements = useMutation({
    mutationFn: async (policyIds: string[]) => {
      await api.post('/legal/me/agreements', { policyIds });
    },
    onSuccess: () => {
      // Invalidate user data to update needs_consent flag
      queryClient.invalidateQueries({ queryKey: ['me'] });
      navigate('/');
    },
  });

  const requiredPolicies = policies?.filter(p => p.policy_scope === 'GLOBAL_REQUIRED') || [];

  const handleToggleAgreement = (id: string) => {
    const newSet = new Set(agreedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setAgreedIds(newSet);
  };

  const allRequiredAccepted = requiredPolicies.every(p => agreedIds.has(p.id));

  const handleContinue = () => {
    if (allRequiredAccepted) {
      recordAgreements.mutate(Array.from(agreedIds));
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-trust-green"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-trust-green/10 rounded-full mb-4">
            <ShieldCheck className="text-trust-green" size={32} />
          </div>
          <h1 className="text-3xl font-black text-foreground tracking-tight uppercase">Policy Review</h1>
          <p className="mt-2 text-sm text-trust-blue font-bold uppercase tracking-widest opacity-60">
            Please review and accept our updated terms to continue
          </p>
        </div>

        <div className="space-y-6">
          {requiredPolicies.map((policy) => (
            <div key={policy.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-6">
                <div className="flex items-start space-x-4">
                  <button
                    onClick={() => handleToggleAgreement(policy.id)}
                    className={clsx(
                      "mt-1 w-6 h-6 rounded border-2 flex items-center justify-center transition-colors",
                      agreedIds.has(policy.id) 
                        ? "bg-trust-green border-trust-green text-white" 
                        : "border-gray-200 hover:border-trust-green"
                    )}
                  >
                    {agreedIds.has(policy.id) && <Check size={16} strokeWidth={4} />}
                  </button>
                  <div className="flex-1">
                    <h3 className="text-lg font-black text-foreground uppercase tracking-tight">{policy.title}</h3>
                    <p className="text-xs text-trust-blue font-bold opacity-40 mb-4">VERSION {policy.version}</p>
                    
                    <div className="bg-gray-50 rounded-lg p-4 max-h-48 overflow-y-auto text-sm text-gray-600 leading-relaxed whitespace-pre-wrap border border-gray-100">
                      {policy.content}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {!allRequiredAccepted && (
            <div className="flex items-center space-x-2 text-amber-600 bg-amber-50 p-4 rounded-lg border border-amber-100">
              <AlertCircle size={20} />
              <p className="text-sm font-medium">Please accept all required documents to proceed.</p>
            </div>
          )}

          <button
            onClick={handleContinue}
            disabled={!allRequiredAccepted || recordAgreements.isPending}
            className={clsx(
              "w-full py-4 rounded-xl font-black uppercase tracking-widest text-sm transition-all shadow-md",
              allRequiredAccepted && !recordAgreements.isPending
                ? "bg-trust-green text-white hover:bg-trust-green/90 hover:scale-[1.01]"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            )}
          >
            {recordAgreements.isPending ? "Saving..." : "Accept & Continue"}
          </button>
        </div>

        <p className="mt-8 text-center text-xs text-gray-400">
          By clicking "Accept & Continue", you agree to the selected documents. 
          These policies ensure the safety and reliability of our community.
        </p>
      </div>
    </div>
  );
};

export default PolicyReview;
