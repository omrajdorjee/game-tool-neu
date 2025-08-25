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
      console.log('🔍 Starting Steam game detection...');
      let detectedGames = await steamService.getInstalledGames();
      
      console.log(`📊 Detection result: ${detectedGames.length} games found`);
      
      // If no games detected, use mock data for demonstration
      if (detectedGames.length === 0) {
        console.log('⚠️ No real games detected, showing mock data');
        detectedGames = steamService.getMockGames();
      }
      
      setGames(detectedGames);
    } catch (error) {
      console.error('❌ Error loading games:', error);
      // Fallback to mock data
      setGames(steamService.getMockGames());
    } finally {
      setLoading(false);
    }
  };

  const handleLaunchGame = async (game) => {
    setSelectedGame(game);
    try {
      console.log(`🎮 User clicked launch for: ${game.name}`);
      const launched = await steamService.launchGame(game);
      if (launched) {
        console.log(`✅ Successfully initiated launch of ${game.name}`);
      } else {
        console.error(`❌ Failed to launch ${game.name}`);
        alert(`Failed to launch ${game.name}. Check console for details.`);
      }
    } catch (error) {
      console.error('❌ Error launching game:', error);
      alert(`Error launching ${game.name}: ${error.message}`);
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
          <p>🔍 Scanning Steam installation...</p>
          <p className="loading-details">Checking common Steam directories and reading game manifests</p>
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
                  {game.installed ? '✅ Installed' : '❌ Not Installed'}
                </p>
                <p className="game-type">{game.type}</p>
                {game.appid && (
                  <p className="game-appid">App ID: {game.appid}</p>
                )}
                <p className="game-path" title={game.path}>
                  📁 {game.path.length > 50 ? 
                    '...' + game.path.substring(game.path.length - 47) : 
                    game.path
                  }
                </p>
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
            <h3>🔍 No Steam games detected</h3>
            <p>We couldn't find any installed Steam games on your system.</p>
            <div className="troubleshooting">
              <h4>Possible reasons:</h4>
              <ul>
                <li>Steam is not installed in a common location</li>
                <li>Steam games are installed on a different drive</li>
                <li>Permission issues accessing Steam directories</li>
                <li>No games are currently installed</li>
              </ul>
              <p>Check the browser console (F12) for detailed scanning logs.</p>
            </div>
            <button onClick={handleRefresh} className="retry-btn">
              🔄 Scan Again
            </button>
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
