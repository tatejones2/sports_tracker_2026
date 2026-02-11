import express from 'express';
import cors from 'cors';
import axios from 'axios';

const app = express();
const PORT = process.env.PORT || 3001;

// Simple in-memory cache implementation
const memoryCache = {};
function cacheRoute(duration) {
  return (req, res, next) => {
    const key = req.originalUrl;
    const cached = memoryCache[key];
    
    if (cached && Date.now() - cached.timestamp < duration) {
      return res.json(cached.data);
    }
    
    const originalJson = res.json;
    res.json = function(data) {
      memoryCache[key] = { data, timestamp: Date.now() };
      return originalJson.call(this, data);
    };
    next();
  };
}

// Parse duration string to milliseconds
function parseDuration(durationStr) {
  if (durationStr === '1 minute') return 60 * 1000;
  if (durationStr === '5 minute') return 5 * 60 * 1000;
  return 60 * 1000; // default 1 minute
}

app.use(cors());
app.use(express.json());

// League to ESPN mapping
const leagueMapping = {
  nba: { sport: 'basketball', league: 'nba' },
  nfl: { sport: 'football', league: 'nfl' },
  mlb: { sport: 'baseball', league: 'mlb' },
  nhl: { sport: 'hockey', league: 'nhl' },
  ncaam: { sport: 'basketball', league: 'mens-college-basketball' },
  cfb: { sport: 'football', league: 'college-football' },
  ncaab: { sport: 'baseball', league: 'college-baseball' }
};

// Normalize game data from ESPN response
function normalizeGame(game, league) {
  const status = game.status?.type?.state || 'SCHEDULED';
  const statusMap = {
    'pre': 'SCHEDULED',
    'in': 'LIVE',
    'post': 'FINAL'
  };

  return {
    id: game.id,
    league: league.toUpperCase(),
    status: statusMap[status] || status,
    period: game.status?.period || 1,
    clock: game.status?.displayClock || 'TBD',
    homeTeam: {
      name: game.competitions?.[0]?.competitors?.[0]?.team?.displayName || 'N/A',
      score: game.competitions?.[0]?.competitors?.[0]?.score || 0,
      logoUrl: game.competitions?.[0]?.competitors?.[0]?.team?.logo || '',
      record: game.competitions?.[0]?.competitors?.[0]?.record?.[0]?.summary || ''
    },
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

// Fetch scores from ESPN
async function fetchFromESPN(sport, league) {
  try {
    const url = `https://site.api.espn.com/apis/site/v2/sports/${sport}/${league}/scoreboard`;
    const response = await axios.get(url, { timeout: 10000 });
    
    if (response.data?.events) {
      return response.data.events.map(game => normalizeGame(game, league.split('-')[0]));
    }
    return [];
  } catch (error) {
    console.error(`Error fetching ${sport}/${league}:`, error.message);
    return [];
  }
}

// Filter games by date
function filterGamesByDate(games, dateStr) {
  if (!dateStr) return games;
  
  return games.filter(game => {
    if (!game.date) return false;
    const gameDate = new Date(game.date);
    const gameDateStr = gameDate.toISOString().split('T')[0];
    return gameDateStr === dateStr;
  });
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Scores endpoint with caching
app.get('/api/scores/:league', cacheRoute(60 * 1000), async (req, res) => {
  const { league } = req.params;
  const { date } = req.query;
  const mapping = leagueMapping[league.toLowerCase()];

  if (!mapping) {
    return res.status(400).json({ 
      error: 'Invalid league. Supported: nba, nfl, mlb, nhl, ncaam, cfb, ncaab' 
    });
  }

  try {
    let games = await fetchFromESPN(mapping.sport, mapping.league);
    
    // Filter by date if provided
    if (date) {
      games = filterGamesByDate(games, date);
    }
    
    res.json({ league: league.toUpperCase(), games, timestamp: new Date().toISOString() });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch scores', message: error.message });
  }
});

// All scores endpoint
app.get('/api/scores', cacheRoute(60 * 1000), async (req, res) => {
  try {
    const allScores = {};
    const promises = Object.entries(leagueMapping).map(async ([key, mapping]) => {
      const games = await fetchFromESPN(mapping.sport, mapping.league);
      allScores[key] = games;
    });

    await Promise.all(promises);
    res.json({ data: allScores, timestamp: new Date().toISOString() });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch all scores', message: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🏆 Retro Sports Hub Server running on http://localhost:${PORT}`);
});
