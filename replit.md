# BestPlayer - Football Player Rating Platform

## Overview

BestPlayer is a football player rating application that allows users to vote for the best, second best, and third best players in matches. The platform displays real-time rankings, supports multiple languages, and integrates sponsor promotions. Built with a modern tech stack, it features a mobile-first design inspired by sports platforms like FotMob and ESPN.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast HMR (Hot Module Replacement)
- Wouter for lightweight client-side routing instead of React Router
- Mobile-first responsive design with breakpoints at 768px (tablet) and 1024px (desktop)

**UI Component System**
- Radix UI primitives for accessible, unstyled components (dialogs, dropdowns, tabs, etc.)
- shadcn/ui component library with "new-york" style configuration
- Tailwind CSS for utility-first styling with custom design tokens
- Material Design principles adapted for sports content consumption
- Custom CSS variables for theming (light/dark mode support)

**State Management & Data Fetching**
- TanStack Query (React Query) for server state management and caching
- Session-based voting system (tracks votes by session ID to prevent duplicate voting)
- Optimistic UI updates disabled (refetchOnWindowFocus and staleTime set to Infinity)

**Form Handling**
- React Hook Form for form state management
- Zod for schema validation via @hookform/resolvers
- Drizzle-Zod integration for type-safe form schemas derived from database models

**Typography & Design System**
- Roboto as primary font, Inter for numerical data (loaded via Google Fonts CDN)
- Material Icons for iconography
- Hierarchical typography scale (text-xs to text-4xl)
- Consistent spacing units (2, 4, 6, 8, 12, 16) using Tailwind's spacing system

### Backend Architecture

**Server Framework**
- Express.js as the HTTP server framework
- Node.js runtime with ES modules (type: "module")
- HTTP server creation via native Node.js http module

**API Design**
- RESTful API pattern with all routes prefixed with `/api`
- JSON request/response format
- Request logging middleware for API routes (excludes static assets)
- Body parsing with express.json() and express.urlencoded()

**Development vs Production**
- Development: Vite middleware mode for HMR and asset serving
- Production: Pre-built static assets served from dist/public
- Server-side rendering not implemented (SPA architecture)

**Storage Layer**
- PostgreSQL database storage (DbStorage class) as the production implementation
- Storage interface (IStorage) defines CRUD operations for extensibility
- Persistent data storage using Drizzle ORM with Neon PostgreSQL
- Unique constraint on votes table (matchId, sessionId) prevents duplicate voting

### Data Storage Solutions

**Database System**
- PostgreSQL as the production database (via Drizzle config)
- Neon Database Serverless driver (@neondatabase/serverless) actively used
- Connection via DATABASE_URL environment variable (validated on startup)
- Data persists across server restarts

**ORM & Migrations**
- Drizzle ORM for type-safe database queries
- Schema-first design with TypeScript definitions in shared/schema.ts
- Drizzle Kit for schema migrations (output to ./migrations directory)
- UUID primary keys using PostgreSQL's gen_random_uuid() function

**Data Models**
- **Matches**: Core entity storing team info, logos, date (text for display), matchDateTime (timestamp for calculations), venue, and status (dynamically calculated)
- **Players**: Linked to matches, stores name, position, jersey number, team, and photo
- **Sponsors**: Match-specific sponsors with logo and optional link
- **Votes**: Session-based voting records with three player selections (best, second, third)
- **Partners**: Global partners displayed on homepage footer with logo, link, and display order

**Schema Validation**
- Zod schemas auto-generated from Drizzle tables via drizzle-zod
- Type inference for Insert types (omits auto-generated id fields)
- Shared schema definitions used by both frontend and backend

### Authentication and Authorization

**Session Management**
- Session-based voting system using sessionId stored in votes table
- No user authentication currently implemented
- Sessions likely managed via cookies (connect-pg-simple package included for PostgreSQL session store)

**Vote Constraints**
- One vote per session per match (enforced by unique database index and pre-insert validation)
- Three-tier voting system: best, second best, third best players
- Duplicate votes rejected with clear error message
- Voting deadline: closes 3 hours after match start (2h match duration + 1h grace period)
- Voting opens when match starts (matchDateTime) and closes automatically based on timestamp
- Legacy matches without matchDateTime allow voting indefinitely
- No user authentication currently implemented

### External Dependencies

**Third-Party Services**
- Google Maps JavaScript API via @vis.gl/react-google-maps
- Google Places Autocomplete for venue selection
- Google Fonts CDN for Roboto and Inter typefaces
- Material Icons via Google Fonts

**Asset Management**
- Static assets stored in attached_assets/generated_images/
- Team logos, player photos, and sponsor images
- Images referenced via Vite's asset import system

**UI Component Libraries**
- Radix UI component primitives (19+ packages)
- cmdk for command palette functionality
- react-day-picker for calendar/date selection
- Lucide React for additional icons
- embla-carousel-react for carousel components
- recharts for potential data visualization

**Development Tools**
- Replit-specific plugins: vite-plugin-runtime-error-modal, vite-plugin-cartographer, vite-plugin-dev-banner
- PostCSS with Tailwind CSS and Autoprefixer
- esbuild for server-side bundling in production
- tsx for TypeScript execution in development

**Utilities**
- date-fns for date manipulation
- clsx and tailwind-merge for className management
- class-variance-authority for variant-based component styling
- nanoid for unique ID generation
## Recent Changes

- **2025-11-01**: Migrated from MemStorage to PostgreSQL database for persistent data storage
- **2025-11-01**: Added unique index on votes table (matchId, sessionId) to prevent duplicate voting
- **2025-11-01**: Implemented DATABASE_URL validation on server startup
- **2025-11-01**: Added duplicate vote detection with clear error messaging via toast notifications
- **2025-11-01**: Implemented success/error toast notifications in VoteModal for better UX feedback
- **2025-11-01**: Fully translated application to Dutch including all UI components
- **2025-11-01**: Added bulk player import feature with textarea input and position editing via dropdowns after import
- **2025-11-01**: Fixed match submission with automatic "Positie niet ingevuld" fallback for empty positions
- **2025-11-01**: Enhanced hero section with unique gradient color schemes for feature cards (Top 3: amber, Live: red/pink, Global: emerald) with matching background images
- **2025-11-01**: Implemented global partners feature with full CRUD API, dark gradient section at homepage bottom, clickable partner logos, and seeded 15 sample partners using locally generated logo images
- **2025-11-01**: Added F1-inspired footer with app download badges (App Store, Google Play sized to 40px × 135px), functional navigation with white link colors, social media icons, and copyright information
- **2025-11-01**: Enhanced match cards with light blue border (border-primary/30) and subtle shadow effect (rgba(0,168,232,0.15))
- **2025-11-01**: Added 3 additional dummy matches (6 total) for fuller homepage appearance
- **2025-11-01**: Implemented match clustering on "Alle" tab: groups matches by Live Wedstrijden (with pulsing red dot), Binnenkort, and Afgelopen Wedstrijden sections
- **2025-11-01**: Fixed match card button alignment - all "Stem Nu" and "Bekijk Winnaar" buttons now align at equal height using flexbox layout
- **2025-11-01**: Implemented real-time search functionality with search bar that filters matches by team name (homeTeam or awayTeam), case-insensitive, works in combination with status filters
- **2025-11-01**: Replaced text-based partner logos with official brand icons from react-icons (SiNike, SiAdidas, SiPuma, SiReebok, SiMeta, SiLinkedin, SiTiktok) displayed in white on dark background
- **2025-11-01**: Updated partners section to display 10 brands in 2 rows of 5 columns: Nike, Adidas, Puma, Reebok, Hudl, TorMatch, Holland Elite, Meta, LinkedIn, TikTok
- **2025-11-01**: Added jersey number (rugnummer) field to players table with optional integer input (1-99) in AddMatch form
- **2025-11-01**: Implemented jersey number input fields in both "Eén voor één" and bulk import workflows, with inline editing in player lists after adding
- **2025-11-01**: Enhanced VoteModal to display player jersey numbers as badges (light blue background with primary text) next to player names during voting
- **2025-11-01**: Added `/api/matches/:id/rankings` API endpoint that returns detailed vote statistics (bestVotes, secondBestVotes, thirdBestVotes, totalPoints) for all players in a specific match
- **2025-11-01**: Updated MatchDetail page to fetch real match-specific rankings from database instead of using hardcoded mock data
- **2025-11-01**: Enhanced MatchDetail page to display jersey numbers in Teams & Players tab using same badge styling as VoteModal
- **2025-11-02**: Implemented voting deadline system: added matchDateTime timestamp field to matches table for precise match start tracking
- **2025-11-02**: Created helper functions getMatchStatus() and isVotingOpen() to automatically determine match status (upcoming/live/finished) and voting availability based on current time
- **2025-11-02**: Voting automatically closes 3 hours after match start (2h match duration + 1h grace period) enforced by backend validation
- **2025-11-02**: Updated VoteModal to display "Stemmen Gesloten" error message with destructive styling when voting deadline has passed
- **2025-11-02**: Modified AddMatch form to construct ISO timestamp from date/time inputs for matchDateTime field
- **2025-11-02**: GET /api/matches route now dynamically calculates match status based on current time vs matchDateTime (no longer relies on static status field)
- **2025-11-02**: Added vote button to MatchDetail page header enabling users to open VoteModal directly from match detail view
- **2025-11-02**: Verified voting deadline flow with end-to-end Playwright tests: closed matches show error, open matches show voting form

## Design Choices

- **Color Palette**: TokenSports style with primary (#00A8E8) and secondary (#003566) colors
- **Feature Cards**: Differentiated color themes - Top 3 (amber/gold), Live (red/pink), Global (emerald/teal)
- **Neon Effects**: Animated decorative elements only in hero section on homepage (not in modals or other components)
- **Bulk Import**: Textarea-based player import with positions filled later via dropdown selectors
- **Empty Positions**: Automatically filled with "Positie niet ingevuld" to prevent validation errors
- **Partners Section**: Dark gradient background (from-[#1a1a2e] to-[#16213e]) with locally generated partner logos, responsive grid layout (2-5 columns), hover effects with scale and opacity transitions
- **Footer**: F1-inspired design with dark background (#15151e), blue top border, app download badges (40px × 135px), pure white navigation links, smooth scroll to partners section, social media icons, and copyright text
- **Match Cards**: Light blue border and shadow for visual impact, flexbox layout ensures action buttons align at equal height regardless of content variation
- **Search Functionality**: Real-time team name search with Search icon, filters homeTeam and awayTeam fields case-insensitively, combines with status filters for precise results
- **Voting Deadline**: Automatic time-based voting closure at 3 hours post-match start (2h duration + 1h grace), calculated server-side using matchDateTime timestamp
- **Dual Date Fields**: date (text) for display formatting, matchDateTime (timestamp) for deadline calculations and status determination
- **Dynamic Match Status**: Status calculated in real-time based on current time relative to matchDateTime (upcoming: before start, live: 0-2h after start, finished: 2h+ after start)
