# Product Requirements Document (PRD): Sports Tracker Website

## 1. Project Overview
**Product Name:** Retro Sports Hub
**Description:** A consolidated sports tracking dashboard featuring real-time scores, schedules, and standings for major US sports leagues. The platform distinguishes itself with a distinct "Mid-Century Modern" aesthetic, offering a premium, nostalgic user experience without the clutter of modern ad-heavy sports sites.
**Target Audience:** Sports enthusiasts who appreciate design and want a clean, focused way to check scores without distractions.

## 2. Objectives
- **Centralized Hub:** Aggregate data for MLB, NFL, NBA, NHL, NCAAM, CFB, and NCAA Baseball.
- **Real-Time Updates:** Provide live score updates with minimal latency (aiming for < 1 min delay).
- **Zero Cost Data:** Utilize free, public endpoints or scraping methods to avoid expensive sports data APIs.
- **Aesthetic Excellence:** Strict adherence to Mid-Century Modern design principles.

## 3. Core Features

### 3.1 Live Scoreboard (Home Page)
- **League Filtering:** Tabs or toggle switches to filter by league (e.g., "NBA", "NFL").
- **Game Cards:**
    - Teams (Names & Logos)
    - Live Score / Final Score
    - Game Status (Quarter/Inning, Time Remaining)
    - Betting Odds (Optional, distinct visual style)
- **Date Navigation:** Ability to go back to previous days or look ahead to future scheduled games.

### 3.2 Game Details View
- **Box Score:** Detailed stats for the selected game.
- **Play-by-Play:** (Stretch Goal) Text-based feed of game events.
- **Team Stats:** Comparison of key metrics (FG%, Turnovers, Hits, Errors, etc.).

### 3.3 Standings & Schedules
- **League Standings:** Tables showing wins, losses, win %, and streaks.
- **Team Schedules:** List view of upcoming games for specific teams.

## 4. Design Requirements (Mid-Century Modern)
- **Typography:** Strong geometric headers (e.g., Futura, Brandon Grotesque) paired with clean body text.
- **Color Palette:** Muted earth tones (Olive, Mustard, Terracotta, Teal) on high-contrast cream/off-white backgrounds.
- **UI Elements:**
    - Cards with rounded corners and subtle drop shadows (paper-like feel).
    - "Analog" elements: Flip-clock animations for scores, radio-dial style toggles.
    - Minimalist iconography.

## 5. Technical Constraints
- **Frontend:** React + Vite.
- **Backend:** Node.js/Express or Python/FastAPI (for data proxying).
- **Data Source:** **NO PAID APIs.** Must use hidden public endpoints (ESPN, Yahoo, NBA.com internal APIs) or web scraping.
- **Hosting:** Free tier preferred (Vercel + Render/Railway).

## 6. Success Metrics
- **Data Freshness:** Scores update within 60 seconds of real-time events.
- **Uptime:** Data sources remain available 99% of the time (requires robust error handling/fallback).
- **Load Time:** Initial page load under 1.5s.
