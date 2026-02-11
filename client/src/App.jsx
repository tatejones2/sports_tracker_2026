import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { format } from 'date-fns';
import { LeagueNav } from './components/LeagueNav';
import { DateSelector } from './components/DateSelector';
import { ScoreCard } from './components/ScoreCard';
import { useScores } from './hooks/useScores';
import styles from './App.module.css';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

function DashboardContent() {
  const [selectedLeague, setSelectedLeague] = useState('nba');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const { data: games, isLoading, error } = useScores(selectedLeague, selectedDate);

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <h1>⏰ RETRO SPORTS HUB</h1>
          <p className={styles.tagline}>Live Scores. Premium Design. Zero Ads.</p>
        </div>
      </header>

      {/* League Navigation */}
      <LeagueNav 
        selectedLeague={selectedLeague} 
        onLeagueChange={setSelectedLeague}
      />

      {/* Date Selector */}
      <DateSelector 
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
      />

      {/* Status Messages */}
      {isLoading && (
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p>Loading {selectedLeague.toUpperCase()} scores...</p>
        </div>
      )}

      {error && (
        <div className={styles.error}>
          <p>⚠️ Connection lost. Retrying...</p>
          <small>{error.message}</small>
        </div>
      )}

      {/* Games Grid */}
      {games && games.length > 0 ? (
        <div className={styles.grid}>
          {games.map(game => (
            <ScoreCard key={game.id} game={game} />
          ))}
        </div>
      ) : !isLoading && (
        <div className={styles.empty}>
          <p>No games scheduled for {format(selectedDate, 'MMMM d, yyyy')}</p>
        </div>
      )}

      {/* Footer */}
      <footer className={styles.footer}>
        <p>Last updated: {new Date().toLocaleTimeString()}</p>
        <p className={styles.credit}>
          Premium sports dashboard with mid-century modern aesthetics
        </p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <DashboardContent />
    </QueryClientProvider>
  );
}
