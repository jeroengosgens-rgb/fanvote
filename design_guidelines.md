# Design Guidelines: BestPlayer - Football Player Rating App

## Design Approach
**System-Based Approach**: Material Design principles adapted for sports content consumption and data management. Drawing inspiration from modern sports platforms like FotMob and ESPN for familiar, utility-focused patterns that prioritize quick access to match data and efficient voting workflows.

**Core Principles**:
- Mobile-first design (users will access during/after matches)
- Clear information hierarchy for match data and rankings
- Streamlined voting flow with minimal friction
- Prominent sponsor integration without disrupting UX
- Brand colors derived from TokenSports logo (light blue & dark blue)

---

## Color Palette

**Primary Brand Colors** (from TokenSports logo):
- **Light Blue/Cyan**: `#00A8E8` (HSL: 193, 100%, 45%) - Primary action color, CTAs, links
- **Dark Blue**: `#003566` (HSL: 210, 100%, 20%) - Secondary actions, headers, emphasis
- **White**: `#FFFFFF` - Backgrounds, primary foreground on colored buttons

**Semantic Colors**:
- **Success/Positive**: Green variants for confirmations
- **Warning**: Orange/yellow for alerts
- **Destructive**: Red for delete/cancel actions
- **Neutral Grays**: For borders, backgrounds, and secondary text

**Usage Guidelines**:
- Use Light Blue for primary buttons, active states, and important CTAs
- Use Dark Blue for secondary buttons, navigation highlights, and headers
- Maintain WCAG AA contrast ratios (4.5:1 minimum for text)
- Reserve pure white for text on colored backgrounds

---

## Typography System

**Font Stack**: Roboto (via Google Fonts CDN) for primary interface, supplemented with Inter for numerical data

**Hierarchy**:
- Page titles: text-4xl font-bold (36px)
- Section headers: text-2xl font-semibold (24px)
- Match titles: text-xl font-medium (20px)
- Player names: text-lg font-medium (18px)
- Body text: text-base (16px)
- Meta information (timestamps, vote counts): text-sm (14px)
- Labels and captions: text-xs font-medium uppercase tracking-wide (12px)

---

## Layout System

**Spacing Units**: Tailwind units of 2, 4, 6, 8, 12, and 16 for consistent rhythm

**Grid Structure**:
- Container: max-w-7xl mx-auto px-4 md:px-6
- Card spacing: gap-6 on mobile, gap-8 on desktop
- Section padding: py-8 on mobile, py-12 on desktop
- Component internal spacing: p-4 to p-6

**Breakpoints**:
- Mobile: base (< 768px)
- Tablet: md (768px+)
- Desktop: lg (1024px+)

---

## Component Library

### Navigation
**Header**: Sticky top navigation with app logo, language selector, and menu icon for mobile
- Desktop: Horizontal navigation with "Matches", "Rankings", "Add Match" links
- Mobile: Hamburger menu with slide-out drawer
- Height: h-16

### Match Cards
**List View**: Grid layout (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)
- Card structure: Elevated container with shadow-md, rounded-lg
- Header section: Team names (Home vs Away), match date/time, venue
- Body: Player count indicator, current top 3 players preview
- Footer: "Vote Now" CTA button, sponsor logo strip (2-4 small logos inline)
- Padding: p-6
- Hover state: Subtle lift with shadow-lg transition

### Voting Interface
**Full-Screen Modal/Dedicated Page**:
- Step 1: Team selection tabs (Home/Away)
- Step 2: Player selection grid with search/filter
  - Grid: grid-cols-2 md:grid-cols-3 lg:grid-cols-4
  - Player cards: Image placeholder, name, position, selection state
- Step 3: Rank assignment
  - Three distinct slots: "Best Player", "Second Best", "Third Best"
  - Drag-and-drop or tap-to-assign mechanism
  - Visual differentiation: Slot 1 (largest), Slot 2 (medium), Slot 3 (standard)
- Submit button: Full-width at bottom with vote confirmation

### Rankings Display
**Leaderboard Component**:
- Top 3 podium style: Visual hierarchy with 1st place elevated, 2nd and 3rd flanking
- Detailed list below: Position number, player image, name, team badge, points breakdown
- Point calculation visible: "(Best: 15, Second: 8, Third: 3) = 26 points"
- Grid columns: Position | Player | Team | Points breakdown | Total

### Match Management (Admin)
**Multi-Step Form**:
- Step 1: Match details (teams, date, venue)
- Step 2: Add players for both teams
  - Two-column layout: Home team list | Away team list
  - Quick add form at top of each column
  - Player rows: Name input, position selector, remove button
- Step 3: Add sponsors
  - Upload sponsor logo, sponsor name, link (optional)
  - Grid preview of added sponsors with edit/remove actions
- Progress indicator at top showing current step

### Sponsor Showcase
**Sponsor Bar**: Horizontal scrolling container on match detail pages
- Logos: h-12 to h-16 with grayscale filter, hover to full-color
- Spacing: gap-8 between logos
- Subtle border-top and border-bottom separation

---

## Page Layouts

### Home/Match List Page
- Hero banner: App introduction with featured match or current live match (h-64)
- Filter/Sort bar: Tabs for "All", "Live", "Upcoming", "Past" matches
- Match grid: Responsive card layout as described above
- Pagination or infinite scroll at bottom

### Match Detail Page
- Header: Team matchup with scores (if completed), date/time, venue
- Sponsor bar beneath header
- Tabs: "Vote", "Rankings", "Teams & Players"
- Vote tab: Voting interface as described
- Rankings tab: Leaderboard component
- Teams tab: Two-column player roster display

### Add Match Flow
- Breadcrumb navigation showing progress
- Each step occupies full content area with clear next/back actions
- Form validation with inline error states

---

## Icons & Assets

**Icon Library**: Material Icons (via CDN)
- Common icons: home, sports_soccer, emoji_events (trophy), person, add, close, menu, language, chevron_right

**Images**: 
- Team logos: 48x48px minimum, displayed as rounded squares
- Player images: Circular avatars, 64x64px in lists, 128x128px in voting interface
- Sponsor logos: Variable width, max height 64px, responsive scaling

**Placeholder Strategy**: 
- Team logos: Generic shield icon with team initial
- Player images: Silhouette icon or team colors

---

## Interactions & Microinteractions

**Minimal Animation**:
- Page transitions: Fade in (200ms)
- Card hover: Lift with shadow transition (150ms)
- Button press: Scale down slightly (transform: scale(0.98))
- Modal/drawer entry: Slide in (250ms ease-out)
- Toast notifications: Slide down from top (200ms)

**Loading States**:
- Skeleton screens for match lists and rankings
- Spinner for form submissions
- Progress bar for multi-step flows

---

## Responsive Behavior

**Mobile (< 768px)**:
- Single-column layouts throughout
- Sticky CTA buttons at bottom of screen
- Simplified player cards (name + position only)
- Collapsible sections for rankings details

**Tablet (768px - 1023px)**:
- Two-column match grid
- Side-by-side team rosters
- Expanded player card information

**Desktop (1024px+)**:
- Three-column match grid
- Full leaderboard with all columns visible
- Persistent navigation (no hamburger menu)

---

## Accessibility

- Form labels always visible (no placeholder-only inputs)
- Focus indicators on all interactive elements (ring-2 ring-offset-2)
- Alt text for all team/player images
- ARIA labels for icon-only buttons
- Keyboard navigation support throughout voting flow
- Screen reader announcements for dynamic content updates (vote confirmations, ranking changes)