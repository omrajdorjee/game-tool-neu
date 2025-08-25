import React, { useState } from 'react';
import overlayService from '../services/overlayService';
import '../styles/FloatingButton.css';

const FloatingButton = ({ onToggleOverlay, overlayVisible }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e) => {
    if (e.button === 0) { // Left mouse button
      setIsDragging(true);
      const rect = e.target.getBoundingClientRect();
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    }
  };

  const handleToggleOverlay = async () => {
    try {
      await overlayService.toggleOverlay();
      onToggleOverlay();
    } catch (error) {
      console.error('Error toggling overlay:', error);
    }
  };

  const handleToggleAlwaysOnTop = async () => {
    try {
      const { window: neutralinoWindow } = await import("@neutralinojs/lib");
      await neutralinoWindow.setAlwaysOnTop(!overlayVisible);
    } catch (error) {
      console.error('Error toggling always on top:', error);
    }
  };

  React.useEffect(() => {
    const handleMouseMoveGlobal = (e) => {
      if (isDragging) {
        setPosition({
          x: e.clientX - dragOffset.x,
          y: e.clientY - dragOffset.y
        });
      }
    };

    const handleMouseUpGlobal = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMoveGlobal);
      document.addEventListener('mouseup', handleMouseUpGlobal);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMoveGlobal);
      document.removeEventListener('mouseup', handleMouseUpGlobal);
    };
  }, [isDragging, dragOffset]);

  return (
    <div 
      className={`floating-button ${isExpanded ? 'expanded' : ''} ${overlayVisible ? 'overlay-active' : ''}`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        cursor: isDragging ? 'grabbing' : 'grab'
      }}
      onMouseDown={handleMouseDown}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
    >
      <div className="floating-button-main">
        <span className="floating-button-icon">🎮</span>
        {isExpanded && (
          <div className="floating-button-menu">
            <button 
              className="menu-item toggle-overlay"
              onClick={handleToggleOverlay}
              title={overlayVisible ? "Hide Overlay" : "Show Overlay"}
            >
              {overlayVisible ? '📱' : '📺'} {overlayVisible ? 'Hide' : 'Show'} HUD
            </button>
            <button 
              className="menu-item always-on-top"
              onClick={handleToggleAlwaysOnTop}
              title="Toggle Always On Top"
            >
              📌 Always On Top
            </button>
            <button 
              className="menu-item settings"
              onClick={() => console.log('Settings clicked')}
              title="Settings"
            >
              ⚙️ Settings
            </button>
          </div>
        )}
      </div>
      
      {overlayVisible && (
        <div className="overlay-indicator">
          <div className="pulse-dot"></div>
        </div>
      )}
    </div>
  );
};

export default FloatingButton;
