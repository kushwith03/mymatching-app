# DESIGN SYSTEM - Atomic Strategy

## 1. Atoms (Basic UI Elements)
*   **Button:** Primary (Filled), Secondary (Outline), Ghost (Text-only).
*   **Action Toggles:** "I'm Here" (Check-in), "Verify Attendance" (Host Override).
*   **Input:** Text input, Search bar with prefix icon, Map-picker trigger.
*   **Badge:** Skill level (Beginner/Adv), Status (DRAFT/OPEN/FULL/ONGOING/COMPLETED), Category.
*   **Trust Badge:** "New User" (Silver), "Verified" (Gold Checkmark).
*   **Avatar:** Circular with "Online" indicator.

## 2. Molecules (Component Groups)
*   **Activity Card:** Image/Icon, Title, Date/Time, Distance, Participant count bubble, "Waitlist Available" tag.
*   **User Mini-Card:** Avatar, Name, Bifurcated Rating (Host Stars vs Participant Stars), "Common Interests" tag.
*   **Chat Bubble:** Sent/Received states, timestamp, read receipts.
*   **Filter Pill:** Scrollable horizontal list of tags.

## 3. Organisms (Complex Structures)
*   **Activity Feed:** Virtualized list for performance.
*   **Map Interface:** Google Maps integration with custom markers for different activity types.
*   **Applicant/Waitlist List:** Row-based list with Approve/Reject/Promote actions.
*   **Profile Header:** Stats (Activities hosted, activities joined, host rating, participant rating, new user status).
*   **Moderation Modals:** "Report User" and "Block User" forms with reason selectors.

## 4. Layouts
*   **Layout:** Desktop-first multi-column layout. Use a grid system that scales to 1920px. Left-hand navigation sidebar for primary app sections.
*   **Empty States:** "No activities found in your area" with a "Create One" CTA.
*   **Loading Shimmers:** Skeleton screens for Feed and Profile.
