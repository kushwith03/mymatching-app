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
1.  **Mobile-Responsive First:** Optimize for mobile-browser viewports (375px - 428px) primarily, as most active use will occur on-the-go.
2.  **Desktop Stability:** 
    *   Center the primary web view on large screens (Max-width: 600px) to maintain focus and design consistency across devices.

## Performance Requirements
*   **Lighthouse Score:** 90+ for Accessibility and Best Practices.
*   **First Contentful Paint:** < 1s.
*   **TBT (Total Blocking Time):** < 200ms.
