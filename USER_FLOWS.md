# USER FLOWS

## 1. Onboarding & High-Trust Identity
1.  **Splash:** Value proposition ("Find your next badminton partner").
2.  **Auth:** OTP Login (HttpOnly Cookies established transparently).
3.  **Profile Mini-Setup:** Name, Gender, Age, and 1 Photo (Mandatory).
4.  **Interests Selection:** Users pick 3-5 categories to personalize their feed.
5.  **New User Status:** User profile displays "New User" badge (no RS) until 3 activities are completed.

## 2. The Discovery Journey (The Participant)
1.  **Feed (Split View):** View activities in a side-by-side List and Map view (Desktop optimized).
2.  **Filter:** Quick tags for "Today", "This Weekend", "Sports", "Travel".
3.  **Activity Detail:** Deep dive into description, participant list, and organizer's Host Rating.
4.  **Action:** 
    *   If `OPEN`: Click "Request to Join" (optional Intro Message).
    *   If `FULL`: Click "Join Waitlist".
5.  **Pending State:** Visual confirmation that the organizer is reviewing or queue position on the Waitlist.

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
