# Frontend Implementation Inconsistencies Report

## 1. High Concern (Architecture Violations)
*   **Monolithic Detail Page:** `ActivityDetail.tsx` (347 lines) violates the 250-line hard limit. It manages 5 separate data-fetching operations and contains 3 distinct dashboard sections (Participant Info, Host Management, Attendance Verification).
*   **Mixed Responsibility:** `CreateActivity.tsx` (168 lines) mixes form state management, validation, and complex JSX. It lacks the "Form Decomposition" required by `GEMINI.md`.

## 2. Medium Concern (Reusability & Patterns)
*   **Status Badge Duplication:** `ActivityDetail` and `Marketplace` use ad-hoc Tailwind classes for status indicators (`APPROVED`, `PENDING`, etc.) instead of a shared `StatusBadge` component.
*   **Smart Component Overload:** Pages are performing raw `useMutation` calls. This logic should be moved into domain-specific hooks (e.g., `useActivityActions.ts`).
*   **Avatar Styling:** Design system mandates tier-specific border colors, but these are currently implemented as textual labels in the sidebar rather than CSS-driven rings on the `Avatar` component.

## 3. Low Concern (UX Polish)
*   **Empty States:** Marketplace empty state is a simple div with a button; it deviates from the "Professional" tone by lacking visual depth (e.g., illustrations or better typography).
*   **Loading States:** Some pages use simple "Loading..." text while others use Tailwind `animate-pulse` skeletons. Inconsistent implementation of loading shimmers.
