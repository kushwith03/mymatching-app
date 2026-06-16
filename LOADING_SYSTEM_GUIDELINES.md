# Loading System Guidelines

These guidelines define the loading experience standards for MyMatching.

## 1. Zero Layout Shift
Loading states must occupy the exact dimensions as the final rendered content.
- Use fixed heights or aspect ratios for skeletons.
- Never use generic text (e.g., "Loading...") that will suddenly be replaced by a large card.

## 2. No Centered Spinners on Empty Screens
- Centered spinners (`animate-spin`) are strictly prohibited for full-page or section loading.
- Use spinners only for inline button states (e.g., "Submitting...").

## 3. Structural Fidelity
- Skeletons must visually resemble the data they replace.
- Use circular placeholders for avatars.
- Use multi-line varying width placeholders for text blocks.
- Include placeholders for primary action buttons.

## 4. Performance
- Use CSS-only animations (`animate-pulse` or shimmer effects).
- Do not use heavy GIF/video loaders.
- Ensure skeletons are lightweight and load instantly before any JS logic.

## 5. Graceful Degradation
- If a specific component skeleton is unavailable, fallback to a generic `CardSkeleton`, but never an empty screen.
