# Project Workflow (GSD-PI Inspired)

To ensure we maintain a pristine codebase, minimize merge conflicts, and ship features reliably, we follow a strict **Milestone → Slice → Task** architecture for all new development.

## 1. Milestones (The "Epic")
A Milestone is a major, user-facing feature or architectural overhaul. 
*Example: "Phase 3: Real-time Group Chat & Messaging Hub"*
- Milestones are tracked at a high level in our documentation (`ULTIMATE_PRODUCT_BLUEPRINT.md`).
- We never attempt to build an entire milestone in a single sitting or a single Pull Request.

## 2. Slices (The "Unit of Delivery")
A Slice is a vertical chunk of a Milestone that delivers end-to-end value. 
*Example: "Implement WebSocket connection and basic 1:1 text messages"*
- **Rule of Thumb:** A slice must be small enough to be reviewed and merged in a single Pull Request (PR) by Aditya or Kushwith.
- Slices enforce isolation: Backend APIs, DB migrations, and Frontend UI for that specific slice are built and tested together.
- This prevents the "Big Bang" merge conflict nightmare.

## 3. Tasks (The "Atomic Steps")
A Task is an individual, atomic step required to complete a Slice.
*Example: "Create `messages` table migration", "Write `chat.service.ts`", "Build `MessageBoard.tsx` UI"*
- Tasks are executed sequentially.
- We update `STATUS.md` and our active `task.md` checklist as we progress through tasks.

---

## The Development Loop
Whenever a new feature is requested, we will not immediately start writing code. Instead, we will:
1. **Define the Slice:** Explicitly agree on the vertical slice we are building today.
2. **List the Tasks:** Map out the exact files to be created/modified.
3. **Execute:** Run through the tasks systematically.
4. **Verify & Handoff:** Test the slice, update `HANDOFF.md`, and prepare for a clean, conflict-free Pull Request.
