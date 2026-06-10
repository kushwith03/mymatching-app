# DESIGN SYSTEM - Atomic Strategy

## 1. Atoms (Basic UI Elements)
*   **Button:** Primary (Filled), Secondary (Outline), Ghost (Text-only).
*   **Input:** Text input, Search bar with prefix icon, Map-picker trigger.
*   **Badge:** Skill level (Beginner/Adv), Status (Open/Full), Category (Sports/Travel).
*   **Avatar:** Circular with "Online" indicator and "Verified" checkmark option.

## 2. Molecules (Component Groups)
*   **Activity Card:** Image/Icon, Title, Date/Time, Distance, Participant count bubble.
*   **User Mini-Card:** Avatar, Name, Rating stars, "Common Interests" tag.
*   **Chat Bubble:** Sent/Received states, timestamp, read receipts.
*   **Filter Pill:** Scrollable horizontal list of tags.

## 3. Organisms (Complex Structures)
*   **Activity Feed:** Virtualized list for performance.
*   **Map Interface:** Google Maps integration with custom markers for different activity types.
*   **Applicant List:** Row-based list with Approve/Reject actions.
*   **Profile Header:** Stats (Activities joined, rating, reliability score).

## 4. Layouts
*   **Safe-Area Layout:** Ensures UI doesn't clip on iPhones/Android notches.
*   **Empty States:** "No activities found in your area" with a "Create One" CTA.
*   **Loading Shimmers:** Skeleton screens for Feed and Profile.
