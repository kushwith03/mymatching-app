import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listEmergencyContacts, addEmergencyContact, deleteEmergencyContact } from '@/features/dating/api/datingApi';
import { ShieldCheck, Loader2, Plus, Trash2 } from 'lucide-react';

interface EmergencyContactsSectionProps {
  isOpen: boolean;
  setErrorMsg: (msg: string | null) => void;
}

export const EmergencyContactsSection: React.FC<EmergencyContactsSectionProps> = ({ isOpen, setErrorMsg }) => {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState('');

  const { data: contacts, isLoading: loadingContacts } = useQuery({
    queryKey: ['emergencyContacts'],
    queryFn: listEmergencyContacts,
    enabled: isOpen,
  });

  const addMutation = useMutation({
    mutationFn: () => addEmergencyContact({ name, phone, relationship }),
    onSuccess: () => {
      setName('');
      setPhone('');
      setRelationship('');
      setErrorMsg(null);
      queryClient.invalidateQueries({ queryKey: ['emergencyContacts'] });
    },
    onError: (err: any) => {
      setErrorMsg(err.response?.data?.error || err.message || 'Failed to add contact');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteEmergencyContact(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emergencyContacts'] });
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-text-primary flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#064E3B]" />
          Trusted Emergency Contacts ({contacts?.length || 0}/3)
        </h4>
        <span className="text-[11px] text-text-secondary">Notified via SMS during alerts</span>
      </div>

      {loadingContacts ? (
        <div className="flex justify-center py-6">
          <Loader2 className="w-6 h-6 text-emerald-500 animate-spin" />
        </div>
      ) : contacts && contacts.length > 0 ? (
        <div className="space-y-2.5">
          {contacts.map((c) => (
            <div key={c.id} className="bg-surface shadow-sm border border-surface-dim rounded-xl p-3.5 flex justify-between items-center">
              <div>
                <h5 className="text-xs font-bold text-text-primary">{c.name}</h5>
                <p className="text-[11px] text-text-secondary font-mono">{c.phone} • <span className="text-emerald-400">{c.relationship}</span></p>
              </div>
              <button
                onClick={() => deleteMutation.mutate(c.id)}
                disabled={deleteMutation.isPending}
                className="text-text-secondary hover:text-red-600 p-1.5 rounded transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-text-secondary italic text-center py-3 bg-surface shadow-sm rounded-xl border border-surface-dim">
          No emergency contacts configured yet.
        </p>
      )}

      {/* Form to Add Contact */}
      {(!contacts || contacts.length < 3) && (
        <div className="bg-surface shadow-sm border border-surface-dim p-4 rounded-xl space-y-3">
          <h5 className="text-xs font-bold text-text-secondary">Add Trusted Contact</h5>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-canvas border border-surface-dim rounded-lg px-3 py-2 text-xs text-text-primary focus:outline-none focus:border-[#064E3B]"
            />
            <input
              type="text"
              placeholder="Phone (e.g. +1...)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="bg-canvas border border-surface-dim rounded-lg px-3 py-2 text-xs text-text-primary focus:outline-none focus:border-[#064E3B]"
            />
            <input
              type="text"
              placeholder="Relationship"
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="bg-canvas border border-surface-dim rounded-lg px-3 py-2 text-xs text-text-primary focus:outline-none focus:border-[#064E3B]"
            />
          </div>
          <button
            onClick={() => addMutation.mutate()}
            disabled={!name || !phone || !relationship || addMutation.isPending}
            className="w-full py-2 bg-surface hover:bg-canvas border border-surface-dim shadow-sm text-text-primary font-bold text-xs rounded-lg transition flex items-center justify-center gap-1.5 disabled:opacity-40"
          >
            {addMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            Save Trusted Contact
          </button>
        </div>
      )}
    </div>
  );
};
