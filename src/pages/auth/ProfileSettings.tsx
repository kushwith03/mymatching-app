import { ExternalLink } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useNavigate, Link } from 'react-router-dom';
import { useState } from 'react';
import api from '@/lib/api';
import AadhaarVerificationModal from './components/AadhaarVerificationModal';
import IdentityHeader from './components/IdentityHeader';
import VerifiedIdentityCard from './components/VerifiedIdentityCard';
import VerificationSourceList from './components/VerificationSourceList';
import TrustTierGrid from './components/TrustTierGrid';

export default function ProfileSettings() {
  const { user, setUser } = useAuthStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [isAadhaarModalOpen, setIsAadhaarModalOpen] = useState(false);

  const handleConnectGoogle = () => {
    const apiUrl = import.meta.env.VITE_API_URL || '/v1';
    window.location.href = `${apiUrl}/auth/google`;
  };

  const handleVerifyPhone = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/request-otp', { phone });
      navigate(`/auth/verify?phone=${encodeURIComponent(phone)}`);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to request OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#fafafa]">
      <header className="px-12 py-10 bg-white border-b border-gray-100 flex items-center justify-between shadow-sm">
        <IdentityHeader user={user} setUser={setUser} />
        <Link to="/legal" className="text-gray-400 hover:text-trust-green transition-colors flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest shrink-0 ml-8">
          Legal Center <ExternalLink size={14} />
        </Link>
      </header>

      <div className="p-8 md:p-12 max-w-[1200px] mx-auto space-y-12">
        <VerifiedIdentityCard user={user} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <VerificationSourceList 
            user={user} 
            onConnectGoogle={handleConnectGoogle}
            onStartAadhaar={() => setIsAadhaarModalOpen(true)}
          />
          <TrustTierGrid 
            user={user}
            phone={phone}
            setPhone={setPhone}
            loading={loading}
            onVerifyPhone={handleVerifyPhone}
            error={error}
          />
        </div>
      </div>
      
      <AadhaarVerificationModal 
        isOpen={isAadhaarModalOpen} 
        onClose={() => setIsAadhaarModalOpen(false)} 
      />
    </div>
  );
}
