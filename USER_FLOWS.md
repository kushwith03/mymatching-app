# USER FLOWS

## 1. Onboarding & High-Trust Identity
1.  **Splash:** Value proposition ("Find your next badminton partner").
2.  **Auth:** OTP Login (HttpOnly Cookies established transparently).
3.  **Profile Mini-Setup:** Name, Gender, Age, and 1 Photo (Mandatory).
4.  **Interests Selection:** Users pick 3-5 categories to personalize their feed.
5.  **New User Status:** User profile displays "New User" badge (no RS) until 3 activities are completed.

## 2. The Discovery Journey (The Participant)
1.  **Feed (Split View):** View activities in a side-by-side List and Map view. Host Trust Tier is visible at a glance.
2.  **Filter Sidebar:** Persistent filtering for "Right Now", "Today", "This Weekend", "Distance".
3.  **Activity Detail:** Trust information outranks media. Host quality and verification status are immediately visible.
4.  **Join Request Flow (Accountability):** 
    *   Click "Join".
    *   View "Reliability Commitment" screen: "I understand that a no-show will drop my score and may lead to a 24-hour ban."
    *   Must check-box acknowledgement of rules.
    *   Confirm Request.

## 3. The Trust Dashboard (Progression)
1.  **Trust Snapshot:** View current Tier (e.g., Reliable Member) and progress bar to next milestone.
2.  **Reputation History:** Chronological log of check-ins, ratings, and reliability points.
3.  **Tier Benefits:** Clear list of what being a "Trusted" or "Elite" member unlocks (e.g., Priority Join, Hosting large events).

## 3. The Organizer Journey
1.  **Activity Creation:** 
    *   Step 1: Category & Sub-category.
    *   Step 2: Location (Map Search) & Time.
    *   Step 3: Description, Requirements, & Max Participants.
2.  **Applicant Review:** Web Push Notification -> View Profile -> Review "Reliability Score" -> Approve/Reject.
3.  **Coordination:** Enter group chat once 1+ participant is approved.

## 4. The Check-in Flow (Dual-Verification)
1.  **Arrival:** 30 minutes before start, user receives a Web Push reminder.
2.  **Primary Action:** Participant clicks "I'm Here" on the Activity screen. Browser requests GPS permission. Validated if < 100m.
3.  **Fallback Action:** If GPS fails, participant tells Host. Host opens Organizer Dashboard and clicks "Verify Attendance" for that participant.

## 5. Post-Activity Loop (Trust Building)
1.  **Event Completion:** Scheduled end-time passes, status shifts to `COMPLETED`.
2.  **Automated Penalties:** Worker process assigns `NO_SHOW` to anyone missing check-in.
3.  **Rating Prompt:** "How was your game with Rahul?" (Must rate as Host or Participant).
4.  **Mutual Review:** Ratings only public once both sides review or 48 hours pass.
5.  **Moderation:** Users can click "Report" or "Block" directly from the post-game summary or chat.
