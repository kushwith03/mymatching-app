# ROUTING PLAN

## Public Routes
*   `/login`: OTP Entry.
*   `/verify`: OTP Verification.
*   `/onboarding`: Profile setup (If new user).

## Protected Routes (Authenticated)
*   `/`: Home / Discovery Feed (Default: Sports).
*   `/travel`: Dedicated travel activity feed.
*   `/activities/create`: Multi-step activity creation form.
*   `/activities/:id`: Activity Detail view.
*   `/activities/:id/manage`: Organizer-only view (Applicant list).
*   `/chat`: List of all active chats.
*   `/chat/:id`: Specific activity/private chat room.
*   `/profile/me`: Personal profile and activity history.
*   `/profile/:id`: Public view of other users.
*   `/settings`: Notifications, Account deletion, Privacy.

## Navigation System
*   **Main Navigation (Desktop Viewports):**
    1. Explore (Feed)
    2. Travel (Discovery)
    3. Create (+) - Floating Action Button
    4. Messages (Chat)
    5. Profile
*   **Top Bar:** Search icon, Filter icon, Notification bell.
