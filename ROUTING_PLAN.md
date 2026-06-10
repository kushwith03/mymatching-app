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
*   **Main Navigation (Left Sidebar - Persistent):**
    1. **Marketplace** (`/`)
    2. **My Activities** (`/activities`)
    3. **Trust Dashboard** (`/trust`)
    4. **Profile** (`/profile/me`)
    5. **Notifications** (`/notifications`)
*   **Top Bar:** Search icon, Quick-Filter, User Trust Snapshot.
