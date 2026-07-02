import React, { useState } from "react";
import { Send, Image as ImageIcon, Loader2 } from "lucide-react";

interface DatingChatInputProps {
  inputText: string;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSend: (e: React.FormEvent, imageUrlInput: string, showImagePrompt: boolean) => void;
  isPending: boolean;
}

export const DatingChatInput: React.FC<DatingChatInputProps> = ({
  inputText,
  onInputChange,
  onSend,
  isPending,
}) => {
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [showImagePrompt, setShowImagePrompt] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    onSend(e, imageUrlInput, showImagePrompt);
    if (!isPending) {
      setImageUrlInput("");
      setShowImagePrompt(false);
    }
  };

  return (
    <>
      {showImagePrompt && (
        <div className="px-4 py-2 bg-canvas border-t border-surface-dim flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-emerald-400 shrink-0" />
          <input
            type="url"
            placeholder="Paste direct image URL (https://...)"
            value={imageUrlInput}
            onChange={(e) => setImageUrlInput(e.target.value)}
            className="flex-1 bg-surface border border-surface-dim rounded-xl px-3 py-1.5 text-xs text-text-primary focus:outline-none focus:border-[#064E3B]"
          />
          <button
            type="button"
            onClick={() => setShowImagePrompt(false)}
            className="text-xs text-text-secondary hover:text-white px-2 py-1"
          >
            Cancel
          </button>
        </div>
      )}

      <form
        onSubmit={handleSend}
        className="p-3 border-t border-surface-dim bg-surface z-10 flex items-center gap-2"
      >
        <button
          type="button"
          onClick={() => setShowImagePrompt(!showImagePrompt)}
          className={`p-2.5 rounded-xl border transition-colors ${
            showImagePrompt || imageUrlInput
              ? "bg-emerald-50 text-[#064E3B] border-[#064E3B]/30"
              : "bg-canvas text-text-secondary border-surface-dim hover:text-text-primary hover:bg-surface"
          }`}
          title="Attach Photo URL"
        >
          <ImageIcon className="w-5 h-5" />
        </button>

        <input
          type="text"
          placeholder="Type your message..."
          value={inputText}
          onChange={onInputChange}
          disabled={isPending}
          className="flex-1 bg-canvas border border-surface-dim rounded-2xl px-4 py-2.5 text-sm text-text-primary placeholder-slate-400 focus:outline-none focus:border-[#064E3B]/60 focus:ring-1 focus:ring-[#064E3B]/20 transition-all"
        />

        <button
          type="submit"
          disabled={
            isPending || (!inputText.trim() && !imageUrlInput.trim())
          }
          className="p-2.5 rounded-2xl bg-gradient-to-r from-[#064E3B] to-[#047857] hover:from-[#047857] hover:to-emerald-600 text-white font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-emerald-950/50 flex items-center justify-center"
        >
          {isPending ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Send className="w-5 h-5" />
          )}
        </button>
      </form>
    </>
  );
};
