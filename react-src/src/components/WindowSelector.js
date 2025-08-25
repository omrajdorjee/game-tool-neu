import React, { useState, useEffect } from 'react';
import windowDetectionService from '../services/windowDetectionService';
import DisplaySelector from './DisplaySelector';
import '../styles/WindowSelector.css';

const WindowSelector = ({ onWindowSelect, selectedWindow, onDisplaySelect, selectedDisplay }) => {
  const [availableWindows, setAvailableWindows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showOnlyGames, setShowOnlyGames] = useState(true);
  const [currentTab, setCurrentTab] = useState('displays'); // 'displays' or 'windows'

  useEffect(() => {
    loadWindows();
  }, []);

  const loadWindows = async () => {
    setLoading(true);
    try {
      const windows = await windowDetectionService.getAvailableWindows();
      setAvailableWindows(windows);
    } catch (error) {
      console.error('Error loading windows:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleWindowSelect = (window) => {
    windowDetectionService.setTargetWindow(window.id);
    onWindowSelect(window);
  };

  const handleRefresh = async () => {
    await windowDetectionService.refreshWindows();
    loadWindows();
  };

  const filteredWindows = showOnlyGames 
    ? availableWindows.filter(w => w.isGame)
    : availableWindows;

  if (loading) {
    return (
      <div className="window-selector">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Scanning running processes...</p>
          <small>Looking for games and applications on your PC</small>
        </div>
      </div>
    );
  }

  return (
    <div className="window-selector">
      <div className="selector-header">
        <h3>🎯 Target Selection</h3>
        <div className="header-controls">
          <div className="tab-switcher">
            <button 
              className={`tab-btn ${currentTab === 'displays' ? 'active' : ''}`}
              onClick={() => setCurrentTab('displays')}
            >
              🖥️ Displays
            </button>
            <button 
              className={`tab-btn ${currentTab === 'windows' ? 'active' : ''}`}
              onClick={() => setCurrentTab('windows')}
            >
              🪟 Windows
            </button>
          </div>
          {currentTab === 'windows' && (
            <>
              <label className="filter-toggle">
                <input
                  type="checkbox"
                  checked={showOnlyGames}
                  onChange={(e) => setShowOnlyGames(e.target.checked)}
                />
                Show only games ({filteredWindows.filter(w => w.isGame).length})
              </label>
              <button className="refresh-btn" onClick={handleRefresh}>
                🔄 Refresh ({availableWindows.length} found)
              </button>
            </>
          )}
        </div>
      </div>

      {/* Display Selection Tab */}
      {currentTab === 'displays' && (
        <DisplaySelector 
          onDisplaySelect={onDisplaySelect}
          selectedDisplay={selectedDisplay}
        />
      )}

      {/* Window Selection Tab */}
      {currentTab === 'windows' && (
        <>
          {loading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Scanning running processes...</p>
              <small>Looking for games and applications on your PC</small>
            </div>
          ) : (
            <>
              <div className="windows-list">
                {filteredWindows.length > 0 ? (
                  filteredWindows.map((window) => (
                    <div
                      key={window.id}
                      className={`window-item ${selectedWindow?.id === window.id ? 'selected' : ''}`}
                      onClick={() => handleWindowSelect(window)}
                    >
                      <div className="window-icon">
                        {window.isGame ? '🎮' : '🖥️'}
                      </div>
                      <div className="window-info">
                        <h4 className="window-title">{window.title}</h4>
                        <p className="window-process">{window.processName}</p>
                        <div className="window-details">
                          <span className="window-type">
                            {window.isGame ? '🎮 Game' : '💻 Application'}
                          </span>
                          {window.pid && (
                            <span className="window-pid">PID: {window.pid}</span>
                          )}
                          {window.memoryUsage && (
                            <span className="window-memory">RAM: {window.memoryUsage}</span>
                          )}
                        </div>
                      </div>
                      <div className="window-status">
                        <span className="status-indicator active"></span>
                        <span className="status-text">Running</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="no-windows">
                    <h4>No {showOnlyGames ? 'games' : 'applications'} detected</h4>
                    <p>
                      {showOnlyGames 
                        ? 'Try starting a game first, then refresh this list.'
                        : 'Unable to detect running applications. This might be due to permission restrictions.'
                      }
                    </p>
                    <div className="no-windows-actions">
                      <button onClick={handleRefresh} className="retry-btn">
                        🔄 Scan Again
                      </button>
                      <button onClick={() => setShowOnlyGames(!showOnlyGames)} className="toggle-filter-btn">
                        {showOnlyGames ? '📱 Show All Apps' : '🎮 Show Only Games'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {selectedWindow && (
                <div className="selected-window-info">
                  <h4>✅ Selected Target Window</h4>
                  <div className="selected-details">
                    <p><strong>Title:</strong> {selectedWindow.title}</p>
                    <p><strong>Process:</strong> {selectedWindow.processName}</p>
                    <p><strong>Type:</strong> {selectedWindow.isGame ? '🎮 Game' : '💻 Application'}</p>
                    {selectedWindow.pid && <p><strong>Process ID:</strong> {selectedWindow.pid}</p>}
                    {selectedWindow.memoryUsage && <p><strong>Memory Usage:</strong> {selectedWindow.memoryUsage}</p>}
                    <p><strong>Resolution:</strong> {selectedWindow.position.width}x{selectedWindow.position.height}</p>
                    <p className="overlay-note">
                      📍 The overlay HUD will appear on top of this {selectedWindow.isGame ? 'game' : 'application'}
                    </p>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
};

export default WindowSelector;
