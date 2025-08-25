import React, { useState, useEffect } from 'react';
import './App.css';
import GameLauncher from './components/GameLauncher';
import OverlayHUD from './components/OverlayHUD';
import FloatingButton from './components/FloatingButton';
import WindowSelector from './components/WindowSelector';
import HUDControlPanel from './components/HUDControlPanel';

// Import Neutralino services
import { app, window as neutralinoWindow } from "@neutralinojs/lib";

function App() {
  const [showOverlay, setShowOverlay] = useState(false);
  const [currentView, setCurrentView] = useState('launcher'); // 'launcher', 'overlay', 'window-selector', 'hud-control'
  const [selectedWindow, setSelectedWindow] = useState(null);
  const [showHUDControlPanel, setShowHUDControlPanel] = useState(false);
  const [selectedDisplay, setSelectedDisplay] = useState(null);

  useEffect(() => {
    // Initialize Neutralino app
    const initializeApp = async () => {
      try {
        // Set up window close event
        await neutralinoWindow.setAlwaysOnTop(false);
        console.log('Game Tool UI initialized');
      } catch (error) {
        console.error('Error initializing app:', error);
      }
    };

    initializeApp();

    // Handle app close
    const handleAppClose = async () => {
      try {
        await app.exit();
      } catch (error) {
        console.error('Error closing app:', error);
      }
    };

    // Set up event listeners
    window.addEventListener('beforeunload', handleAppClose);

    return () => {
      window.removeEventListener('beforeunload', handleAppClose);
    };
  }, []);

  const handleToggleOverlay = () => {
    setShowOverlay(prev => !prev);
    if (!showOverlay) {
      setCurrentView('overlay');
    } else {
      setCurrentView('launcher');
    }
  };

  const handleWindowSelect = (window) => {
    setSelectedWindow(window);
    console.log('Selected window:', window);
  };

  const handleDisplaySelect = (display) => {
    setSelectedDisplay(display);
    console.log('Selected display:', display);
  };

  const openHUDControlPanel = () => {
    setShowHUDControlPanel(true);
    setCurrentView('hud-control');
  };

  const closeHUDControlPanel = () => {
    setShowHUDControlPanel(false);
    setCurrentView('launcher');
  };

  return (
    <div className="App">
      {/* HUD Control Panel - Separate Window Mode */}
      {showHUDControlPanel && currentView === 'hud-control' ? (
        <HUDControlPanel 
          targetWindow={selectedWindow}
          onClose={closeHUDControlPanel}
        />
      ) : (
        <>
          {/* Navigation Header */}
          <div className="app-header">
            <div className="header-content">
              <h1 className="app-title">🎮 Game Tool UI</h1>
              <div className="header-controls">
                <button 
                  className={`view-btn ${currentView === 'launcher' ? 'active' : ''}`}
                  onClick={() => setCurrentView('launcher')}
                >
                  Game Launcher
                </button>
                <button 
                  className={`view-btn ${currentView === 'window-selector' ? 'active' : ''}`}
                  onClick={() => setCurrentView('window-selector')}
                >
                  Window Selector
                </button>
                <button 
                  className={`view-btn ${currentView === 'overlay' ? 'active' : ''}`}
                  onClick={() => setCurrentView('overlay')}
                >
                  Overlay Demo
                </button>
                <button 
                  className="control-panel-btn"
                  onClick={openHUDControlPanel}
                >
                  🎛️ HUD Control Panel
                </button>
                <div className="overlay-status">
                  <span className={`status-indicator ${showOverlay ? 'active' : ''}`}></span>
                  Overlay: {showOverlay ? 'ON' : 'OFF'}
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="app-content">
            {currentView === 'launcher' && <GameLauncher />}
            
            {currentView === 'window-selector' && (
              <div className="window-selector-view">
                <div className="view-header">
                  <h2>🖥️ Select Target Window</h2>
                  <p>Choose which window or game you want to apply the overlay HUD to.</p>
                </div>
                <WindowSelector 
                  onWindowSelect={handleWindowSelect}
                  selectedWindow={selectedWindow}
                  onDisplaySelect={handleDisplaySelect}
                  selectedDisplay={selectedDisplay}
                />
                {(selectedWindow || selectedDisplay) && (
                  <div className="selection-actions">
                    {selectedDisplay && (
                      <div className="selection-summary">
                        <p>🖥️ Target Display: <strong>{selectedDisplay.name}</strong></p>
                        <p>📐 Resolution: {selectedDisplay.resolution.width}×{selectedDisplay.resolution.height}</p>
                      </div>
                    )}
                    {selectedWindow && (
                      <div className="selection-summary">
                        <p>🪟 Target Window: <strong>{selectedWindow.title}</strong></p>
                        <p>🎮 Type: {selectedWindow.isGame ? 'Game' : 'Application'}</p>
                      </div>
                    )}
                    <div className="action-buttons">
                      <button 
                        className="apply-overlay-btn"
                        onClick={() => {
                          setShowOverlay(true);
                          setCurrentView('overlay');
                        }}
                        disabled={!selectedDisplay && !selectedWindow}
                      >
                        Apply Overlay {selectedDisplay ? `to ${selectedDisplay.name}` : selectedWindow ? `to ${selectedWindow.title}` : ''}
                      </button>
                      <button 
                        className="control-panel-btn"
                        onClick={openHUDControlPanel}
                      >
                        Open HUD Control Panel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {currentView === 'overlay' && (
              <div className="overlay-demo">
                <div className="demo-info">
                  <h2>🎮 Overlay HUD Demo</h2>
                  <p>This demonstrates how the overlay would appear on your selected target.</p>
                  {selectedDisplay && (
                    <div className="target-info">
                      <p>🖥️ Target Display: <strong>{selectedDisplay.name}</strong></p>
                      <p>📐 Resolution: {selectedDisplay.resolution.width}×{selectedDisplay.resolution.height}</p>
                    </div>
                  )}
                  {selectedWindow && (
                    <div className="target-info">
                      <p>🪟 Target Window: <strong>{selectedWindow.title}</strong></p>
                      <p>🎮 Type: {selectedWindow.isGame ? 'Game Application' : 'Standard Application'}</p>
                    </div>
                  )}
                  {!selectedDisplay && !selectedWindow && (
                    <p>⚠️ No target selected. Use Window Selector to choose a display or window.</p>
                  )}
                  <p>Use the floating button to toggle the overlay on/off.</p>
                </div>
                <OverlayHUD isVisible={true} />
              </div>
            )}
          </div>

          {/* Floating Button - Always visible */}
          <FloatingButton 
            onToggleOverlay={handleToggleOverlay}
            overlayVisible={showOverlay}
          />

          {/* Actual Overlay when active */}
          {showOverlay && currentView !== 'overlay' && (
            <OverlayHUD isVisible={true} />
          )}
        </>
      )}
    </div>
  );
}

export default App;