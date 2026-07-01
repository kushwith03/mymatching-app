import React, { useState } from "react";
import { useCreateGroup } from "@/hooks/useGroups";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Users, Shield, Globe, Info, Loader } from "lucide-react";

export default function CreateGroup() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();
  const createMutation = useCreateGroup();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 3) {
      setError("Group name must be at least 3 characters long.");
      return;
    }

    try {
      const group = await createMutation.mutateAsync({
        name: name.trim(),
        description: description.trim() || undefined,
        avatar_url: avatarUrl.trim() || undefined,
        is_private: isPrivate,
      });
      navigate(`/groups/${group.id}`);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
          "Failed to create group. Please check inputs.",
      );
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Back button */}
      <Link
        to="/groups"
        className="inline-flex items-center gap-2 text-gray-500 hover:text-[#064E3B] transition-all text-sm font-semibold mb-6 group"
      >
        <ArrowLeft
          size={16}
          className="group-hover:-translate-x-1 transition-transform"
        />
        <span>Back to Groups</span>
      </Link>

      <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm">
        {/* Title */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-[#064E3B]/10 rounded-2xl flex items-center justify-center text-[#064E3B]">
            <Users size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Create a New Group
            </h1>
            <p className="text-gray-500 text-sm">
              Set up a space for coordinating activities with interest-matched
              peers.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-700 text-sm font-medium rounded-2xl flex items-start gap-2.5">
            <Info size={16} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Group Name */}
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Group Name <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Indiranagar Football Club, Board Games Bangalore"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 focus:border-[#064E3B] text-sm transition-all"
            />
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="description"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Description
            </label>
            <textarea
              id="description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this group about? Mention interest scopes, schedules, or trust expectations..."
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 focus:border-[#064E3B] text-sm transition-all"
            />
          </div>

          {/* Avatar URL */}
          <div>
            <label
              htmlFor="avatarUrl"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Avatar Image URL
            </label>
            <input
              id="avatarUrl"
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://example.com/logo.png"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 focus:border-[#064E3B] text-sm transition-all"
            />
            <p className="text-[11px] text-gray-400 mt-1">
              Provide a URL to an image for the group's profile icon.
            </p>
          </div>

          {/* Privacy Toggle Card */}
          <div className="border border-gray-200 rounded-2xl p-5 bg-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex gap-3 items-start">
              {isPrivate ? (
                <div className="w-10 h-10 bg-gray-200 rounded-xl flex items-center justify-center text-gray-600 mt-0.5">
                  <Shield size={20} />
                </div>
              ) : (
                <div className="w-10 h-10 bg-[#064E3B]/10 rounded-xl flex items-center justify-center text-[#064E3B] mt-0.5">
                  <Globe size={20} />
                </div>
              )}
              <div>
                <h4 className="font-bold text-gray-900 text-sm">
                  {isPrivate
                    ? "Private Interest Club"
                    : "Public Explorer Group"}
                </h4>
                <p className="text-gray-500 text-xs mt-0.5">
                  {isPrivate
                    ? "Only invited members can view the group details, linked events, and member list."
                    : "Anyone on the platform can discover the group, view members, and see linked events."}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsPrivate(!isPrivate)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                isPrivate ? "bg-[#064E3B]" : "bg-gray-200"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  isPrivate ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4 border-t border-gray-100">
            <Link
              to="/groups"
              className="flex-1 py-3 px-4 border border-gray-200 text-center font-bold text-gray-700 rounded-xl text-sm hover:bg-gray-50 transition-all active:scale-95"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="flex-1 py-3 px-4 bg-[#064E3B] text-white font-bold rounded-xl text-sm hover:bg-[#043427] transition-all disabled:opacity-50 active:scale-95 flex items-center justify-center gap-2"
            >
              {createMutation.isPending && (
                <Loader size={16} className="animate-spin" />
              )}
              <span>Create Group</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
