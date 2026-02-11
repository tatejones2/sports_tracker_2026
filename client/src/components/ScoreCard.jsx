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
      {isLive && <div className={styles.liveBadge}>● LIVE</div>}
      {isFinal && <div className={styles.finalBadge}>FINAL</div>}

      <div className={styles.leagueBadge}>{game.league}</div>

      <div className={styles.gameContainer}>
        {/* Away Team */}
        <div className={styles.team}>
          {game.awayTeam.logoUrl && (
            <img 
              src={game.awayTeam.logoUrl} 
              alt={game.awayTeam.name}
              className={styles.logo}
            />
          )}
          <div className={styles.teamInfo}>
            <div className={styles.teamName}>{game.awayTeam.name}</div>
            <div className={styles.record}>{game.awayTeam.record}</div>
          </div>
          <div className={styles.score}>{game.awayTeam.score}</div>
        </div>

        {/* Divider */}
        <div className={styles.divider}></div>

        {/* Home Team */}
        <div className={styles.team}>
          {game.homeTeam.logoUrl && (
            <img 
              src={game.homeTeam.logoUrl} 
              alt={game.homeTeam.name}
              className={styles.logo}
            />
          )}
          <div className={styles.teamInfo}>
            <div className={styles.teamName}>{game.homeTeam.name}</div>
            <div className={styles.record}>{game.homeTeam.record}</div>
          </div>
          <div className={styles.score}>{game.homeTeam.score}</div>
        </div>
      </div>

      <div className={styles.footer}>
        <div className={styles.clock}>{game.clock}</div>
        <div className={styles.period}>Period {game.period}</div>
      </div>

      {game.odds && (
        <div className={styles.odds}>
          <span>Spread: {game.odds.spread}</span>
          <span>O/U: {game.odds.overUnder}</span>
        </div>
      )}
    </div>
  );
}
