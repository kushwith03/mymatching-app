# Frontend Roadmap

This document outlines the strategic progression of the MyMatching frontend application, from immediate technical debt resolution to the long-term vision of a multi-platform ecosystem.

---

## Current State
The frontend currently operates as a feature-complete React 19 SPA (Single Page Application) using Vite. 
- **Completed:** The Phase 1 Design System Foundation is fully implemented. The application successfully uses semantic UI primitives (Cards, Buttons, Badges) and strict layout grids.
- **Completed:** The "Need Players Now" (Urgent Mode) features are live, integrating visual pulse indicators in the Marketplace.
- **Completed:** The Trust Dashboard is highly optimized, specifically addressing mobile-responsive SVG scaling and data visualizations.
- **Completed:** The Dating & Connections module has been fully transitioned to the premium light-theme design system, eliminating legacy dark mode artifacts and ensuring responsive mobile tab navigation.
- **Pending:** The application has some localized legacy technical debt (e.g., `any` types in older components) that needs resolution.

---

## Next 30 Days (Stabilization & Cleanup)
**Goal:** Achieve a completely pristine build with zero linting or performance violations before launching the Beta.
- Resolve the `set-state-in-effect` violations within `AppLayout.tsx`, `EditActivity.tsx`, and `Login.tsx` which currently cause double-renders and degrade performance.
- Incrementally replace all `any` types in `Marketplace.tsx` and `ActivityCard.tsx` with strict interfaces from the shared DTOs.
- Implement the strict Base-8 fluid grid across the `Marketplace.tsx` layout to solve the "Magic Number" padding issues identified in the master UX audit.

---

## Next 90 Days (UX Transformation & Real-Time)
**Goal:** Bring the secondary pages up to the new premium standard and implement live coordination.
- **Activity Detail Redesign:** Refactor `ActivityDetail.tsx` to utilize "Progressive Disclosure". We will implement distinct Cognitive Zones (Header Zone, Trust Zone, Logistics Zone) so users aren't overwhelmed with data at first glance.
- **Real-Time Chat Integration:** Connect the existing Message Board UI to the new backend Socket.io infrastructure. Implement live typing indicators, read receipts, and instantaneous message rendering using Zustand and optimistic React Query updates.
- **Commitment Modal Polish:** Redesign the Join Request modal to feel like a high-stakes, professional agreement, utilizing severe typography and slide-up animations.

---

## Next 6 Months (Community & Financial Layer)
**Goal:** Expand the platform from transactional matching to long-term community building.
- **Groups & Clubs UI:** Build the interfaces for creating and managing persistent communities (`GroupsDirectory.tsx`, `GroupDetail.tsx`).
- **Expense Splitting Interfaces:** Introduce ledger-style UI for hosts to input turf costs and for participants to see their required share.
- **Mutual Friends Graph:** Update the User Profile and Activity Join requests to surface mutual friends dynamically as a secondary trust signal.

---

## Future UX Vision
**Goal:** The final 5% of polish that separates good products from world-class experiences.
- **Micro-Interactions:** Integrate `framer-motion` to handle complex layout transitions, modal appearances, and state changes (e.g., the transition from an Activity Card to the Detail page).
- **High-Fidelity Skeletons:** Ensure every loading state in the application exactly mimics the final content shape, completely eliminating generic spinners.
- **Empty States:** Replace all text-based "No activities found" messages with custom, brand-aligned illustrations that encourage action.

---

## Future Mobile Vision
**Goal:** A flawless on-the-go experience for checking-in and chatting.
- **React Native (Expo) Migration:** Abstract the core business logic (Zustand stores, React Query hooks, API clients) into a shared package (`@mymatching/core`). Build a native iOS and Android application utilizing the same logic but with native UI components.
- **Push Notifications:** Deep integration with FCM/APNs to ensure chat messages and urgent "Need Players Now" alerts are delivered instantly to the device lock screen.

---

## Future Desktop Vision
**Goal:** Power-user efficiency for Hosts and Organizers.
- **Command Menu Navigation:** Implement a `Cmd+K` (or `Ctrl+K`) omnibar allowing hosts to quickly jump between managing their activities, searching users, and jumping into chat rooms.
- **Keyboard Shortcuts:** Global shortcuts for accepting/rejecting waitlist applicants and toggling activity urgency.
