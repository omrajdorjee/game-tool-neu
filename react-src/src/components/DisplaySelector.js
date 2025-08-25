import React, { useState, useEffect } from 'react';
import windowDetectionService from '../services/windowDetectionService';
import '../styles/DisplaySelector.css';

const DisplaySelector = ({ onDisplaySelect, selectedDisplay }) => {
  const [availableDisplays, setAvailableDisplays] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeDisplays = async () => {
      setLoading(true);
      try {
        console.log('Loading displays...');
        const displays = await windowDetectionService.getAvailableDisplays();
        console.log('Displays loaded:', displays);
        setAvailableDisplays(displays);
      } catch (error) {
        console.error('Error loading displays:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeDisplays();
  }, []);

  const loadDisplays = async () => {
    setLoading(true);
    try {
      console.log('Loading displays...');
      const displays = await windowDetectionService.getAvailableDisplays();
      console.log('Displays loaded:', displays);
      setAvailableDisplays(displays);
      
      // Auto-select primary display if available
      const primaryDisplay = displays.find(d => d.isPrimary);
      if (primaryDisplay && !selectedDisplay) {
        handleDisplaySelect(primaryDisplay);
      }
    } catch (error) {
      console.error('Error loading displays:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDisplaySelect = (display) => {
    windowDetectionService.setTargetDisplay(display.id);
    onDisplaySelect(display);
  };

  if (loading) {
    return (
      <div className="display-selector">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Detecting available displays...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="display-selector">
      <div className="selector-header">
        <h3>🖥️ Select Target Display</h3>
        <p>Choose which display/monitor to show the overlay on</p>
      </div>

      <div className="displays-grid">
        {availableDisplays.length > 0 ? (
          availableDisplays.map((display) => (
            <div
              key={display.id}
              className={`display-card ${selectedDisplay?.id === display.id ? 'selected' : ''}`}
              onClick={() => handleDisplaySelect(display)}
            >
              <div className="display-visual">
                <div 
                  className={`display-icon ${display.type}`}
                  style={{
                    aspectRatio: `${display.resolution.width}/${display.resolution.height}`
                  }}
                >
                  {display.type === 'laptop' ? '💻' : '🖥️'}
                  {display.isPrimary && <span className="primary-badge">PRIMARY</span>}
                </div>
              </div>
              
              <div className="display-info">
                <h4 className="display-name">{display.name}</h4>
                <div className="display-details">
                  <p className="display-resolution">
                    📐 {display.resolution.width} × {display.resolution.height}
                  </p>
                  <p className="display-type">
                    {display.isPrimary ? '⭐ Primary Display' : '🔗 Extended Display'}
                  </p>
                  <p className="display-position">
                    📍 Position: ({display.position.x}, {display.position.y})
                  </p>
                </div>
              </div>

              <div className="display-status">
                <span className="status-indicator active"></span>
                <span className="status-text">Active</span>
              </div>
            </div>
          ))
        ) : (
          <div className="no-displays">
            <p>No displays detected</p>
            <button onClick={loadDisplays} className="retry-btn">
              Retry Detection
            </button>
          </div>
        )}
      </div>

      {selectedDisplay && (
        <div className="selected-display-info">
          <h4>📺 Selected Display:</h4>
          <div className="selected-details">
            <p><strong>Name:</strong> {selectedDisplay.name}</p>
            <p><strong>Resolution:</strong> {selectedDisplay.resolution.width}×{selectedDisplay.resolution.height}</p>
            <p><strong>Type:</strong> {selectedDisplay.isPrimary ? 'Primary Display' : 'Secondary Display'}</p>
            <p><strong>Position:</strong> X:{selectedDisplay.position.x}, Y:{selectedDisplay.position.y}</p>
            <div className="display-preview">
              <div className="preview-area">
                <div className="overlay-preview">
                  Overlay will appear here
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DisplaySelector;
