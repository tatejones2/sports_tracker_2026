# Installation & Setup Guide

## Step 1: Install Dependencies

From the root directory:

```bash
npm run install:all
```

This will install dependencies for both client and server.

## Step 2: Start the Backend Server

In one terminal:

```bash
cd server
npm run dev
```

You should see:
```
🏆 Retro Sports Hub Server running on http://localhost:3001
```

Test the health endpoint:
```bash
curl http://localhost:3001/api/health
```

## Step 3: Start the Frontend

In another terminal:

```bash
cd client
npm run dev
```

You should see Vite output with:
```
Local:   http://localhost:5173
```

## Step 4: Open in Browser

Navigate to `http://localhost:5173` and you should see:

- 🎨 **Cream-colored background** with deep teal header
- 🏆 **"RETRO SPORTS HUB"** title with mustard accent
- 🔘 **League selection buttons** (NBA, NFL, MLB, NHL, NCAAM, CFB, NCAA Baseball)
- 📅 **Date selector** with Previous/Today/Next navigation
- 🎴 **Game cards** with team names, scores, logos, and status

## Available Leagues

- `nba` - National Basketball Association
- `nfl` - National Football League
- `mlb` - Major League Baseball
- `nhl` - National Hockey League
- `ncaam` - NCAA Men's Basketball
- `cfb` - College Football
- `ncaab` - NCAA Baseball

## Testing Different Leagues

The app automatically fetches live data from ESPN. Some tips:

- **NBA/NFL/MLB/NHL:** Available year-round (though fewer games in off-season)
- **NCAAM:** Active during college basketball season (Nov-Apr)
- **CFB:** Active during college football season (Sept-Jan)
- **NCAA Baseball:** Active during college baseball season (Feb-June)

## Troubleshooting

### Backend won't start
```bash
# Check if port 3001 is already in use
lsof -i :3001
# Kill process if needed
kill -9 <PID>
```

### Frontend won't start
```bash
# Check if port 5173 is already in use
lsof -i :5173
```

### No scores appearing
- Check browser console for errors (F12)
- Verify backend is running: `curl http://localhost:3001/api/health`
- Try a different league
- Some leagues may have no games scheduled today

### CORS errors
- Ensure both services are running
- Frontend proxy is configured in `client/vite.config.js`
- Backend has CORS enabled

## API Testing

Test endpoints directly:

```bash
# Get NBA scores
curl http://localhost:3001/api/scores/nba

# Get all leagues
curl http://localhost:3001/api/scores

# Get specific league (replace with nfl, mlb, etc.)
curl http://localhost:3001/api/scores/nfl
```

## Build for Production

Frontend:
```bash
cd client
npm run build
# Output: dist/ folder
```

Server requires no build step; just deploy `server/` directory.

## Environment Variables

### Client (optional)
Create `client/.env`:
```
VITE_API_URL=https://your-backend-api.com
```

### Server (optional)
Create `server/.env`:
```
PORT=3001
NODE_ENV=production
```

---

**You're all set!** Enjoy your premium sports dashboard. 🏆
