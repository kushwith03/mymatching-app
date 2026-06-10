# DESIGN SYSTEM - Atomic Strategy

## 1. Atoms (Basic UI Elements)
*   **Button:** Primary (Filled Deep Green), Secondary (Outline Muted Blue), Ghost (Text-only).
*   **Action Toggles:** "I'm Here" (Check-in), "Verify Attendance" (Host Override).
*   **Input:** Text input, Search bar with prefix icon, Map-picker trigger.
*   **Badge:** Skill level (Beginner/Adv), Status (DRAFT/OPEN/FULL/ONGOING/COMPLETED), Category.
*   **Trust Badges (The Hierarchy):**
    *   **New Member:** Silver (RS N/A, < 3 activities).
    *   **Reliable Member:** Green (RS > 4.0, 3+ activities).
    *   **Trusted Member:** Gold (RS > 4.5, 10+ activities).
    *   **Elite Member:** Platinum (RS > 4.8, 25+ activities).
*   **Avatar:** Circular with Trust Tier border color.

## 2. Molecules (Component Groups)
*   **Activity Card (Desktop):** Wide format. Left: Image. Middle: Title, Trust Tier of Host, Date/Time. Right: Fill rate & Join status.
*   **Trust Snapshot:** Sidebar component showing current RS, Tier, and next milestone.
*   **User Mini-Card:** Avatar, Name, Bifurcated Rating (Host Stars vs Participant Stars), "Trust Badge".
*   **Chat Bubble:** Sent/Received states, timestamp, read receipts.
*   **Filter Sidebar:** Persistent vertical list of tags (Today, Weekend, Activity Type).

## 3. Organisms (Complex Structures)
*   **Split-View Feed:** Left 40% scrollable cards, Right 60% persistent Google Map.
*   **Trust Dashboard:** Visual progression map from New Member to Elite. Trust history log.
*   **Applicant/Waitlist List:** Row-based list with Approve/Reject actions and prominent Reliability Scores.
*   **Profile Header:** Stats (Activities hosted, activities joined, host rating, participant rating, trust tier).
*   **Join Modal:** "Commitment Step" - requires check-box acknowledgement of reliability rules before requesting.

## 4. Layouts
*   **Primary App Layout:** 
    *   **Sidebar (280px):** Persistent navigation (Marketplace, My Activities, Trust Dashboard, Profile).
    *   **Main Content:** Fluid area for Split-View or Dashboards.
    *   **Activity Detail Layout:** Hero Trust Info (Host credibility first), then Description, then Gallery.
