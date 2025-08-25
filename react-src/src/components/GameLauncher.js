import React, { useState, useEffect } from 'react';
import steamService from '../services/steamService';
import '../styles/GameLauncher.css';

const GameLauncher = () => {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedGame, setSelectedGame] = useState(null);

  useEffect(() => {
    loadGames();
  }, []);

  const loadGames = async () => {
    setLoading(true);
    try {
      let detectedGames = await steamService.getInstalledGames();
      
      // If no games detected, use mock data for demonstration
      if (detectedGames.length === 0) {
        detectedGames = steamService.getMockGames();
      }
      
      setGames(detectedGames);
    } catch (error) {
      console.error('Error loading games:', error);
      // Fallback to mock data
      setGames(steamService.getMockGames());
    } finally {
      setLoading(false);
    }
  };

  const handleLaunchGame = async (game) => {
    setSelectedGame(game);
    try {
      const launched = await steamService.launchGame(game.path);
      if (launched) {
        console.log(`Launching ${game.name}...`);
      } else {
        console.error(`Failed to launch ${game.name}`);
      }
    } catch (error) {
      console.error('Error launching game:', error);
    }
  };

  const handleRefresh = () => {
    loadGames();
  };

  if (loading) {
    return (
      <div className="game-launcher">
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Detecting Steam games...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="game-launcher">
      <div className="launcher-header">
        <h2>Game Library</h2>
        <button className="refresh-btn" onClick={handleRefresh}>
          Refresh
        </button>
      </div>
      
      <div className="games-grid">
        {games.length > 0 ? (
          games.map((game, index) => (
            <div 
              key={index} 
              className={`game-card ${selectedGame?.name === game.name ? 'selected' : ''}`}
              onClick={() => setSelectedGame(game)}
            >
              <div className="game-icon">
                {game.icon ? (
                  <img src={game.icon} alt={game.name} />
                ) : (
                  <div className="default-icon">🎮</div>
                )}
              </div>
              <div className="game-info">
                <h3 className="game-title">{game.name}</h3>
                <p className="game-status">
                  {game.installed ? 'Installed' : 'Not Installed'}
                </p>
                <p className="game-type">{game.type}</p>
              </div>
              <div className="game-actions">
                <button 
                  className="launch-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLaunchGame(game);
                  }}
                  disabled={!game.installed}
                >
                  {game.installed ? 'Launch' : 'Install'}
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="no-games">
            <p>No games detected. Make sure Steam is installed.</p>
            <button onClick={handleRefresh}>Try Again</button>
          </div>
        )}
      </div>
      
      {selectedGame && (
        <div className="game-details">
          <h3>Selected: {selectedGame.name}</h3>
          <p>Path: {selectedGame.path}</p>
          <p>Status: {selectedGame.installed ? 'Ready to play' : 'Not installed'}</p>
        </div>
      )}
    </div>
  );
};

export default GameLauncher;
