# Loading State Audit

This document identifies all screens performing data fetching, route loading, and map/chat loading. It outlines the current behavior, identified problems, and recommended strategies based on modern UX patterns (Airbnb, LinkedIn, Discord, Spotify).

## Global Rules
- **Avoid:** Blank screens, centered spinners, empty containers unless absolutely necessary.
- **Prefer:** Skeleton screens, optimistic rendering, progressive hydration, placeholder content, staggered loading.

---

### 1. Messages Page & Inbox (`MessagesInbox.tsx`)
- **Impact:** Critical
- **Current Behavior:** Uses a basic `Skeleton` map (avatar box + text lines), but lacks a polished shimmer, or sometimes shows text like "Opening encrypted inbox...".
- **Problems:** Unrefined skeletons; layout shift between skeleton and actual inbox items.
- **Recommended Strategy:** Implement a robust Conversation List Skeleton with avatar placeholders, username placeholders, message preview placeholders, and timestamp placeholders.

### 2. Marketplace (`Marketplace.tsx`)
- **Impact:** Critical
- **Current Behavior:** Displays 3 generic gray boxes (`aspect-video bg-surface animate-pulse`).
- **Problems:** High layout shift when the actual `ActivityCard` components load. Does not resemble the final UI.
- **Recommended Strategy:** Implement precise `ActivityCard` skeletons displaying title placeholder, trust badge placeholder, location placeholder, participant placeholder, and join button placeholder. Keep dimensions identical to final cards to prevent layout shift.

### 3. Activity Detail (`ActivityDetail.tsx`)
- **Impact:** High Impact
- **Current Behavior:** A full-page centered spinner (`w-12 h-12 animate-spin`) that blocks the entire page until the activity query completes.
- **Problems:** Creates a perception of slowness; blocks the user from seeing the layout.
- **Recommended Strategy:** Remove the page-blocking loader. Implement independent section skeletons: Hero section skeleton, Trust section skeleton, Participant list skeleton, and Map placeholder.

### 4. Chat Loading (`DirectMessage.tsx`, `GroupChat.tsx`)
- **Impact:** High Impact
- **Current Behavior:** Simple centered text (`<div className="p-12 text-center">Loading messages...</div>`) or spinner.
- **Problems:** Looks unpolished and unintuitive compared to modern chat apps like Discord or iMessage.
- **Recommended Strategy:** Implement a Chat Window Skeleton with fake message bubbles, loading shimmer, and a realistic layout. Messages should appear progressively.

### 5. Map Loading (`MarketplaceMap.tsx`, `ActivityLocationMap.tsx`)
- **Impact:** High Impact
- **Current Behavior:** Blank container or basic gray box until the map tiles and markers are fully hydrated by the map provider.
- **Problems:** Jarring visual pop-in when the map finally renders.
- **Recommended Strategy:** Show a map skeleton with a branded placeholder and a loading label. Progressively load map tiles over the skeleton.

### 6. User Profiles (`TrustProfile.tsx`)
- **Impact:** High Impact
- **Current Behavior:** Full-page centered spinner ("Loading Trust Resume...").
- **Problems:** Blocks the entire page, providing zero context about the profile structure.
- **Recommended Strategy:** Show the profile layout immediately with an avatar placeholder, trust score placeholder, verification badge placeholder, and activity history placeholders.

### 7. Notifications (`Notifications.tsx`)
- **Impact:** Medium Impact
- **Current Behavior:** Generic loading state.
- **Problems:** Not engaging.
- **Recommended Strategy:** Implement detailed notification item skeletons that mimic the text flow and icon placement of real notifications.

### 8. Trust Dashboard (`TrustDashboard.tsx`)
- **Impact:** Medium Impact
- **Current Behavior:** Generic loading state.
- **Problems:** Does not reflect the complex dashboard metrics.
- **Recommended Strategy:** Implement score card skeletons, chart skeletons, and metric skeletons.

---

## Technical Performance Techniques to Implement
1. **React Suspense:** Use for component-level loading boundaries where applicable.
2. **Skeleton Primitives:** Rebuild `Skeleton.tsx` using the Design System guidelines (tonal layering, subtle shimmer, accessible, reduced-motion).
3. **Optimistic UI Updates:** Apply to interactions like joining an activity or sending a message.
4. **Independent Loading:** Never block an entire page if only a subset of data is fetching.
