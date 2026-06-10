# Frontend Remediation Plan - Maintainability & Modularization

## 1. Domain-Driven Decomposition (Priority 1)
*   **Activity Detail Refactor:** Split `ActivityDetail.tsx` into:
    *   `ActivityHero.tsx`: Title, status, and category.
    *   `ActivityContextCard.tsx`: Sidebar details (Host info, schedule, join button).
    *   `HostManagementDashboard.tsx`: Participant approval and waitlist queue.
    *   `AttendanceVerificationDashboard.tsx`: Manual host override queue.
*   **Domain Hooks:** Create `useParticipation.ts` and `useAttendance.ts` to encapsulate mutations and invalidation logic currently living in components.

## 2. Reusability Foundation (Priority 2)
*   **Shared Components:** Create:
    *   `StatusBadge.tsx`: Shared indicator for Approved/Pending/Waitlisted/Draft.
    *   `Button.tsx`: Adhere to `DESIGN_SYSTEM.md` primary/secondary tokens.
    *   `EmptyState.tsx`: Standard placeholder for empty feeds and dashboards.
    *   `UserAvatar.tsx`: Circular avatar with dynamic tier-based border rings.

## 3. Form Refactor (Priority 3)
*   **CreateActivity Decomposition:** Split the host form into:
    *   `BasicInfoSection.tsx`
    *   `ScheduleSection.tsx`
    *   `LocationSection.tsx`
    *   `CapacitySection.tsx`

## 4. UX & Resilience
*   **Error Pages:** Implement a dedicated `NotFound.tsx` page for invalid route parameters.
*   **Skeleton Sweep:** Standardize loading shimmers across all dashboard panels.
