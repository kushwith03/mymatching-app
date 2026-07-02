import { Edit2, Loader2 } from "lucide-react";

interface DisplayNameEditorProps {
  user: any;
  isEditingName: boolean;
  setIsEditingName: (val: boolean) => void;
  editName: string;
  setEditName: (val: string) => void;
  loading: boolean;
  handleUpdateIdentity: () => void;
}

export function DisplayNameEditor({
  user,
  isEditingName,
  setIsEditingName,
  editName,
  setEditName,
  loading,
  handleUpdateIdentity,
}: DisplayNameEditorProps) {
  if (isEditingName) {
    return (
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
          placeholder="First Name"
          className="text-2xl font-black bg-white border-2 border-trust-green/30 rounded-xl px-4 py-2 focus:outline-none focus:border-trust-green focus:ring-4 focus:ring-trust-green/10 transition-all text-gray-900 placeholder:text-gray-300 w-full"
        />
        <div className="flex gap-2">
          <button
            onClick={handleUpdateIdentity}
            disabled={editName.length < 3 || loading}
            className="flex-1 bg-trust-green text-white px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-trust-green-dark transition-all shadow-md shadow-trust-green/20 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 size={14} className="animate-spin mx-auto" />
            ) : (
              "Save Name"
            )}
          </button>
          <button
            onClick={() => {
              setIsEditingName(false);
              setEditName(user?.display_name || "");
            }}
            disabled={loading}
            className="flex-1 bg-gray-100 text-gray-600 px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1">
      <div className="flex items-center gap-3">
        <h2 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight leading-none">
          {user?.display_name || "Anonymous"}
        </h2>
        <button
          onClick={() => setIsEditingName(true)}
          className="p-1.5 text-gray-400 hover:text-trust-green hover:bg-trust-green/10 rounded-lg transition-colors group"
        >
          <Edit2
            size={16}
            className="group-hover:scale-110 transition-transform"
          />
        </button>
      </div>
    </div>
  );
}
