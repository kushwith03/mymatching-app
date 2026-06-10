# APP DEVELOPMENT PLAN (Frontend)

## Technical Strategy
*   **State Management:** 
    *   **Zustand:** Global UI state (Modals, User session, Theme).
    *   **React Query:** All server-side data with cursor-based pagination (Feeds, Profiles, Chat history).
*   **Styling:** Tailwind CSS with a central `tailwind.config.js` for the design system.
*   **Forms:** React Hook Form for validation in Activity Creation.
*   **Real-time:** Socket.io-client for chat.
*   **Notifications (Web-First):** Service Workers and standard Push API for desktop/mobile browser alerts (Approvals, Waitlist).

## Responsive Strategy
1.  **Desktop-First:** Optimize for desktop viewports (1280px, 1440px, 1920px) primarily. Use multi-column layouts and take advantage of wider screen real estate.
2.  **Mobile Support:** 
    *   Maintain basic responsiveness to ensure the app is usable on mobile browsers, but do not prioritize mobile-specific optimizations or touch-first UX during the MVP.

## Performance Requirements
*   **Lighthouse Score:** 90+ for Accessibility and Best Practices.
*   **First Contentful Paint:** < 1s.
*   **TBT (Total Blocking Time):** < 200ms.
