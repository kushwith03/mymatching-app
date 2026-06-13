import { create } from 'zustand';

interface UIState {
  isFeedbackModalOpen: boolean;
  openFeedbackModal: () => void;
  closeFeedbackModal: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isFeedbackModalOpen: false,
  openFeedbackModal: () => set({ isFeedbackModalOpen: true }),
  closeFeedbackModal: () => set({ isFeedbackModalOpen: false }),
}));
