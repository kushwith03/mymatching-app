import { useState, useEffect } from "react";
import { Edit2, Loader2, Check, AlertCircle, Clock } from "lucide-react";
import api from "@/lib/api";

interface IdentityHeaderProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  user: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setUser: (user: any) => void;
}

export default function IdentityHeader({ user, setUser }: IdentityHeaderProps) {
  const [loading, setLoading] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [editName, setEditName] = useState(user?.display_name || "");
  const [editUsername, setEditUsername] = useState(user?.username || "");
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(
    null,
  );
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);

  const getCooldownDays = () => {
    if (!user?.username_changed_at) return 0;
    const lastChanged = new Date(user.username_changed_at);
    const now = new Date();
    const diffDays =
      (now.getTime() - lastChanged.getTime()) / (1000 * 60 * 60 * 24);
    return Math.max(0, Math.ceil(14 - diffDays));
  };
  const cooldownDays = getCooldownDays();

  useEffect(() => {
    if (isEditingUsername && editUsername !== user?.username) {
      const timer = setTimeout(async () => {
        if (editUsername.length < 3) {
          setUsernameAvailable(null);
          return;
        }
        setIsCheckingUsername(true);
        try {
          const { data } = await api.get(
            `/users/check-username?username=${editUsername}`,
          );
          setUsernameAvailable(data.available);
        } catch (error) {
          console.error("Failed to check username availability:", error);
          setUsernameAvailable(null);
        } finally {
          setIsCheckingUsername(false);
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [editUsername, isEditingUsername, user?.username]);

  const handleUpdateIdentity = async () => {
    setLoading(true);
    try {
      const { data } = await api.patch("/users/me", {
        display_name: editName,
        username: editUsername !== user?.username ? editUsername : undefined,
      });
      setUser(data.user);
      setIsEditingName(false);
      setIsEditingUsername(false);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error("Failed to update identity:", err);
    } finally {
      setLoading(false);
    }
  };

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
          {isEditingName ? (
            <div className="flex flex-col gap-2 flex-1 w-full max-w-md animate-in slide-in-from-left-2 duration-200">
              <p className="text-[10px] font-black text-trust-green uppercase tracking-widest leading-none">
                Display Name — How people see your name
              </p>
              <input
                autoFocus
                value={editName}
                onKeyDown={(e) =>
                  e.key === "Enter" &&
                  editName.length >= 3 &&
                  handleUpdateIdentity()
                }
                onChange={(e) => setEditName(e.target.value)}
                className="text-3xl font-black text-gray-900 tracking-tight uppercase border-b-2 border-trust-green focus:outline-none w-full bg-transparent pb-1"
                placeholder="Your Name"
              />
              <div className="flex gap-3 mt-1">
                <button
                  onClick={handleUpdateIdentity}
                  disabled={loading || editName.length < 3}
                  className="px-4 py-1.5 bg-trust-green text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-lg shadow-trust-green/20 hover:opacity-90 transition-all disabled:opacity-30"
                >
                  {loading ? "Saving..." : "Save Name"}
                </button>
                <button
                  onClick={() => {
                    setIsEditingName(false);
                    setEditName(user?.display_name || "");
                  }}
                  className="px-4 py-1.5 bg-gray-100 text-gray-500 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-gray-200 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col md:flex-row items-center gap-3 group w-full">
              <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight uppercase leading-none text-center md:text-left truncate w-full md:w-auto max-w-full">
                {user?.display_name || "Anonymous"}
              </h1>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsEditingName(true)}
                  className="p-1.5 text-gray-300 hover:text-trust-green transition-colors opacity-100 md:opacity-0 group-hover:opacity-100 shrink-0"
                >
                  <Edit2 size={16} />
                </button>
                <div className="bg-trust-green text-white px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest shadow-lg shadow-trust-green/20 flex items-center gap-1">
                  {currentTier === 2
                    ? "Government ID Verified"
                    : currentTier === 1
                      ? "Phone Verified"
                      : "Basic Account"}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          {isEditingUsername ? (
            <div className="space-y-4 max-w-md animate-in slide-in-from-left-2 duration-200">
              <div className="space-y-2">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">
                  Username — Your unique account identity
                </p>

                {cooldownDays > 0 ? (
                  <div className="p-3 bg-amber-50 border border-amber-100 rounded-lg space-y-1">
                    <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest flex items-center gap-2">
                      <Clock size={12} /> Cooldown Active
                    </p>
                    <p className="text-[11px] font-bold text-amber-700 leading-tight uppercase tracking-tight">
                      You recently changed your username. You can change it
                      again in {cooldownDays} days.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="relative">
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 text-gray-400 font-black text-sm">
                        @
                      </span>
                      <input
                        value={editUsername}
                        onChange={(e) => {
                          const val = e.target.value
                            .toLowerCase()
                            .replace(/[^a-z0-9._]/g, "")
                            .slice(0, 30);
                          setEditUsername(val);
                        }}
                        onKeyDown={(e) =>
                          e.key === "Enter" &&
                          usernameAvailable === true &&
                          editUsername !== user?.username &&
                          handleUpdateIdentity()
                        }
                        className="pl-4 py-1 text-sm font-black text-gray-600 uppercase tracking-widest border-b border-gray-200 focus:border-trust-green focus:outline-none w-full bg-transparent"
                        placeholder="new_username"
                      />

                      <div className="absolute right-0 top-1/2 -translate-y-1/2">
                        {isCheckingUsername ? (
                          <Loader2
                            size={14}
                            className="animate-spin text-gray-300"
                          />
                        ) : usernameAvailable === true ? (
                          <Check size={14} className="text-trust-green" />
                        ) : usernameAvailable === false ? (
                          <AlertCircle size={14} className="text-trust-red" />
                        ) : null}
                      </div>
                    </div>
                    <p className="text-[9px] font-black text-amber-500 uppercase tracking-widest leading-relaxed">
                      ⚠️ Usernames can only be changed once every 14 days.
                    </p>
                  </div>
                )}
              </div>

              {usernameAvailable === false && (
                <p className="text-[8px] font-black text-trust-red uppercase tracking-widest">
                  Username already taken
                </p>
              )}

              <div className="flex gap-3">
                {cooldownDays === 0 && (
                  <button
                    onClick={handleUpdateIdentity}
                    disabled={
                      loading ||
                      usernameAvailable === false ||
                      editUsername === user?.username
                    }
                    className="px-4 py-1.5 bg-trust-green text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-lg shadow-trust-green/20 hover:opacity-90 transition-all disabled:opacity-30"
                  >
                    {loading ? "Saving..." : "Update Handle"}
                  </button>
                )}
                <button
                  onClick={() => {
                    setIsEditingUsername(false);
                    setEditUsername(user?.username || "");
                  }}
                  className="px-4 py-1.5 bg-gray-100 text-gray-500 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-gray-200 transition-all"
                >
                  {cooldownDays > 0 ? "Close" : "Cancel"}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center md:justify-start gap-3 group">
              <p className="text-sm font-black text-gray-400 uppercase tracking-widest truncate max-w-[200px] md:max-w-none">
                @{user?.username || "set_username"}
              </p>
              <button
                onClick={() => setIsEditingUsername(true)}
                className="p-1 text-gray-300 hover:text-trust-green transition-colors opacity-0 group-hover:opacity-100"
              >
                <Edit2 size={12} />
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-1 text-left pt-2">
          {user?.verification_details?.verified_name && (
            <p className="text-sm font-bold text-gray-600">
              {user.verification_details.verified_name}
            </p>
          )}
          {user?.verification_details?.verified_age && (
            <p className="text-sm font-bold text-gray-400">
              • {user.verification_details.verified_age} Years
            </p>
          )}
          {isGovVerified && (
            <div className="flex items-center gap-1.5 text-trust-green font-black text-[10px] uppercase tracking-widest bg-trust-green/5 px-2 py-0.5 rounded border border-trust-green/10">
              <Check size={12} /> Government ID Verified
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
