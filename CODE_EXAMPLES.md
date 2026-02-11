# Code Examples & Implementation Details

## Component: ScoreCard

The most critical component that displays a single game.

```jsx
// client/src/components/ScoreCard.jsx
import React from 'react';
import styles from './ScoreCard.module.css';

export function ScoreCard({ game }) {
  const isLive = game.status === 'LIVE';
  const isFinal = game.status === 'FINAL';

  const getStatusColor = () => {
    if (isLive) return 'live';
    if (isFinal) return 'final';
    return 'scheduled';
  };

  return (
    <div className={`${styles.card} ${styles[getStatusColor()]}`}>
      {/* Live Badge - Pulses when game is active */}
      {isLive && <div className={styles.liveBadge}>● LIVE</div>}
      {isFinal && <div className={styles.finalBadge}>FINAL</div>}

      {/* League Tag */}
      <div className={styles.leagueBadge}>{game.league}</div>

      {/* Score Display */}
      <div className={styles.gameContainer}>
        {/* Away Team */}
        <div className={styles.team}>
          <img src={game.awayTeam.logoUrl} alt={game.awayTeam.name} />
          <div className={styles.teamInfo}>
            <div className={styles.teamName}>{game.awayTeam.name}</div>
            <div className={styles.record}>{game.awayTeam.record}</div>
          </div>
          <div className={styles.score}>{game.awayTeam.score}</div>
        </div>

        {/* Divider with dotted pattern */}
        <div className={styles.divider}></div>

        {/* Home Team */}
        <div className={styles.team}>
          <img src={game.homeTeam.logoUrl} alt={game.homeTeam.name} />
          <div className={styles.teamInfo}>
            <div className={styles.teamName}>{game.homeTeam.name}</div>
            <div className={styles.record}>{game.homeTeam.record}</div>
          </div>
          <div className={styles.score}>{game.homeTeam.score}</div>
        </div>
      </div>

      {/* Clock & Period Info */}
      <div className={styles.footer}>
        <div className={styles.clock}>{game.clock}</div>
        <div className={styles.period}>Period {game.period}</div>
      </div>

      {/* Betting Odds (Optional) */}
      {game.odds && (
        <div className={styles.odds}>
          <span>Spread: {game.odds.spread}</span>
          <span>O/U: {game.odds.overUnder}</span>
        </div>
      )}
    </div>
  );
}
```

### CSS: Hard Shadows & Hover Effects

```css
/* client/src/components/ScoreCard.module.css */

.card {
  background: var(--color-cream);
  border: 2px solid var(--color-deep-teal);
  border-radius: 16px;
  padding: var(--spacing-lg);
  
  /* Hard shadow - no blur, authentic retro feel */
  box-shadow: 4px 4px 0px var(--color-deep-teal);
  transition: all 0.2s ease-out;
  position: relative;
  overflow: hidden;
}

/* On hover: lift card and change shadow color */
.card:hover {
  transform: translate(-2px, -2px);
  box-shadow: 6px 6px 0px var(--color-burnt-orange);
}

/* Live games: yellow border + gradient background */
.card.live {
  border-color: var(--color-mustard);
  background: linear-gradient(135deg, 
    var(--color-cream) 0%, 
    rgba(227, 181, 5, 0.05) 100%);
}

/* Final games: orange accent, slightly dimmed */
.card.final {
  opacity: 0.85;
  border-color: var(--color-burnt-orange);
}

/* Pulsing animation for LIVE badge */
.liveBadge {
  position: absolute;
  top: 0;
  right: 0;
  background: var(--color-mustard);
  color: var(--color-deep-teal);
  padding: var(--spacing-xs) var(--spacing-sm);
  font-family: var(--font-heading);
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

/* Monospace scores with burnt orange color */
.score {
  font-family: var(--font-mono);
  font-size: 2rem;
  font-weight: 700;
  color: var(--color-burnt-orange);
  text-align: center;
  min-width: 60px;
}

/* Dotted divider between teams */
.divider {
  height: 2px;
  background: repeating-linear-gradient(
    90deg,
    var(--color-warm-grey) 0px,
    var(--color-warm-grey) 5px,
    transparent 5px,
    transparent 10px
  );
  margin: var(--spacing-sm) 0;
}
```

## Hook: useScores with React Query

```javascript
// client/src/hooks/useScores.js

import axios from 'axios';
import { useQuery } from '@tanstack/react-query';

const API_BASE = import.meta.env.DEV 
  ? 'http://localhost:3001' 
  : 'https://retro-sports-hub-api.onrender.com';

export function useScores(league) {
  return useQuery({
    // Unique key for caching this league's data
    queryKey: ['scores', league],

    // Fetch function
    queryFn: async () => {
      const { data } = await axios.get(
        `${API_BASE}/api/scores/${league}`
      );
      return data.games || [];
    },

    // Refetch every 30 seconds automatically
    refetchInterval: 30000,

    // Data considered fresh for 25 seconds
    // After 25s, background refetch triggered
    staleTime: 25000,

    // Retry failed requests 2 times
    retry: 2,

    // Exponential backoff: 1s, 2s, 4s...
    retryDelay: attemptIndex => 
      Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}

export function useAllScores() {
  return useQuery({
    queryKey: ['all-scores'],
    queryFn: async () => {
      const { data } = await axios.get(`${API_BASE}/api/scores`);
      return data.data || {};
    },
    refetchInterval: 30000,
    staleTime: 25000,
    retry: 2,
  });
}
```

### Usage in App.jsx

```jsx
function DashboardContent() {
  const [selectedLeague, setSelectedLeague] = useState('nba');
  
  // Hook automatically handles:
  // - Data fetching
  // - Caching
  // - Auto-refetch
  // - Loading/Error states
  const { data: games, isLoading, error } = useScores(selectedLeague);

  // Render based on state
  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorBanner error={error} />;
  if (!games?.length) return <EmptyState />;
  
  return (
    <div className={styles.grid}>
      {games.map(game => <ScoreCard key={game.id} game={game} />)}
    </div>
  );
}
```

## Backend: ESPN Proxy

```javascript
// server/index.js

import express from 'express';
import cors from 'cors';
import axios from 'axios';
import cache from 'apicache';

const app = express();
const memoryCache = cache.memory();

app.use(cors());
app.use(express.json());

// Map user-friendly league names to ESPN URLs
const leagueMapping = {
  nba: { sport: 'basketball', league: 'nba' },
  nfl: { sport: 'football', league: 'nfl' },
  mlb: { sport: 'baseball', league: 'mlb' },
  nhl: { sport: 'hockey', league: 'nhl' },
  ncaam: { sport: 'basketball', league: 'mens-college-basketball' },
  cfb: { sport: 'football', league: 'college-football' },
  ncaab: { sport: 'baseball', league: 'college-baseball' }
};

// Transform ESPN's complex response into clean format
function normalizeGame(game, league) {
  const status = game.status?.type?.state || 'SCHEDULED';
  const statusMap = {
    'pre': 'SCHEDULED',   // Pre-game
    'in': 'LIVE',         // In progress
    'post': 'FINAL'       // Game over
  };

  return {
    id: game.id,
    league: league.toUpperCase(),
    status: statusMap[status] || status,
    period: game.status?.period || 1,
    clock: game.status?.displayClock || 'TBD',
    
    // Home team (index 0)
    homeTeam: {
      name: game.competitions?.[0]?.competitors?.[0]?.team?.displayName || 'N/A',
      score: game.competitions?.[0]?.competitors?.[0]?.score || 0,
      logoUrl: game.competitions?.[0]?.competitors?.[0]?.team?.logo || '',
      record: game.competitions?.[0]?.competitors?.[0]?.record?.[0]?.summary || ''
    },
    
    // Away team (index 1)
    awayTeam: {
      name: game.competitions?.[0]?.competitors?.[1]?.team?.displayName || 'N/A',
      score: game.competitions?.[0]?.competitors?.[1]?.score || 0,
      logoUrl: game.competitions?.[0]?.competitors?.[1]?.team?.logo || '',
      record: game.competitions?.[0]?.competitors?.[1]?.record?.[0]?.summary || ''
    },
    
    date: game.date,
    odds: game.competitions?.[0]?.odds?.[0] || null
  };
}

// Fetch from ESPN's public API
async function fetchFromESPN(sport, league) {
  try {
    const url = `https://site.api.espn.com/apis/site/v2/sports/${sport}/${league}/scoreboard`;
    
    const response = await axios.get(url, { 
      timeout: 10000  // 10 second timeout
    });
    
    if (response.data?.events) {
      return response.data.events.map(game => 
        normalizeGame(game, league.split('-')[0])
      );
    }
    return [];
  } catch (error) {
    console.error(`Error fetching ${sport}/${league}:`, error.message);
    return [];  // Return empty array on failure
  }
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString() 
  });
});

// Get scores for a specific league
// Route caching: Results cached for 60 seconds
app.get(
  '/api/scores/:league', 
  memoryCache.route({ defaultDuration: '1 minute' }),
  async (req, res) => {
    const { league } = req.params;
    const mapping = leagueMapping[league.toLowerCase()];

    if (!mapping) {
      return res.status(400).json({ 
        error: 'Invalid league. Supported: nba, nfl, mlb, nhl, ncaam, cfb, ncaab' 
      });
    }

    try {
      const games = await fetchFromESPN(mapping.sport, mapping.league);
      res.json({ 
        league: league.toUpperCase(), 
        games, 
        timestamp: new Date().toISOString() 
      });
    } catch (error) {
      res.status(500).json({ 
        error: 'Failed to fetch scores', 
        message: error.message 
      });
    }
  }
);

// Get all leagues at once
app.get(
  '/api/scores', 
  memoryCache.route({ defaultDuration: '1 minute' }),
  async (req, res) => {
    try {
      const allScores = {};
      
      // Fetch all leagues in parallel
      const promises = Object.entries(leagueMapping).map(
        async ([key, mapping]) => {
          const games = await fetchFromESPN(mapping.sport, mapping.league);
          allScores[key] = games;
        }
      );

      await Promise.all(promises);
      
      res.json({ 
        data: allScores, 
        timestamp: new Date().toISOString() 
      });
    } catch (error) {
      res.status(500).json({ 
        error: 'Failed to fetch all scores', 
        message: error.message 
      });
    }
  }
);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🏆 Retro Sports Hub Server running on http://localhost:${PORT}`);
});
```

## Styling: Design Tokens

```css
/* client/src/index.css */

:root {
  /* Color Palette - Mid-Century Modern */
  --color-mustard: #E3B505;       /* Warm yellow */
  --color-olive: #5F6B4E;         /* Muted green */
  --color-burnt-orange: #CC5803;  /* Rich orange */
  --color-deep-teal: #2B4141;     /* Deep blue-green */
  --color-cream: #F4F1DE;         /* Off-white (not pure white) */
  --color-warm-grey: #9A8C98;     /* Neutral grey */
  --color-charcoal: #1D1E2C;      /* Dark text */

  /* Typography */
  --font-heading: 'Josefin Sans', 'Futura', 'Spartan', sans-serif;
  --font-body: 'DM Sans', 'Lora', serif;
  --font-mono: 'Chivo Mono', 'VT323', monospace;

  /* Spacing Scale */
  --spacing-xs: 0.5rem;   /* 8px */
  --spacing-sm: 1rem;     /* 16px */
  --spacing-md: 1.5rem;   /* 24px */
  --spacing-lg: 2rem;     /* 32px */
  --spacing-xl: 3rem;     /* 48px */

  /* Shadows - Hard, no blur (retro style) */
  --shadow-hard: 4px 4px 0px var(--color-deep-teal);
  --shadow-hard-hover: 6px 6px 0px var(--color-burnt-orange);
  --shadow-subtle: 2px 2px 8px rgba(29, 30, 44, 0.1);
}

/* Reset & Global Styles */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  background-color: var(--color-cream);
  color: var(--color-charcoal);
  font-family: var(--font-body);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Typography Hierarchy */
h1 {
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-size: 2.5rem;
  color: var(--color-deep-teal);
}

h2 {
  font-size: 1.75rem;
  color: var(--color-deep-teal);
  margin-bottom: var(--spacing-md);
}

h3 {
  font-size: 1.25rem;
  font-weight: 500;
}

button {
  cursor: pointer;
  border: none;
  font-family: inherit;
  transition: all 0.2s ease-out;
}

a {
  color: var(--color-deep-teal);
  text-decoration: none;
}

a:hover {
  color: var(--color-burnt-orange);
}
```

## Responsive Design

```css
/* Mobile-First Approach */

/* Base styles (mobile) */
.grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--spacing-lg);
  padding: var(--spacing-md);
}

/* Tablet (768px+) */
@media (min-width: 768px) {
  .grid {
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  }
}

/* Desktop (1024px+) */
@media (min-width: 1024px) {
  .grid {
    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  }

  .header h1 {
    font-size: 3rem;
  }
}

/* Large Desktop (1400px+) */
@media (min-width: 1400px) {
  .container {
    max-width: 1400px;
    margin: 0 auto;
  }
}
```

## Animation Examples

```css
/* Slide Down on page load */
@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.header {
  animation: slideDown 0.6s ease-out;
}

/* Fade in grid of games */
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.grid {
  animation: fadeIn 0.4s ease-out;
}

/* Loading spinner */
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid var(--color-warm-grey);
  border-top-color: var(--color-mustard);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

/* Pulsing "LIVE" badge */
@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

.liveBadge {
  animation: pulse 2s infinite;
}
```

---

**These examples show production-quality code following React, CSS, and JavaScript best practices.**
