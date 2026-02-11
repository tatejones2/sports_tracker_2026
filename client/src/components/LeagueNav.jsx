import React from 'react';
import styles from './LeagueNav.module.css';

const LEAGUES = [
  { id: 'nba', label: 'NBA', icon: '🏀' },
  { id: 'nfl', label: 'NFL', icon: '🏈' },
  { id: 'mlb', label: 'MLB', icon: '⚾' },
  { id: 'nhl', label: 'NHL', icon: '🏒' },
  { id: 'ncaam', label: 'NCAAM', icon: '🏀' },
  { id: 'cfb', label: 'CFB', icon: '🏈' },
  { id: 'ncaab', label: 'NCAA Baseball', icon: '⚾' },
];

export function LeagueNav({ selectedLeague, onLeagueChange }) {
  return (
    <nav className={styles.nav}>
      <div className={styles.label}>SELECT LEAGUE:</div>
      <div className={styles.buttons}>
        {LEAGUES.map(league => (
          <button
            key={league.id}
            className={`${styles.button} ${selectedLeague === league.id ? styles.active : ''}`}
            onClick={() => onLeagueChange(league.id)}
            aria-pressed={selectedLeague === league.id}
          >
            <span className={styles.icon}>{league.icon}</span>
            <span className={styles.label}>{league.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
