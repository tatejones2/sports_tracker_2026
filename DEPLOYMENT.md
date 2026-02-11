# Deployment Guide

This guide covers deploying the Retro Sports Hub to production on Vercel (frontend) and Render (backend).

## Prerequisites

- GitHub account with the repository pushed
- Vercel account (free)
- Render account (free tier available)

## Part 1: Deploy Backend to Render

### Step 1: Push to GitHub

```bash
cd /Users/tatejones/Coding/Projects/sports_tracker
git init
git add .
git commit -m "Initial commit: Retro Sports Hub"
git remote add origin https://github.com/YOUR_USERNAME/retro-sports-hub.git
git push -u origin main
```

### Step 2: Create Render Service

1. Go to [render.com](https://render.com)
2. Sign up / Log in
3. Click "New" → "Web Service"
4. Connect your GitHub repository
5. Configure:
   - **Name:** `retro-sports-hub-api`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `cd server && npm start`
   - **Root Directory:** `.` (leave as is)

6. Environment Variables (optional):
   ```
   NODE_ENV=production
   PORT=3001
   ```

7. Click "Create Web Service"

**Your backend URL will be:** `https://retro-sports-hub-api.onrender.com`

### Step 3: Verify Backend

```bash
# Test health endpoint
curl https://retro-sports-hub-api.onrender.com/api/health

# Test scores endpoint
curl https://retro-sports-hub-api.onrender.com/api/scores/nba
```

## Part 2: Deploy Frontend to Vercel

### Step 1: Update API URL

Edit `client/src/hooks/useScores.js`:

```javascript
const API_BASE = import.meta.env.DEV 
  ? 'http://localhost:3001' 
  : 'https://retro-sports-hub-api.onrender.com'; // ← Update this URL
```

Commit:
```bash
git add client/src/hooks/useScores.js
git commit -m "Update API endpoint for production"
git push origin main
```

### Step 2: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Sign up / Log in with GitHub
3. Click "Add New..." → "Project"
4. Import your GitHub repository
5. Configure:
   - **Framework Preset:** React
   - **Root Directory:** `client`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

6. Click "Deploy"

**Your frontend URL will be:** `https://retro-sports-hub.vercel.app`

### Step 3: Verify Deployment

Visit `https://retro-sports-hub.vercel.app` and verify:

- ✅ Page loads without errors
- ✅ Header displays "RETRO SPORTS HUB"
- ✅ League buttons are clickable
- ✅ Scores load from the backend
- ✅ League selector works
- ✅ Date navigation works

## Troubleshooting Deployment

### Backend not responding
- **Check Render logs:** Go to Service → Logs
- **Verify ESPN API:** Test from local machine
- **Check environment variables:** Should have NODE_ENV=production

### Frontend showing blank screen
- **Check browser console (F12):** Look for API errors
- **Verify backend URL:** Is it correctly set in `useScores.js`?
- **Check CORS:** Should be enabled on backend (it is)

### Scores not loading
```bash
# From production, test:
curl https://retro-sports-hub-api.onrender.com/api/scores/nba

# If empty, ESPN API might be down or season is off
```

### Render free tier sleep
- Free tier services sleep after 15 min of inactivity
- Wake-up takes ~30 seconds
- For production use, upgrade to paid plan

## Continuous Deployment

Both Vercel and Render automatically redeploy when you push to GitHub:

```bash
# Make changes locally
git add .
git commit -m "Describe your changes"
git push origin main

# Both services automatically rebuild and deploy
```

## Custom Domain (Optional)

### Vercel
1. Domain Settings → Add Domain
2. Follow DNS configuration steps
3. Example: `sports.example.com`

### Render
1. Custom Domain → Connect Domain
2. Add CNAME record to your DNS provider
3. Example: `api.example.com`

## Environment-Specific Configuration

### Production Variables

**Vercel (Frontend)**
- `VITE_API_URL=https://retro-sports-hub-api.onrender.com`

**Render (Backend)**
- `NODE_ENV=production`
- `PORT=3001`

### Testing Production Locally

```bash
# Simulate production environment
cd client
VITE_API_URL=https://retro-sports-hub-api.onrender.com npm run dev
```

## Performance Monitoring

### Vercel Analytics
- Dashboard shows performance metrics
- Real user monitoring
- Error tracking

### Render Metrics
- CPU/Memory usage
- Request latency
- Error logs

## Scaling Recommendations

### If Traffic Increases

**Backend (Render):**
- Upgrade from free to paid tier
- Add more resources (CPU/RAM)
- Consider Redis caching

**Frontend (Vercel):**
- Already autoscales
- Consider upgrading to Pro for priority support

### Data Caching

Currently caches ESPN data for 60 seconds. Increase if needed:

```javascript
// In server/index.js
memoryCache.route({ defaultDuration: '5 minute' })
```

## Database Integration (Future)

To add persistent data:

1. Add PostgreSQL to Render
2. Update backend to store historical scores
3. Create API endpoints for historical data

```javascript
// Example future endpoint
app.get('/api/games/:gameId/history', async (req, res) => {
  // Query database for game history
});
```

## Monitoring & Alerts

### Set up Monitoring

**Render:**
- Notifications → Email on deployment failure
- Logs → Stream to external service

**Vercel:**
- Deployment notifications
- Error tracking with Sentry (optional)

## Rollback Strategy

If deployment goes wrong:

**Vercel:**
1. Dashboard → Deployments
2. Click previous deployment
3. Click "Redeploy"

**Render:**
1. Manual Services → Previous commit
2. Select deployment
3. Click "Revert"

## Cost Estimate

### Free Tier
- **Vercel:** Free (unlimited deployments)
- **Render:** Free (with sleeping services)
- **Total:** $0/month

### Production Tier
- **Vercel:** $20/month (Pro)
- **Render:** $5/month (Web Service)
- **Total:** ~$25/month

## Final Checklist

- [ ] Backend deployed to Render
- [ ] Backend responding to API calls
- [ ] Frontend deployed to Vercel
- [ ] Frontend loading with styles
- [ ] Scores displaying correctly
- [ ] League selector working
- [ ] Date navigation working
- [ ] Mobile responsive
- [ ] No console errors
- [ ] Custom domain configured (if desired)

---

**Congratulations!** Your Retro Sports Hub is now live on the internet. 🚀
