import { useIdentityHeader } from "./useIdentityHeader";
import { DisplayNameEditor } from "./DisplayNameEditor";
import { UsernameEditor } from "./UsernameEditor";

interface IdentityHeaderProps {
  user: any;
  setUser: (user: any) => void;
}

export default function IdentityHeader({ user, setUser }: IdentityHeaderProps) {
  const {
    loading,
    isEditingName,
    setIsEditingName,
    isEditingUsername,
    setIsEditingUsername,
    editName,
    setEditName,
    editUsername,
    setEditUsername,
    usernameAvailable,
    isCheckingUsername,
    cooldownDays,
    handleUpdateIdentity,
  } = useIdentityHeader(user, setUser);

  const currentTier = user?.identity_tier ?? 0;
  const isGovVerified = user?.verification_details?.status === "VERIFIED";

  return (
    <div className="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8 w-full">
      {user?.profile_photo_url ? (
        <img
          src={user.profile_photo_url}
          className="w-20 h-20 rounded-2xl object-cover shadow-md border-2 border-white ring-1 ring-gray-100 shrink-0"
          alt=""
        />
      ) : (
        <div className="w-20 h-20 rounded-2xl bg-trust-green flex items-center justify-center text-white text-3xl font-black shadow-md border-2 border-white ring-1 ring-gray-100 shrink-0">
          {user?.display_name?.[0].toUpperCase() || "U"}
        </div>
      )}
      <div className="space-y-3 flex-1 min-w-0 w-full text-center md:text-left">
        <div className="flex flex-col md:flex-row items-center gap-4 md:gap-6 w-full">
          <DisplayNameEditor
            user={user}
            isEditingName={isEditingName}
            setIsEditingName={setIsEditingName}
            editName={editName}
            setEditName={setEditName}
            loading={loading}
            handleUpdateIdentity={handleUpdateIdentity}
          />

          <div className="flex gap-2 items-center justify-center md:justify-end shrink-0">
            {isGovVerified ? (
              <div className="bg-trust-green/10 text-trust-green px-3 py-1.5 rounded-lg border border-trust-green/20 shadow-sm flex items-center gap-1.5 font-black uppercase tracking-widest text-[9px]">
                <div className="w-1.5 h-1.5 rounded-full bg-trust-green animate-pulse" />
                Aadhaar Verified
              </div>
            ) : (
              <div className="bg-gray-100 text-gray-500 px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm flex items-center gap-1.5 font-black uppercase tracking-widest text-[9px]">
                Not Govt Verified
              </div>
            )}
            <div className="bg-white px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm flex items-center gap-1.5 font-black uppercase tracking-widest text-[9px] text-gray-700">
              Tier {currentTier}
            </div>
          </div>
        </div>

        <UsernameEditor
          user={user}
          isEditingUsername={isEditingUsername}
          setIsEditingUsername={setIsEditingUsername}
          editUsername={editUsername}
          setEditUsername={setEditUsername}
          loading={loading}
          usernameAvailable={usernameAvailable}
          isCheckingUsername={isCheckingUsername}
          cooldownDays={cooldownDays}
          handleUpdateIdentity={handleUpdateIdentity}
        />
      </div>
    </div>
  );
}
