# Retro Sports Hub

A premium, ad-free sports dashboard with mid-century modern aesthetics. Live scores for NBA, NFL, MLB, NHL, NCAAM, CFB, and NCAA Baseball.

## ⚡ Quick Start

### Prerequisites
- Node.js 16+
- npm or yarn

### Local Development

**Terminal 1 - Start Backend Server:**
```bash
cd server
npm install
npm run dev
```

**Terminal 2 - Start Frontend (Vite):**
```bash
cd client
npm install
npm run dev
```

The app will be available at `http://localhost:5173`

## 🎨 Design Philosophy

**"Retro Future Sports"** - Combines 1950s/60s geometric design with modern usability.

### Color Palette
- **Mustard Yellow** (#E3B505) - Accents & "LIVE" indicators
- **Olive Green** (#5F6B4E) - Success states
- **Burnt Orange** (#CC5803) - Alerts & Final scores
- **Deep Teal** (#2B4141) - Headers & primary text
- **Cream** (#F4F1DE) - Main background

### Typography
- **Headings:** Josefin Sans (geometric, uppercase)
- **Body:** DM Sans (clean, humanist)
- **Scores:** Chivo Mono (monospace, retro digital)

## 🏗️ Architecture

```
sports_tracker/
├── client/               # React + Vite Frontend
│   ├── src/
│   │   ├── components/   # UI Components (ScoreCard, LeagueNav, DateSelector)
│   │   ├── hooks/        # React Query integration
│   │   ├── App.jsx       # Main app component
│   │   └── index.css     # Global styles & design tokens
│   └── index.html
│
└── server/              # Node.js/Express Proxy
    ├── index.js         # ESPN data proxy with caching
    └── package.json
```

## 📡 API Endpoints

### Backend Proxy (`localhost:3001`)

- `GET /api/health` - Health check
- `GET /api/scores/:league` - Get scores for specific league
  - Supported: `nba`, `nfl`, `mlb`, `nhl`, `ncaam`, `cfb`, `ncaab`
- `GET /api/scores` - Get all leagues at once

### Data Schema
```typescript
interface Game {
  id: string;
  league: string;
  status: "SCHEDULED" | "LIVE" | "FINAL";
  period: number;
  clock: string;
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
  odds?: { spread: string; overUnder: string };
}
```

## 🌐 Data Sources

- **ESPN Public API** - Primary source for all major leagues
  - `site.api.espn.com/apis/site/v2/sports/{sport}/{league}/scoreboard`
  - Covers: NFL, NBA, MLB, NHL, NCAAM, CFB, NCAA Baseball
- **Caching Strategy** - 60-second TTL to prevent rate limiting
- **Zero Cost** - No paid APIs; uses public endpoints only

## 🚀 Deployment

### Frontend (Vercel)
```bash
cd client
npm run build
# Deploy to Vercel (auto-detected from package.json)
```

### Backend (Render.com or Railway)
```bash
cd server
# Deploy from GitHub repo or container
```

**Update client `.env`:**
```
VITE_API_URL=https://your-backend-url.com
```

## ⚙️ Key Features

✅ **Live Score Updates** - Refetches every 30 seconds  
✅ **Mid-Century Modern Design** - Geometric, nostalgic aesthetic  
✅ **Zero Ads** - Clean, focused interface  
✅ **Responsive** - Mobile-first design  
✅ **Error Handling** - Graceful fallbacks & retry logic  
✅ **Timezone Support** - Automatic local time conversion  

## 🎬 Animations & Interactions

- **Hard shadows** with hover transforms
- **Flip-card** style score updates (planned)
- **Dotted line** separators
- **Pulse animation** for "LIVE" badge
- **Snappy transitions** (ease-out curves)

## 📝 File Structure

```
client/
├── src/
│   ├── components/
│   │   ├── ScoreCard.jsx           # Game tile component
│   │   ├── ScoreCard.module.css
│   │   ├── LeagueNav.jsx           # League selector
│   │   ├── LeagueNav.module.css
│   │   ├── DateSelector.jsx        # Date picker
│   │   └── DateSelector.module.css
│   ├── hooks/
│   │   └── useScores.js            # React Query integration
│   ├── App.jsx
│   ├── App.module.css
│   ├── main.jsx
│   └── index.css                   # Design tokens & global styles
├── index.html
├── vite.config.js
└── package.json

server/
├── index.js                        # Express app & ESPN proxy
└── package.json
```

## 🔧 Environment Variables

### Client (`.env` in client/)
```
VITE_API_URL=http://localhost:3001  # Dev
VITE_API_URL=https://api.example.com # Prod
```

### Server (`.env` in server/)
```
PORT=3001
NODE_ENV=development
```

## 🐛 Troubleshooting

**CORS Errors?**
- Ensure server has `app.use(cors())`
- Check frontend proxy config in `vite.config.js`

**No Data?**
- Some leagues are seasonal (CFB, NCAAM in off-season)
- Check `/api/health` endpoint first
- Verify ESPN endpoint is responding

**Rate Limited?**
- Increase cache TTL in server `index.js`
- Default: 60 seconds; try 2-5 minutes during testing

## 📊 Performance Targets

- **Initial Load:** < 1.5s
- **Data Freshness:** < 60s delay on live events
- **Uptime:** 99% (ESPN availability dependent)

## 🎯 Future Enhancements

- [ ] Box scores & play-by-play
- [ ] Team schedules & standings
- [ ] Notifications for score updates
- [ ] Dark mode theme
- [ ] Mobile app (React Native)

---

Built with ❤️ following mid-century modern principles. Premium design for the sports enthusiast.
