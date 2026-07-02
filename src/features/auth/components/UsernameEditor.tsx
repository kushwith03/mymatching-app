import { Edit2, Loader2, Check, AlertCircle, Clock } from "lucide-react";

interface UsernameEditorProps {
  user: any;
  isEditingUsername: boolean;
  setIsEditingUsername: (val: boolean) => void;
  editUsername: string;
  setEditUsername: (val: string) => void;
  loading: boolean;
  usernameAvailable: boolean | null;
  isCheckingUsername: boolean;
  cooldownDays: number;
  handleUpdateIdentity: () => void;
}

export function UsernameEditor({
  user,
  isEditingUsername,
  setIsEditingUsername,
  editUsername,
  setEditUsername,
  loading,
  usernameAvailable,
  isCheckingUsername,
  cooldownDays,
  handleUpdateIdentity,
}: UsernameEditorProps) {
  if (isEditingUsername) {
    return (
      <div className="flex flex-col gap-2 w-full max-w-sm mt-3 animate-in slide-in-from-left-2 duration-200">
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">
          Unique Username (@handle)
        </p>
        <div className="relative group">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-black group-focus-within:text-gray-900 transition-colors">
            @
          </span>
          <input
            autoFocus
            value={editUsername}
            onKeyDown={(e) =>
              e.key === "Enter" &&
              editUsername.length >= 3 &&
              usernameAvailable &&
              handleUpdateIdentity()
            }
            onChange={(e) =>
              setEditUsername(
                e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""),
              )
            }
            placeholder="username"
            className="text-sm font-bold bg-white border-2 border-gray-200 rounded-xl pl-8 pr-10 py-2.5 focus:outline-none focus:border-gray-900 focus:ring-4 focus:ring-gray-100 transition-all text-gray-900 placeholder:text-gray-300 w-full"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {isCheckingUsername ? (
              <Loader2 size={14} className="animate-spin text-gray-400" />
            ) : usernameAvailable === true &&
              editUsername !== user?.username ? (
              <Check size={16} className="text-trust-green" />
            ) : usernameAvailable === false ? (
              <AlertCircle size={16} className="text-red-500" />
            ) : null}
          </div>
        </div>
        {usernameAvailable === false && (
          <p className="text-[9px] font-black text-red-500 uppercase tracking-widest px-1">
            Username taken
          </p>
        )}
        <div className="flex gap-2">
          <button
            onClick={handleUpdateIdentity}
            disabled={
              editUsername.length < 3 ||
              loading ||
              usernameAvailable === false ||
              isCheckingUsername ||
              editUsername === user?.username
            }
            className="flex-1 bg-gray-900 text-white px-4 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-black transition-all shadow-md shadow-gray-900/10 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 size={14} className="animate-spin mx-auto" />
            ) : (
              "Save Username"
            )}
          </button>
          <button
            onClick={() => {
              setIsEditingUsername(false);
              setEditUsername(user?.username || "");
            }}
            disabled={loading}
            className="flex-1 bg-gray-100 text-gray-600 px-4 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center md:justify-start gap-2 text-gray-400">
      <p className="text-sm font-bold tracking-tight">
        @{user?.username || "username"}
      </p>
      {cooldownDays === 0 ? (
        <button
          onClick={() => setIsEditingUsername(true)}
          className="p-1 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
          title="Change username"
        >
          <Edit2 size={12} />
        </button>
      ) : (
        <div
          className="flex items-center gap-1 px-1.5 py-0.5 bg-gray-50 rounded text-[9px] font-black uppercase tracking-widest text-gray-400 border border-gray-100"
          title={`Can change username in ${cooldownDays} days`}
        >
          <Clock size={10} />
          {cooldownDays}d
        </div>
      )}
    </div>
  );
}
