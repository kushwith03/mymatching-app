import { useState } from "react";
import { useClubFeed } from "@/hooks/useClubs";
import { useClubPermissions } from "@/hooks/useClubPermissions";
import { useCreatePostFlow } from "@/hooks/useClubFlows";
import { Send, Image as ImageIcon, Bell, MessageSquare } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function ClubFeed({
  clubId,
  isPrivate,
}: {
  clubId: string;
  isPrivate: boolean;
}) {
  const { data: posts, isLoading } = useClubFeed(clubId);
  const { isApproved, isAdmin } = useClubPermissions(clubId);
  const { handleCreatePost, isPending } = useCreatePostFlow(clubId);

  const [content, setContent] = useState("");
  const [isAnnouncement, setIsAnnouncement] = useState(false);

  if (isPrivate && !isApproved) {
    return (
      <div className="text-center py-16 px-4 bg-gray-50 rounded-2xl border border-gray-100">
        <div className="w-16 h-16 mx-auto bg-gray-200 rounded-full flex items-center justify-center mb-4">
          <Bell className="text-gray-400" size={24} />
        </div>
        <h3 className="text-lg font-bold text-gray-900 mb-1">Private Feed</h3>
        <p className="text-gray-500 text-sm max-w-sm mx-auto">
          You must be an approved member of this club to view and participate in
          discussions.
        </p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await handleCreatePost(content, isAnnouncement);
    if (success) {
      setContent("");
      setIsAnnouncement(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      {/* Create Post Form */}
      {isApproved && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm flex flex-col gap-3"
        >
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share something with the club..."
            rows={2}
            className="w-full bg-transparent resize-none focus:outline-none text-gray-900 placeholder:text-gray-400"
          />
          <div className="flex items-center justify-between border-t border-gray-100 pt-3">
            <div className="flex items-center gap-4">
              <button
                type="button"
                className="text-gray-400 hover:text-[#064E3B] transition-colors p-1"
              >
                <ImageIcon size={20} />
              </button>
              {isAdmin && (
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={isAnnouncement}
                    onChange={(e) => setIsAnnouncement(e.target.checked)}
                    className="w-4 h-4 text-[#064E3B] bg-gray-100 border-gray-300 rounded focus:ring-[#064E3B]"
                  />
                  <span className="text-sm font-medium text-gray-500 group-hover:text-gray-900 transition-colors">
                    Mark as Announcement
                  </span>
                </label>
              )}
            </div>
            <button
              type="submit"
              disabled={!content.trim() || isPending}
              className="bg-[#064E3B] text-white px-5 py-2 rounded-xl font-bold text-sm hover:bg-[#043427] transition-all disabled:opacity-50 flex items-center gap-2"
            >
              <span>{isPending ? "Posting..." : "Post"}</span>
              <Send size={16} />
            </button>
          </div>
        </form>
      )}

      {/* Posts List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="flex justify-center py-10">
            <div className="animate-spin w-6 h-6 border-2 border-[#064E3B] border-t-transparent rounded-full" />
          </div>
        ) : posts?.length > 0 ? (
          posts.map((post: { id?: unknown; is_announcement?: unknown; author_avatar?: unknown; author_name?: unknown; created_at?: unknown; content?: unknown }) => (
            <div
              key={post.id}
              className={`bg-white border rounded-2xl p-5 ${post.is_announcement ? "border-[#064E3B]/30 shadow-sm bg-[#064E3B]/[0.02]" : "border-gray-100"}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  {post.author_avatar ? (
                    <img
                      src={post.author_avatar}
                      alt=""
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center font-bold text-gray-500">
                      {post.author_name?.charAt(0) || "U"}
                    </div>
                  )}
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm">
                      {post.author_name}
                    </h4>
                    <p className="text-xs text-gray-500">
                      {formatDistanceToNow(new Date(post.created_at), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                </div>
                {post.is_announcement && (
                  <span className="bg-[#064E3B]/10 text-[#064E3B] px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                    <Bell size={10} /> Announcement
                  </span>
                )}
              </div>
              <p className="text-gray-800 whitespace-pre-wrap text-sm leading-relaxed">
                {post.content}
              </p>
            </div>
          ))
        ) : (
          <div className="text-center py-16 px-4 bg-gray-50 rounded-2xl border border-gray-100 border-dashed">
            <MessageSquare className="mx-auto text-gray-300 mb-3" size={32} />
            <h3 className="text-base font-bold text-gray-900 mb-1">
              No posts yet
            </h3>
            <p className="text-gray-500 text-sm max-w-sm mx-auto">
              Be the first to start a discussion in this club.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
