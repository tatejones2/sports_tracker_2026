# Technical Architecture & Data Strategy

## 1. High-Level Architecture

The application follows a **Client-Server** model to handle data fetching securely and efficiently, bypassing CORS restrictions often present on public/undocumented APIs.

```mermaid
graph TD
    User[User Browser] -- HTTPS --> Frontend[React / Vite App (Vercel)]
    Frontend -- API Calls --> Proxy[Proxy Server (Node/Express or Python/FastAPI)]
    Proxy -- 1. Request Data --> ESPN[ESPN Hidden API]
    Proxy -- 2. Request Data --> NBA[NBA Data Endpoint]
    Proxy -- 3. Request Data --> Unknown[Other Public Endpoints]
    
    subgraph "Data Layer"
        ESPN
        NBA
        Unknown
    end

    subgraph "Backend Infrastructure"
        Proxy
        Cache[(In-Memory Cache / Redis)]
    end
```

## 2. Tech Stack

- **Frontend:**
    - **Framework:** React (Latest) + Vite
    - **Styling:** CSS Modules or Styled Components (for scoped, dynamic styles). *Avoid Tailwind unless configured heavily for custom MCM design tokens.*
    - **State Management:** TanStack Query (React Query) - crucial for auto-refetching scores and caching.
    
- **Backend (Proxy Server):**
    - **Language:** Node.js (Express) OR Python (FastAPI).
    - **Role:**
        1.  **CORS Proxy:** Fetches data from 3rd party APIs server-side to avoid browser blocking.
        2.  **Data Normalization:** Unifies different data structures (ESPN vs. NBA) into a single standard schema for the frontend.
        3.  **Caching:** Caches responses for 30-60 seconds to prevent rate-limiting by the source APIs.

## 3. Data Strategy (The "Zero Cost" Approach)

### Primary Source: "Hidden" Public APIs
Major sports networks often use undocumented public APIs to power their own websites. We can reverse-engineer these.

#### Target 1: ESPN (Most Reliable)
- **Base URL:** `site.web.api.espn.com/apis/site/v2/sports/...`
- **Endpoints:**
    - NFL: `/football/nfl/scoreboard`
    - NBA: `/basketball/nba/scoreboard`
    - MLB: `/baseball/mlb/scoreboard`
    - Returns: JSON with live scores, game status, logos, and odds.
- **Pros:** High reliability, detailed data, covers all required sports.
- **Cons:** Undocumented, structure can change (rarely).

#### Target 2: League Specific Endpoints
- **NBA:** `cdn.nba.com/static/json/liveData/scoreboard/todaysScoreboard_00.json`
- **MLB:** `statsapi.mlb.com/api/v1/schedule`

### Data Fetching Workflow
1.  **Frontend** requests `/api/scores?league=nba`.
2.  **Proxy Server** checks **Cache**.
    - *Hit:* Returns cached JSON.
    - *Miss:*
        1.  Fetches data from `site.web.api.espn.com...`.
        2.  Parses and maps the complex ESPN response to a simplified internal schema.
        3.  Saves to Cache (TTL: 60s).
        4.  Returns JSON to Frontend.

### Standardized Data Schema (Example)
The proxy should convert all external data into this format:
```typescript
interface Game {
  id: string;
  league: "NBA" | "NFL" | "MLB" | ...;
  status: "SCHEDULED" | "LIVE" | "FINAL";
  period: number; // Quarter, Inning, Period
  clock: string; // "12:04", "Top 9th"
  homeTeam: {
    name: string;
    score: number;
    logoUrl: string;
    record: string;
  };
  awayTeam: {
    name: string;
    score: number;
    logoUrl: string;
    record: string;
  };
  odds?: {
    spread: string;
    overUnder: string;
  };
}
```

## 4. Deployment Strategy
- **Frontend:** Vercel (Free Tier). Connects to GitHub repo.
- **Backend:** Render.com (Free Web Service) or Railway.app (Trial/Low cost).
    - *Note:* Render free tier spins down after inactivity. Use a cron job (e.g., cron-job.org) to ping it every 10 mins to keep it warm during game times.
