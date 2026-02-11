# AI Implementation Guide: Retro Sports Hub

**Role:** You are a Senior Full-Stack Engineer.
**Goal:** Build the "Retro Sports Hub" website using React, Vite, and a custom Node.js proxy for data.

## Phase 1: Project Initialization & Setup

### 1.1 Scaffold the Monorepo
Structure the project with a `client` (React) and `server` (Node/Express or Python/FastAPI) folder using a tool like Turborepo or just simple folders.

```bash
mkdir sports-tracker && cd sports-tracker
mkdir client server
```

### 1.2 Frontend Setup (Vite)
- Initialize React + TypeScript + Vite in `/client`.
- Install dependencies:
    - `tanstack/react-query` (For data fetching & caching)
    - `styled-components` OR `tailwindcss` (Setup theme config immediately with Design System colors).
    - `axios` (For API requests).
    - `date-fns` (For date formatting).
- **Action:** Delete default CSS. Add `reset.css` and global variables for the MCM color palette (`#F4F1DE`, `#2B4141`, etc.).

### 1.3 Backend Setup (Proxy)
- Initialize Node.js in `/server`.
- Install: `express`, `cors`, `axios`, `apicache` (or similar for simple in-memory caching).
- Create a basic `/health` endpoint to test.

## Phase 2: Backend Development (The Data Pipeline)

### 2.1 The ESPN Proxy Service
**Goal:** Fetch data from ESPN's hidden public API and normalize it.

1.  **Create Endpoint:** `GET /api/scores/:league` (where league = nba, nfl, mlb, etc.).
2.  **Logic:**
    - Construct the ESPN URL: `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/scoreboard`.
    - Note: Mappings needed. "ncaam" -> `basketball/mens-college-basketball`. "cfb" -> `football/college-football`.
3.  **Normalization:** Start with **ONE LEAGUE** (e.g., NBA) to test.
    - Transform the raw ESPN JSON into the clean `Game` interface defined in `Technical_Architecture.md`.
    - **CRITICAL:** Handle games that haven't started (Scheduled), are in progress (need clock/period), and are finished (Final).
4.  **Add Caching:** Wrap the route with `apicache('1 minute')`.

## Phase 3: Frontend Component Library (Mid-Century Modern)

### 3.1 Design Tokens
- Create a `theme.ts` or CSS variables file with all colors, fonts, and shadows from `Design_System.md`.

### 3.2 Core Components
1.  **`ScoreCard.tsx`**: The most important component.
    - Props: `Game` object.
    - Style: Cream card, deep teal border, hard shadow.
    - Layout: Team logos left/right, Score big in center.
2.  **`LeagueNav.tsx`**:
    - Radio-button style toggles for "NBA", "NFL", "MLB".
3.  **`DateSelector.tsx`**:
    - Simple arrows to navigate Previous/Next days.

## Phase 4: Integration

### 4.1 Hook up the Data
- Create a custom hook `useScores(league)` using React Query.
- Fetch from `http://localhost:3000/api/scores/${league}`.
- Setting `refetchInterval` to `30000` (30 seconds) for live updates.

### 4.2 Build the Dashboard
- Assemble `LeagueNav`, `DateSelector`, and a Grid of `ScoreCards` on the main page.
- Add loading states (skeletons with MCM styling) and error states ("Connection Lost - Retrying...").

## Phase 5: Polish & Deployment

### 5.1 Verification
- Check all 7 required leagues: NBA, NFL, MLB, NHL, NCAAM, CFB, NCAA Baseball.
- Ensure times are converted to the user's local timezone.

### 5.2 Deployment
- Deploy Server to Render.com (Web Service).
- Deploy Client to Vercel.
- **Important:** updates the Client's `.env` to point to the production Server URL.

## Troubleshooting Common Issues
- **CORS Errors:** Ensure the Express server uses `app.use(cors())`.
- **Empty Data:** Some leagues (like CFB) might be in the off-season. Hardcode a "mock mode" or test schedule to verify UI during off-seasons.
- **Rate Limits:** If ESPN blocks requests, increase cache time to 2-5 minutes.
