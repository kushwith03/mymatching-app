# Frontend Component Guide

This document outlines the major React components that form the backbone of the MyMatching application. It explains their purpose, primary props, dependencies, and intended usage.

---

## 1. `ActivityCard` (`src/components/activities/ActivityCard.tsx`)

### Purpose
The primary visual unit for discovering activities. It displays the summary of an activity including title, location, time, category, host trust signals, and urgency indicators.

### Props
- `activity` (Activity Interface): The complete activity data object.
- `onClick` (Function): Optional callback when the card is clicked.
- `variant` (Enum: 'default' | 'featured' | 'compact'): Determines the layout and padding of the card.

### Dependencies
- Uses the `<Card />`, `<Badge />`, and `<Button />` UI primitives.
- Depends on `date-fns` for relative time formatting (e.g., "Starts in 2h").

### Usage Example
```tsx
<ActivityCard 
  activity={activityData} 
  variant="default" 
  onClick={() => navigate(`/activities/${activityData.id}`)} 
/>
```

### Future Improvements
- **Current Implementation:** Displays basic trust indicators and location.
- **Planned Improvements:** Integration with a new `Skeleton` layout during infinite scroll pagination.
- **Future Vision:** Add inline swiping actions (for mobile Native apps) to quickly save or hide activities.

---

## 2. `Marketplace` (`src/pages/marketplace/Marketplace.tsx`)

### Purpose
The core discovery engine. It orchestrates the Split-View layout (List + Map) on desktop and toggles between views on mobile. It handles complex geospatial query parameters.

### Props
- None (Route-level component).

### Dependencies
- `useActivitiesQuery`: Custom hook to fetch paginated/geospatial activity data.
- `<ActivityLocationMap />`: The Leaflet-based map widget.
- `<FilterBar />`: For category, time, and "Need Players Now" toggle states.

### Usage Example
Mounted via React Router at the index route `/`.

### Future Improvements
- **Current Implementation:** Uses basic cursor pagination and chronological/urgency sorting.
- **Planned Improvements:** Implement the strict Base-8 fluid grid for the list view to prevent edge clipping on ultra-wide monitors.
- **Future Vision:** Introduce AI-driven sorting to rank activities based on the user's past participation history (affinity scoring).

---

## 3. `TrustDashboard` (`src/pages/trust/TrustDashboard.tsx`)

### Purpose
The financial-portfolio-style dashboard displaying a user's "Resume of Trust." It visualizes the Reliability Score (0-1000), Verification Tiers, and historical attendance metrics.

### Props
- None (Route-level component).

### Dependencies
- `useTrustProfile`: Custom hook fetching the user's aggregate trust data and history.
- `<ReliabilityScoreCard />`: Displays the responsive SVG gauge.
- `<TrustPortfolio />` & `<ProfilePerformanceStats />`: Specialized visual data display components.

### Usage Example
Mounted via React Router at `/trust`.

### Future Improvements
- **Current Implementation:** Responsive layout utilizing precise SVG `viewBox` scaling.
- **Planned Improvements:** Add deeper Gamification banners (Levels, Streaks) once the backend engine is ready.
- **Long-Term Vision:** Allow users to export a verified "Trust Passport" (PDF or Public Link) to use on external platforms.

---

## 4. `AppLayout` (`src/components/layout/AppLayout.tsx`)

### Purpose
The global shell for authenticated users. It provides the persistent Desktop Sidebar Navigation (280px width) and the responsive Mobile Bottom Bar.

### Props
- `children` (ReactNode): The nested route components to render.

### Dependencies
- `useAuthStore` (Zustand): To fetch the current user's avatar and basic info.
- `<Sidebar />` / `<BottomNav />`: The responsive navigation elements.

### Usage Example
```tsx
<AppLayout>
  <Outlet />
</AppLayout>
```

### Future Improvements
- **Current Implementation:** A static sidebar.
- **Planned Improvements:** Fix the known legacy technical debt related to unnecessary re-renders (`set-state-in-effect`) which occasionally causes performance hiccups.
- **Long-Term Vision:** Add persistent real-time chat widgets (like Discord or Linear) to the sidebar for instant coordination.

---

## 5. `ActivityFormSections` (`src/pages/activities/components/ActivityFormSections.tsx`)

### Purpose
Breaks down the massive "Create/Edit Activity" form into modular, focused cognitive blocks to reduce user friction. 

### Props
- `control` (React Hook Form Control): For registering inputs.
- `errors` (React Hook Form Errors): For displaying validation states.
- `watch` (React Hook Form Watch): To observe conditional fields (e.g., if Category = Travel, show ID Verification requirement).

### Dependencies
- `react-hook-form`: Core form management.
- `zod`: Schema validation.

### Usage Example
```tsx
<ActivityFormSections.Logistics control={control} errors={errors} />
<ActivityFormSections.TrustRequirements control={control} watch={watch} />
```

### Future Improvements
- **Current Implementation:** Functional, but relies on standard inputs.
- **Planned Improvements:** Introduce inline map-clicking for precise PostGIS coordinate generation rather than text-based address search.
- **Future Vision:** Add auto-suggest for fields (e.g., "Based on your history, suggest 5 PM at Koramangala Turf").
