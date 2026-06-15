# Design Decisions

This document captures the rationale behind the primary architectural and user experience decisions within the MyMatching frontend. It serves as a historical record to prevent revisiting resolved debates and to align new developers with the core product philosophy.

---

## 1. UX Philosophy: High-Utility Minimalism
MyMatching is a platform facilitating physical, real-world interactions among strangers. Consequently, the UI must inspire confidence, safety, and stability. 

### Why we chose "Corporate Modernism"
- We intentionally avoided trendy UI embellishments such as heavy gradients, "glassmorphism", or exaggerated drop shadows.
- **Reasoning:** Trendy UI patterns often feel transient or gamified. A user deciding to meet a stranger in a park needs the application to feel as reliable and severe as a banking application. We rely on strict typography, high contrast, and structural borders to convey authority.

## 2. Trust-First Philosophy
Every screen is designed to elevate accountability and psychological safety over engagement.

### The "Cognitive Zones" Decision
- **Decision:** On the `ActivityDetail` page, we force users to digest Trust Signals (Host Score, Verifications) *before* they can see exact logistical details.
- **Reasoning:** In traditional social apps, the "What" and "Where" are the most prominent elements. In MyMatching, the "Who" and "How Reliable" are the most critical data points to prevent bad interactions.
- **Execution:** We use Progressive Disclosure. The Trust Zone is visually prioritized using the `Trust Indigo` and `Deep Forest Green` brand colors.

### The Severe Commitment Modal
- **Decision:** The Join Request process is not a simple 1-click button. It triggers a heavy, deliberate modal outlining exact penalties for no-shows.
- **Reasoning:** We want to introduce friction for "The Flake" persona. If a user feels that clicking "Join" is a binding contract, they are less likely to abandon the activity later.

---

## 3. Rejected Approaches

### Rejected: Tinder-Style "People Swiping"
- **The Concept:** Allowing users to swipe through profiles of nearby people to build an activity group.
- **Why it was rejected:** It contradicts the *Intent-First* philosophy. Browsing people rather than activities inevitably shifts user behavior towards romantic or superficial evaluation (the "Hookup App" effect). Discovery must be anchored strictly to a specific activity and shared intent to maintain the platform's utility and safety.

### Rejected: Mobile-Only Centered Containers on Desktop
- **The Concept:** Constraining the desktop view to a 400px wide centered column (like Instagram Web or old Twitter).
- **Why it was rejected:** It wastes the massive horizontal real estate of desktop monitors. MyMatching requires comparing complex logistics (Maps, Participant Lists, Chat). We opted for a true Desktop-First "Split-View" layout (List on left, sticky Map on right) to maximize data density and reduce context switching.

### Rejected: Social-Only Requirements Bypass
- **The Concept:** Allowing mutual friends to bypass the Host's "Minimum Reliability Score" gate.
- **Why it was rejected:** Accountability must be universal. Even a friend-of-a-friend must be held to the same strict attendance standards to protect the host's experience and maintain the integrity of the Trust Engine.

---

## 4. Technical UI Decisions

### Tailwind CSS vs Styled Components
- **Decision:** Tailwind CSS 4.0 was selected over CSS-in-JS solutions.
- **Reasoning:** Tailwind provides a strict constraint system (e.g., the Base-8 spacing scale) out of the box. It prevents the rapid accumulation of "magic numbers" and dead CSS code that typically plagues rapidly iterating startup repositories.

### Zustand vs React Query
- **Decision:** Strict separation of Client State (Zustand) and Server State (React Query).
- **Reasoning:** Attempting to store API responses in Redux or Zustand leads to complex cache-invalidation bugs. React Query handles stale-while-revalidate logic automatically, leaving Zustand perfectly suited for simple, ephemeral UI toggles (like Modal visibility or active Themes).
