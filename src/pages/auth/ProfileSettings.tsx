import { ExternalLink, LogOut } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useNavigate, Link } from 'react-router-dom';
import { useState } from 'react';
import api from '@/lib/api';
import AadhaarVerificationModal from './components/AadhaarVerificationModal';
import IdentityHeader from './components/IdentityHeader';
import VerifiedIdentityCard from './components/VerifiedIdentityCard';
import VerificationSourceList from './components/VerificationSourceList';
import TrustTierGrid from './components/TrustTierGrid';
import ProfileInterests from './components/ProfileInterests';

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

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
      useAuthStore.getState().logout();
      navigate('/auth/login');
    } catch (error) {
      console.error('Logout failed', error);
    }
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
      <header className="px-4 md:px-12 py-6 md:py-10 bg-white border-b border-gray-100 flex flex-col md:flex-row items-center justify-between shadow-sm gap-4 md:gap-0">
        <IdentityHeader user={user} setUser={setUser} />
        <Link to="/legal" className="text-gray-400 hover:text-trust-green transition-colors flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-widest shrink-0 w-full md:w-auto md:ml-8 py-2 border-t md:border-t-0 border-gray-100">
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
            onStartPhoneVerification={() => {
              const input = document.getElementById('phone-verification-input');
              if (input) {
                input.focus();
                input.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }
            }}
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

        <ProfileInterests />
        
        <div className="flex justify-center pt-8 border-t border-gray-100">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 px-6 py-3 bg-red-50 text-red-600 hover:bg-red-100 transition-colors rounded-xl text-sm font-black uppercase tracking-widest lg:hidden"
          >
            <LogOut size={18} />
            Log Out
          </button>
        </div>
      </div>
      
      <AadhaarVerificationModal 
        isOpen={isAadhaarModalOpen} 
        onClose={() => setIsAadhaarModalOpen(false)} 
      />
    </div>
  );
}
