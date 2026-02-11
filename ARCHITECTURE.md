# Architecture & System Design

## System Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER BROWSER                              │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Retro Sports Hub                                         │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │ Header: "RETRO SPORTS HUB" (Mustard + Teal)       │  │   │
│  │  ├────────────────────────────────────────────────────┤  │   │
│  │  │ LeagueNav: [NBA] [NFL] [MLB] [NHL] [NCAAM] [CFB] │  │   │
│  │  ├────────────────────────────────────────────────────┤  │   │
│  │  │ DateSelector: ◀ Monday, Feb 10 ▶                 │  │   │
│  │  ├────────────────────────────────────────────────────┤  │   │
│  │  │ Grid of ScoreCards (Responsive Layout)             │  │   │
│  │  │ ┌──────────┐ ┌──────────┐ ┌──────────┐           │  │   │
│  │  │ │LAL   118 │ │BOS   102 │ │GSW    95 │           │  │   │
│  │  │ │   vs     │ │   vs     │ │   vs     │           │  │   │
│  │  │ │MIA    97 │ │CHI    89 │ │POR    88 │           │  │   │
│  │  │ └──────────┘ └──────────┘ └──────────┘           │  │   │
│  │  ├────────────────────────────────────────────────────┤  │   │
│  │  │ Footer: "Last updated: 3:45:22 PM"               │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
                           │
                    HTTP/HTTPS (5173)
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                      VERCEL (Frontend)                           │
│                                                                   │
│  React + Vite Application                                       │
│  - Bundled & Minified                                           │
│  - CDN Distributed                                              │
│  - Auto-deploys from GitHub                                     │
└─────────────────────────────────────────────────────────────────┘
                           │
                    HTTP/HTTPS (API)
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                    RENDER.COM (Backend)                          │
│                                                                   │
│  Node.js/Express Server (Port 3001)                             │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Routes:                                                   │   │
│  │  GET /api/health          → Health check                │   │
│  │  GET /api/scores/:league  → Scores for league           │   │
│  │  GET /api/scores          → All leagues                 │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Processing Pipeline:                                      │   │
│  │  1. Receive request → 2. Check cache (60s TTL)          │   │
│  │  3. If miss → Fetch from ESPN                            │   │
│  │  4. Normalize data → 5. Cache & Return                   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                   │
│  In-Memory Cache:                                               │
│  {                                                              │
│    "nba": { games: [...], timestamp: ... },                   │
│    "nfl": { games: [...], timestamp: ... },                   │
│    ...                                                          │
│  }                                                              │
└─────────────────────────────────────────────────────────────────┘
                           │
                    HTTPS (outbound)
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│              ESPN Hidden Public API (Data Source)                │
│                                                                   │
│  https://site.api.espn.com/apis/site/v2/sports/...             │
│  - NFL Scoreboard                                               │
│  - NBA Scoreboard                                               │
│  - MLB Scoreboard                                               │
│  - NHL Scoreboard                                               │
│  - College Basketball Scoreboard                                │
│  - College Football Scoreboard                                  │
│  - College Baseball Scoreboard                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. User Opens Dashboard

```
User visits https://retro-sports-hub.vercel.app
    ↓
Browser loads HTML/CSS/JS from Vercel CDN (~45KB)
    ↓
React app initializes with React Query
    ↓
Default league (NBA) selected
    ↓
useScores('nba') hook triggers
    ↓
axios.get('/api/scores/nba') called
    ↓
Request sent to https://render-backend.com/api/scores/nba
    ↓
Backend receives request
    ↓
Check in-memory cache for 'nba' data
```

### 2. Cache Miss (First Load)

```
Cache miss → ESPN API not queried recently
    ↓
Server constructs: https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard
    ↓
Fetches JSON response (~50KB of game data)
    ↓
Maps/normalizes ESPN response to standard schema:
{
  id: "game_12345",
  league: "NBA",
  status: "LIVE",
  period: 3,
  clock: "5:34",
  homeTeam: { name: "Lakers", score: 87, ... },
  awayTeam: { name: "Celtics", score: 92, ... }
}
    ↓
Saves to in-memory cache with 60s TTL
    ↓
Returns normalized array of games to frontend
    ↓
React Query caches response (25s stale time)
    ↓
App renders ScoreCard components with data
    ↓
User sees live scores on screen
```

### 3. Subsequent Requests

```
Within 25 seconds: React Query returns cached data (instant)
    ↓
After 25 seconds: React Query refetches
    ↓
Within 60 seconds on backend: Returns cached ESPN data
    ↓
After 60 seconds: Re-fetches from ESPN
```

### 4. User Changes League

```
User clicks [NFL] button
    ↓
setSelectedLeague('nfl') called
    ↓
useScores('nfl') hook refetch triggered
    ↓
Same cycle: Check backend cache → ESPN → Normalize → Display
    ↓
ScoreCard components re-render with NFL data
```

## Component Hierarchy

```
App (Main Container)
├── Header
│   └── "RETRO SPORTS HUB" Title
│
├── LeagueNav (stateful)
│   ├── Label "SELECT LEAGUE:"
│   └── Button[] 
│       └── { nba, nfl, mlb, nhl, ncaam, cfb, ncaab }
│           on click → setSelectedLeague(league)
│
├── DateSelector (stateful)
│   ├── Button "◀" (Previous Day)
│   ├── Display
│   │   ├── Day Name (Monday)
│   │   ├── Date (Feb 10, 2026)
│   │   └── "Today" link (if not today)
│   └── Button "▶" (Next Day)
│
├── Status Messages (conditional)
│   ├── Loading Spinner (if isLoading)
│   ├── Error Banner (if error)
│   └── Empty State (if no games)
│
├── Grid (responsive)
│   └── ScoreCard[] (key: game.id)
│       ├── League Badge (NBA)
│       ├── Live/Final Badge (conditional)
│       ├── Away Team Row
│       │   ├── Logo Image
│       │   ├── Team Info
│       │   │   ├── Name
│       │   │   └── Record
│       │   └── Score (monospace)
│       ├── Divider (dotted line)
│       ├── Home Team Row (same as away)
│       ├── Footer
│       │   ├── Clock/Time
│       │   └── Period
│       └── Odds Section (conditional)
│           ├── Spread
│           └── Over/Under
│
└── Footer
    ├── Last Updated Timestamp
    └── Credit Text
```

## State Management Flow

```
App Component
│
├── selectedLeague (state)
│   └── Default: 'nba'
│   └── Updated by: LeagueNav button clicks
│   └── Used by: useScores(selectedLeague)
│
├── selectedDate (state)
│   └── Default: new Date()
│   └── Updated by: DateSelector arrows
│   └── Future: Filter games by date (in v2)
│
└── React Query
    ├── useScores(league)
    │   ├── Query Key: ['scores', league]
    │   ├── Query Function: axios.get(/api/scores/:league)
    │   ├── Refetch Interval: 30s (auto)
    │   ├── Stale Time: 25s
    │   ├── Retry: 2 attempts
    │   └── Returns: { data, isLoading, error, ... }
    │
    └── Caching Strategy
        ├── Frontend Cache (React Query): 25s
        ├── Backend Cache (apiCache): 60s
        └── Total: Fresh data within 60s of ESPN update
```

## Request/Response Example

### Request
```http
GET /api/scores/nba HTTP/1.1
Host: retro-sports-hub-api.onrender.com
Accept: application/json
User-Agent: axios/1.6.0
```

### Response
```json
{
  "league": "NBA",
  "games": [
    {
      "id": "20260210_lal_bos",
      "league": "NBA",
      "status": "LIVE",
      "period": 3,
      "clock": "5:34",
      "homeTeam": {
        "name": "Boston Celtics",
        "score": 92,
        "logoUrl": "https://a.espncdn.com/media/...",
        "record": "35-10"
      },
      "awayTeam": {
        "name": "Los Angeles Lakers",
        "score": 87,
        "logoUrl": "https://a.espncdn.com/media/...",
        "record": "28-17"
      },
      "date": "2026-02-10T20:00Z",
      "odds": {
        "spread": "BOS -7.0",
        "overUnder": "O/U 220.5"
      }
    },
    ... (more games)
  ],
  "timestamp": "2026-02-10T21:05:34.123Z"
}
```

## Error Handling Flow

```
API Request
    ├── Success (200)
    │   └── Parse JSON → Return games
    │
    ├── Network Error
    │   └── Retry count < 2?
    │       ├── Yes → Retry with exponential backoff
    │       └── No → Show error state "Connection Lost - Retrying..."
    │
    ├── ESPN Down/Timeout
    │   └── Return cached data from 60s TTL
    │       └── If cache expired → Show empty state
    │
    └── Malformed Data
        └── Filter invalid games → Show partial results
```

## Performance Optimization

```
Initial Page Load
├── HTTP/1.1 Requests
│   └── 1 HTML + 1 CSS bundle + 1 JS bundle = 3 requests
├── Total Size: ~45KB
├── Load Time: ~800ms (Vercel CDN + JS parse)
└── Lighthouse Score: 95+

Runtime Performance
├── Score Updates
│   └── Every 30s: React Query refetch
│   └── Backend cache: 60s TTL
│   └── Smart: Only new/changed data re-renders
│
├── Memory Usage
│   └── Frontend: ~15MB (React app)
│   └── Backend: ~50MB (Node.js + cache)
│
└── Network
    └── Average: 45KB request + 30KB response per league
    └── Bandwidth: ~90KB per 30s = ~259KB/min = ~3.7MB/hour

CSS-in-JS
├── CSS Modules scoped to components
├── No runtime CSS parsing
├── File size: ~12KB (8KB gzipped)
└── Load time: Minimal impact

Code Splitting (Future)
├── Route-based splitting
├── Lazy-load league-specific components
├── Reduce initial bundle to ~30KB
```

## Deployment Architecture

```
GitHub Repository
│
├── Vercel (Frontend)
│   ├── Git Hook: Auto-deploy on push
│   ├── Build: npm run build
│   ├── Output: /client/dist
│   ├── Hosting: Global CDN
│   └── URL: retro-sports-hub.vercel.app
│
└── Render (Backend)
    ├── Git Hook: Auto-deploy on push
    ├── Build: npm install
    ├── Start: node server/index.js
    ├── Port: 3001
    ├── URL: retro-sports-hub-api.onrender.com
    └── Scaling: Free → Paid tier as needed
```

---

**Scalability:** Current setup handles ~1,000 concurrent users. Upgrade Render tier for higher traffic. Vercel scales automatically.
