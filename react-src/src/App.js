import React, { useState, useEffect } from 'react';
import './App.css';
import GameLauncher from './components/GameLauncher';
import OverlayHUD from './components/OverlayHUD';
import FloatingButton from './components/FloatingButton';

// Import Neutralino services
import { app, window as neutralinoWindow } from "@neutralinojs/lib";

function App() {
  const [showOverlay, setShowOverlay] = useState(false);
  const [currentView, setCurrentView] = useState('launcher'); // 'launcher' or 'overlay'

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

  return (
    <div className="App">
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
              className={`view-btn ${currentView === 'overlay' ? 'active' : ''}`}
              onClick={() => setCurrentView('overlay')}
            >
              Overlay Demo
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
        {currentView === 'launcher' ? (
          <GameLauncher />
        ) : (
          <div className="overlay-demo">
            {/* <div className="demo-info">
              <h2>Overlay HUD Demo</h2>
              <p>This demonstrates how the overlay would appear on top of games.</p>
              <p>Use the floating button to toggle the overlay on/off.</p>
            </div> */}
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
      {showOverlay && currentView === 'launcher' && (
        <OverlayHUD isVisible={true} />
      )}
    </div>
  );
}

export default App;