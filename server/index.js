import express from 'express';
import cors from 'cors';
import axios from 'axios';
import cache from 'apicache';

const app = express();
const PORT = process.env.PORT || 3001;
let memoryCache = cache.memory();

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

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Scores endpoint with caching
app.get('/api/scores/:league', memoryCache.route({ defaultDuration: '1 minute' }), async (req, res) => {
  const { league } = req.params;
  const mapping = leagueMapping[league.toLowerCase()];

  if (!mapping) {
    return res.status(400).json({ 
      error: 'Invalid league. Supported: nba, nfl, mlb, nhl, ncaam, cfb, ncaab' 
    });
  }

  try {
    const games = await fetchFromESPN(mapping.sport, mapping.league);
    res.json({ league: league.toUpperCase(), games, timestamp: new Date().toISOString() });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch scores', message: error.message });
  }
});

// All scores endpoint
app.get('/api/scores', memoryCache.route({ defaultDuration: '1 minute' }), async (req, res) => {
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
