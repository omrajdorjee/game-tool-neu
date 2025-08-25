import React, { useState, useEffect } from 'react';
import overlayService from '../services/overlayService';
import '../styles/HUDControlPanel.css';

const HUDControlPanel = ({ targetWindow, onClose }) => {
  const [hudData, setHudData] = useState(overlayService.getOverlayData());
  const [overlaySettings, setOverlaySettings] = useState({
    opacity: 0.9,
    scale: 1.0,
    position: { x: 50, y: 50 },
    autoHide: false,
    showBorder: true
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setHudData(overlayService.getOverlayData());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleHealthChange = (newHealth) => {
    overlayService.updateOverlayData({ health: newHealth });
    setHudData(overlayService.getOverlayData());
  };

  const handleAmmoChange = (newAmmo) => {
    overlayService.updateOverlayData({ ammo: newAmmo });
    setHudData(overlayService.getOverlayData());
  };

  const handleSettingChange = (setting, value) => {
    setOverlaySettings(prev => ({
      ...prev,
      [setting]: value
    }));
  };

  const handlePositionChange = (axis, value) => {
    setOverlaySettings(prev => ({
      ...prev,
      position: {
        ...prev.position,
        [axis]: parseInt(value)
      }
    }));
  };

  const resetToDefaults = () => {
    handleHealthChange(100);
    handleAmmoChange(30);
    setOverlaySettings({
      opacity: 0.9,
      scale: 1.0,
      position: { x: 50, y: 50 },
      autoHide: false,
      showBorder: true
    });
  };

  return (
    <div className="hud-control-panel">
      <div className="panel-header">
        <div className="header-left">
          <h2>🎮 HUD Control Panel</h2>
          {targetWindow && (
            <p className="target-info">
              Target: <strong>{targetWindow.title}</strong>
            </p>
          )}
        </div>
        <div className="header-right">
          <button className="minimize-btn" onClick={() => console.log('Minimize')}>
            ➖
          </button>
          <button className="close-btn" onClick={onClose}>
            ❌
          </button>
        </div>
      </div>

      <div className="panel-content">
        {/* Health Controls */}
        <div className="control-section">
          <h3>⚡ Health Management</h3>
          <div className="control-row">
            <label>Current Health: {hudData.health}%</label>
            <input
              type="range"
              min="0"
              max="100"
              value={hudData.health}
              onChange={(e) => handleHealthChange(parseInt(e.target.value))}
              className="health-slider"
            />
          </div>
          <div className="control-buttons">
            <button onClick={() => handleHealthChange(100)} className="preset-btn">
              Full Health
            </button>
            <button onClick={() => handleHealthChange(25)} className="preset-btn warning">
              Low Health
            </button>
            <button onClick={() => handleHealthChange(0)} className="preset-btn danger">
              Critical
            </button>
          </div>
        </div>

        {/* Ammo Controls */}
        <div className="control-section">
          <h3>🔫 Ammo Management</h3>
          <div className="control-row">
            <label>Current Ammo: {hudData.ammo}/{hudData.maxAmmo}</label>
            <input
              type="range"
              min="0"
              max={hudData.maxAmmo}
              value={hudData.ammo}
              onChange={(e) => handleAmmoChange(parseInt(e.target.value))}
              className="ammo-slider"
            />
          </div>
          <div className="control-buttons">
            <button onClick={() => handleAmmoChange(hudData.maxAmmo)} className="preset-btn">
              Full Ammo
            </button>
            <button onClick={() => handleAmmoChange(5)} className="preset-btn warning">
              Low Ammo
            </button>
            <button onClick={() => handleAmmoChange(0)} className="preset-btn danger">
              Empty
            </button>
          </div>
        </div>

        {/* Overlay Settings */}
        <div className="control-section">
          <h3>⚙️ Overlay Settings</h3>
          
          <div className="setting-row">
            <label>Opacity: {Math.round(overlaySettings.opacity * 100)}%</label>
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.1"
              value={overlaySettings.opacity}
              onChange={(e) => handleSettingChange('opacity', parseFloat(e.target.value))}
            />
          </div>

          <div className="setting-row">
            <label>Scale: {overlaySettings.scale}x</label>
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={overlaySettings.scale}
              onChange={(e) => handleSettingChange('scale', parseFloat(e.target.value))}
            />
          </div>

          <div className="setting-row">
            <label>Position X: {overlaySettings.position.x}px</label>
            <input
              type="range"
              min="0"
              max="1920"
              value={overlaySettings.position.x}
              onChange={(e) => handlePositionChange('x', e.target.value)}
            />
          </div>

          <div className="setting-row">
            <label>Position Y: {overlaySettings.position.y}px</label>
            <input
              type="range"
              min="0"
              max="1080"
              value={overlaySettings.position.y}
              onChange={(e) => handlePositionChange('y', e.target.value)}
            />
          </div>

          <div className="checkbox-row">
            <label>
              <input
                type="checkbox"
                checked={overlaySettings.autoHide}
                onChange={(e) => handleSettingChange('autoHide', e.target.checked)}
              />
              Auto-hide when inactive
            </label>
          </div>

          <div className="checkbox-row">
            <label>
              <input
                type="checkbox"
                checked={overlaySettings.showBorder}
                onChange={(e) => handleSettingChange('showBorder', e.target.checked)}
              />
              Show overlay border
            </label>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="control-section">
          <h3>🚀 Quick Actions</h3>
          <div className="action-buttons">
            <button onClick={resetToDefaults} className="action-btn">
              Reset to Defaults
            </button>
            <button 
              onClick={() => overlayService.detectHealthData()} 
              className="action-btn"
            >
              Auto-Detect Health
            </button>
            <button 
              onClick={() => console.log('Save preset')} 
              className="action-btn"
            >
              Save Preset
            </button>
            <button 
              onClick={() => console.log('Load preset')} 
              className="action-btn"
            >
              Load Preset
            </button>
          </div>
        </div>
      </div>

      {/* Live Preview */}
      <div className="live-preview">
        <h4>Live Preview</h4>
        <div 
          className="preview-hud"
          style={{
            opacity: overlaySettings.opacity,
            transform: `scale(${overlaySettings.scale})`,
            left: `${overlaySettings.position.x}px`,
            top: `${overlaySettings.position.y}px`,
            border: overlaySettings.showBorder ? '1px solid #e94560' : 'none'
          }}
        >
          <div className="preview-health">
            Health: {hudData.health}%
          </div>
          <div className="preview-ammo">
            Ammo: {hudData.ammo}/{hudData.maxAmmo}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HUDControlPanel;
