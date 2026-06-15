# Frontend Architecture

## Executive Summary
The MyMatching frontend is a desktop-first responsive web application built to serve as the user interface for the Intent-First Trust Marketplace. The architecture is designed to be highly secure, performant, and visually premium, adhering strictly to a "Trust at all costs" product philosophy.

## Tech Stack
- **Framework:** React 19 (Bootstrapped via Vite 8)
- **Language:** TypeScript 6
- **Routing:** React Router DOM (v6+)
- **Server State Management:** TanStack Query (React Query)
- **Client State Management:** Zustand
- **Styling:** Tailwind CSS 4.0
- **Mapping:** Leaflet (`react-leaflet`, `react-leaflet-cluster`)
- **API Client:** Axios (with interceptors for CSRF and JWT Refresh Token Rotation)

---

## Folder Structure
The `src/` directory is organized by domain and technical responsibility:

```text
src/
├── assets/          # Static assets (SVGs, icons, placeholder images)
├── components/      # Reusable UI elements
│   ├── layout/      # AppLayout, ProtectedRoute, Navigation components
│   ├── shared/      # Domain-agnostic components (e.g., ErrorBoundary)
│   └── ui/          # Semantic Primitive components (Button, Badge, Card)
├── hooks/           # Custom React hooks (e.g., useAuth, useActivities)
├── lib/             # Utility functions (e.g., `cn` for tailwind-merge)
├── pages/           # Route-level components, grouped by domain
│   ├── activities/
│   ├── auth/
│   ├── friends/
│   ├── groups/
│   ├── legal/
│   ├── marketplace/
│   ├── messages/
│   ├── notifications/
│   └── trust/
├── store/           # Zustand client state slices (authStore, themeStore)
├── types/           # Global TypeScript interfaces and DTOs
├── App.tsx          # Root routing configuration
└── main.tsx         # React DOM entry point
```

---

## Routing & Layouts
Routing is handled by `react-router-dom` using standard component-based routing in `App.tsx`.

### Route Structure
- **Public Routes:** `/auth/login`, `/auth/verify`, `/legal/*`
- **Protected Routes:** All marketplace, profile, and trust routes are wrapped in a `<ProtectedRoute />` component which validates the JWT session.

### Layout Architecture
- `<AppLayout />`: The primary container for authenticated users. It manages the persistent desktop sidebar navigation and the responsive mobile bottom bar. It acts as the orchestration layer for all primary pages.
- **Lazy Loading:** Secondary, heavy, or less frequently accessed routes (e.g., `FriendsDirectory`, `MessagesInbox`) are loaded via `React.lazy()` to optimize the initial JavaScript bundle size.

---

## State Management

### 1. Server State (TanStack Query)
All asynchronous server state, caching, background fetching, and mutation side-effects are managed exclusively by React Query. 
- **Rule:** Do NOT store server responses (e.g., activity lists, user profiles) in Zustand.
- **Hooks:** Custom hooks (like `useActivitiesQuery`) wrap React Query to provide clean interfaces to the components.

### 2. Client State (Zustand)
Ephemeral UI state and global client configurations are managed by Zustand.
- **Usage:** Auth session status (isLoggedIn), active UI themes, modal visibility toggles, and temporary form states that span across multiple unmounted components.

---

## API Integration
The API layer relies on Axios configured with interceptors.
- **Security:** The interceptor automatically attaches the CSRF token to all non-GET requests.
- **Session Lifecycle:** Responses returning a `401 Unauthorized` trigger an automatic silent refresh via the Refresh Token endpoint. If the refresh fails, the user is immediately logged out and redirected to `/auth/login`.

---

## UI Architecture & Design System

### The Base-8 Grid System
MyMatching enforces a strict Base-8 fluid grid system for all spatial relationships. 
- All padding, margins, and gaps must use Tailwind values that resolve to multiples of 8 (e.g., `p-2` for 8px, `p-4` for 16px).
- **"No Magic Numbers":** Arbitrary pixel values (e.g., `p-[10px]`) are strictly forbidden.

### Semantic Primitives
To ensure consistency, UI development relies on custom primitives located in `src/components/ui/`:
- `<Button />`: Implements primary, secondary, destructive, and ghost variants.
- `<Badge />`: Enforces trust branding (e.g., Verified, Urgent, Outline).
- `<Card />`: Enforces the Tonal Layering elevation system. 
  - *Note:* MyMatching uses tonal borders (`1px` gray) and subtle hover diffusion (`shadow-elevation-2`) rather than harsh drop shadows.

### Colors & Theming
The UI uses a specific set of "Trust-First" semantic tokens defined in `index.css`:
- **Deep Forest Green (`--color-primary`):** Stability and primary actions.
- **Trust Indigo (`--color-trust-indigo`):** Verification badges.
- **Reliability Amber (`--color-reliability-amber`):** Cautionary or Urgent ("Need Players Now") states.

---

## Loading Strategy & Performance

### Skeleton Screens
MyMatching explicitly avoids generic centering spinners or blank screens to reduce perceived latency.
- **Strategy:** We utilize precise layout Skeletons (e.g., `ActivityCardSkeleton.tsx`, `TrustProfileSkeleton.tsx`, `MapSkeleton.tsx`).
- **Implementation:** Skeletons mimic the exact final shape of the content, offering a smooth progressive hydration experience.

### Error Handling
- A global `<ErrorBoundary />` wraps the root application to catch uncaught render errors, providing a fallback UI and logging the error to monitoring services (e.g., Sentry).

---

## Accessibility Strategy (a11y)
The application adheres to WCAG AA standards.
- **Contrast:** Secondary text uses high-contrast grays (`text-gray-500` or `text-gray-600`) against the `Cream` canvas backgrounds.
- **Keyboard Navigation:** A global `:focus-visible` ring using the primary brand color (`#2D5A4C`) ensures interactive elements are fully accessible to keyboard users.

---

## Future Scope

### Current Implementation
The frontend is a robust SPA with highly polished desktop and mobile-responsive views. The core flows (Auth, Marketplace, Detail, Trust Dashboard) are complete and utilize modern UX paradigms (Split-View discovery, Slide-up Modals).

### Planned Improvements
- Integration of `Socket.io-client` into the Zustand store for real-time chat coordination within the `MessageBoard` component.
- Refinement of the Activity Detail page to use explicit "Cognitive Zones" (Progressive disclosure of logistics vs. Trust signals).

### Future Vision
- Move towards deeper micro-interactions: utilizing `framer-motion` for complex page transitions and modal appearances to match Stripe/Airbnb quality.

### Long-Term Vision
- **React Native Migration:** As the platform scales, the core business logic (hooks/state) will be abstracted to support a native iOS/Android Expo application, sharing the same underlying TanStack queries and API client logic.
