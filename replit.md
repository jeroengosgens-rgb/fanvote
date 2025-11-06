# FanVote - Vote & Predict Football Matches

## Overview
FanVote is a football engagement platform designed for fans to vote for the best players in matches and predict match outcomes, featuring real-time rankings and predictions leaderboard in English. Inspired by sports platforms like FotMob and ESPN, it boasts a mobile-first design and integrates sponsor promotions. The platform aims to provide an engaging experience for football enthusiasts with voting, predictions, and social sharing features, built with a modern tech stack to ensure scalability and a rich user interface.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Frameworks**: React 18 with TypeScript, Vite for build/development, Wouter for routing.
- **UI/UX**: Mobile-first responsive design, Radix UI primitives for accessibility, shadcn/ui for components, Tailwind CSS for styling with custom design tokens, Material Design principles, custom CSS variables for theming.
- **State Management**: TanStack Query for server state management and caching.
- **Form Handling**: React Hook Form for forms, Zod for validation, Drizzle-Zod for type-safe schemas.
- **Design System**: Roboto/Inter fonts (Google Fonts), Material Icons, hierarchical typography, consistent spacing.
- **Language**: Bilingual application supporting English and Dutch. LanguageContext infrastructure with comprehensive translations, LanguageSelector visible in header as globe icon for easy language switching. User's language preference persists in localStorage.

### Backend
- **Server**: Express.js with Node.js (ES modules).
- **API**: RESTful API (`/api` prefix), JSON format, request logging, body parsing.
- **Environment**: Vite middleware for development, pre-built static assets for production.

### Data Storage
- **Database**: PostgreSQL (Neon Database Serverless driver) via `DATABASE_URL`.
- **ORM**: Drizzle ORM for type-safe queries, Drizzle Kit for schema migrations.
- **Data Models**:
    - **Matches**: Teams, logos, date, `matchDateTime` (timestamp), venue, dynamic status, configurable half durations (firstHalfDuration, secondHalfDuration), match format (11v11, 9v9, 7v7, 5v5).
    - **Players**: Name, position, jersey number, team, photo, starting status (isStarting: 1 for starting lineup, 0 for substitutes).
    - **Sponsors**: Match-specific with logo and link.
    - **Votes**: Session-based, three-tier voting (best, second, third).
    - **Partners**: Global partners for homepage footer.
    - **Users**: Authenticated users with roles (organization, coach, team_manager, player, parent, fan).
    - **Follows**: User-match relationships.
    - **Reactions**: User reactions (like, love, fire, clap) to matches.
    - **Comments**: User comments on matches with CRUD support.
    - **Timeline Events**: Match progress tracking (halves, goals with player and assist details, substitutions with playerIn/playerOut, halftime, full time).
    - **Predictions**: User predictions for matches including halftime score, final score, first goal minute, first goal scorer, and first scoring team. Predictions open 1 week before match and close at kickoff.
- **Schema Validation**: Zod schemas derived from Drizzle tables with nullable fields for optional data.

### Authentication and Authorization
- **User Authentication**: Replit Auth (OIDC). Custom `/api/user` endpoint for user status.
- **User Roles**: Organization, coach, team_manager, player, parent, fan.
- **Vote Constraints**: One vote per session per match, three-tier system, voting deadline (3 hours after match start).
- **Engagement System**: Users can follow matches, react (4 types), and comment (full CRUD). All features require authentication. Real-time updates via React Query.

### Match-Scoped Roles System (Phase 2 Completed)
- **Automatic Role Assignment**: Match creator automatically receives Moderator and Team A Editor roles.
- **Role Types**:
  - **Moderator**: Full control - can manage timeline, edit both lineups, delete match, manage invites, lock lineups.
  - **Team A Editor**: Can edit Team A lineup and substitutes only (automatically assigned to creator).
  - **Team B Editor**: Can edit Team B lineup and substitutes only (invited via token system).
- **Token-Based Invites**: Moderators can create secure invite links (SHA-256 hashed tokens, 48-hour validity) for Team B editors.
- **Access Management UI**: Dialog component on match detail page (visible to moderators only) shows current roles, active invites, and invite creation.
- **Invite Acceptance**: Dedicated `/invite/:token` route accepts invites, validates token, assigns role, and redirects to match.
- **Permission Helpers**: Server-side utilities (`server/permissions.ts`) provide role checking (`canEditLineup`, `canManageTimeline`, `hasRole`, etc.).
- **API Routes**: 
  - `GET /api/matches/:id/permissions` - Get current user permissions for a match
  - `GET /api/matches/:id/roles` - List all roles for a match
  - `GET /api/matches/:id/invites` - List invites (moderators only)
  - `POST /api/matches/:id/invites` - Create invite link (moderators only)
  - `POST /api/invites/:token/accept` - Accept invite and assign role
  - `DELETE /api/invites/:id` - Revoke invite (moderators only)
- **Database Tables**:
  - **match_roles**: User-match-role assignments with timestamps
  - **invites**: Token-based invitations with expiry, acceptance, and revocation tracking
  - **audit_log**: Tracks critical actions (match creation, role grants, invite revocations)
  - **match_locks**: Future lineup locking mechanism (10 min before KO)
- **Backward Compatibility**: Existing matches work without roles (optional `createdByUserId` field on matches table).
- **Security**: Tokens hashed with SHA-256 before storage, never exposed after creation. Invites validate expiry, revocation, and single-use constraints.

### Permission Enforcement System (Phase 3 Completed)
- **Lineup Lock Enforcement**: Team A/B Editors cannot edit lineups 10 minutes before match kickoff. Moderators always bypass lineup lock.
- **Timeline Restrictions**: Only Moderators can add, edit, or delete timeline events. Team A/B Editors and Fans have read-only access to timeline.
- **Match Delete Restrictions**: Only Moderators can delete matches. All other roles receive 403 Forbidden.
- **Team Boundary Enforcement**: Team A Editors can only create/edit/delete Team A (home) players. Team B Editors can only create/edit/delete Team B (away) players. Moderators can edit both teams.
- **UI Permission Integration**: EditMatch page shows team-scoped tabs based on role (Team A/B Editors see only their team tab, Moderators see both). Delete match button visible only to Moderators. Timeline admin controls visible only to Moderators.
- **Critical Bug Fixes**:
  - **Authentication Fix**: All permission checks now correctly use `req.user.claims.sub` (OIDC user ID) instead of `req.user.id` (undefined). This fix was applied to all player CRUD routes, timeline routes, and match delete route.
  - **Team Mapping Fix**: Added `mapTeamToRole()` helper function to convert player.team values ("home"/"away") to role team values ("A"/"B") for permission checking. Applied to all player CREATE/UPDATE/DELETE routes to properly enforce team boundaries.
- **Permission Helper Functions** (server/permissions.ts):
  - `isLineupLocked(matchDateTime)`: Returns true if within 10 minutes of kickoff
  - `canEditLineup(userId, matchId, team)`: Checks if user can edit specific team's lineup (considers lock, role, team boundary)
  - `canManageTimeline(userId, matchId)`: Returns true only for Moderators
  - `canDeleteMatch(userId, matchId)`: Returns true only for Moderators
- **E2E Test Coverage**: Comprehensive Playwright tests validate all permission scenarios (Moderator full access, Team A/B Editor restrictions, Fan no access, lineup lock enforcement, team boundary enforcement).

### Design Choices
- **Color Palette**: TokenSports style with primary (#00A8E8) and secondary (#003566).
- **Feature Cards**: Themed color schemes (amber/gold for Top 3, red/pink for Live, emerald/teal for Global).
- **Bulk Import**: Textarea for player import, position selection via dropdowns, status selection for all imported players (Basisspelers/Wissels).
- **Footer**: F1-inspired design with app download badges, navigation, social media.
- **Voting Deadline**: Automatic closure 3 hours post-match start, calculated server-side using `matchDateTime`.
- **Dynamic Match Status**: Status determined by timeline events (priority 1) or time-based calculation (priority 2). Manual control via timeline: match is "live" when startFirstHalf or startSecondHalf event exists, and "completed" when endMatch event exists. Falls back to time-based calculation if no timeline events present.
- **Match Editing**: Full CRUD support for matches, players, and sponsors. Edit page accessible via pencil icon on match detail page. Handles both legacy (date string) and new (matchDateTime) formats. Conditional updates preserve existing data when fields are empty. Match format and player starting status can be edited.
- **Match Timeline**: Live match progress tracking with event types (start/end halves, halftime, goals, substitutions). Manual match control: administrators can manually start halves and end match via timeline events, overriding automatic time-based status. Goal events include team, player name, and optional assist player (using special "__none__" value for no assist to avoid empty SelectItem values). Assist player selector automatically excludes goal scorer. Substitution events include team, playerIn (green color), and playerOut (red color). Only authenticated users can add/edit/delete events. Color-coded event display (goals in green, substitutions in purple, halftime in amber, starts in blue, ends in red). Timeline visible on match detail page in chronological order. Goals with assists displayed on homepage match cards as "Scorer (Assist)" format. Substitutions are NOT displayed on homepage match tiles (timeline detail only).
- **Match Configuration**: Configurable half durations during match creation (1-60 minutes each, default 45 minutes). Stored in firstHalfDuration and secondHalfDuration fields. Match format selection (11v11, 9v9, 7v7, 5v5) helps organize lineup formation.
- **Player Status**: Players can be designated as "Basisspeler" (starting lineup, isStarting=1) or "Wissel" (substitute, isStarting=0). Status is selectable during match creation (both single and bulk import) and when adding players via edit page. Status displayed with badges (default variant for Basis, secondary variant for Wissel).
- **Social Sharing**: Square image (1080x1080px) generation for Instagram/Facebook/TikTok/WhatsApp. ShareImageButton with dropdown menu offers download or direct WhatsApp share. ShareImageTemplate renders match details (teams, scores, goals, top 3 players) with official BestPlayers logo integration. Uses html2canvas for image generation. WhatsApp share uses api.whatsapp.com for mobile/desktop compatibility. No emoji in templates - uses Lucide icons (Target, MapPin) for visual elements.
- **Match Predictions System**: Fans can predict match outcomes 1 week before kickoff. Predictions close when match starts. Features include: halftime score (2 points each team), final score (3 points each team), first goal minute (3 points if within ±5 minutes), first goal scorer (5 points), first scoring team (2 points). Users can update predictions until kickoff. PredictionsCard component displays form before match and locked prediction after kickoff. Global leaderboard at `/predictions` shows top predictors with total points, correct predictions count, and accuracy percentage. Leaderboard accessible via header navigation with Trophy icon. Points system encourages engagement and rewards prediction accuracy.
- **Progress Tracking System**: MatchProgressBar component displays participant completion status on match detail pages. Shows progress for 4 prediction items (halftime score, final score, first goal minute, first goal scorer) and 2 vote types (player vote for best 3 players, goal of the match vote). Uses visual indicators (checkmarks for completed, circles for pending) and progress bar showing percentage completion. Only visible to authenticated users. Helps participants track what actions they still need to complete for each match. API endpoints `/api/matches/:id/vote/status` and `/api/matches/:id/goal-vote/status` check completion status using session-based tracking.

## External Dependencies

### Third-Party Services
- Google Maps JavaScript API (@vis.gl/react-google-maps)
- Google Places Autocomplete
- Google Fonts CDN (Roboto, Inter)
- Material Icons (Google Fonts)

### Asset Management
- Static assets stored in `attached_assets/generated_images/` (team logos, player photos, sponsor images).

### UI Component Libraries
- Radix UI (various packages)
- cmdk (command palette)
- react-day-picker (calendar)
- Lucide React (icons)
- embla-carousel-react (carousel)
- recharts (potential data visualization)
- html2canvas (image generation for social sharing)

### Development Tools
- Replit-specific plugins: `vite-plugin-runtime-error-modal`, `vite-plugin-cartographer`, `vite-plugin-dev-banner`.
- PostCSS with Tailwind CSS and Autoprefixer.
- esbuild (server-side bundling).
- tsx (TypeScript execution).

### Utilities
- date-fns
- clsx, tailwind-merge, class-variance-authority
- nanoid