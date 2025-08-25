import React, { useState, useEffect } from 'react';
import overlayService from '../services/overlayService';
import '../styles/OverlayHUD.css';

const OverlayHUD = ({ isVisible }) => {
  const [hudData, setHudData] = useState(overlayService.getOverlayData());

  useEffect(() => {
    let interval;
    if (isVisible) {
      interval = setInterval(async () => {
        // Simulate real-time data updates
        await overlayService.detectHealthData();
        await overlayService.detectAmmoData();
        setHudData(overlayService.getOverlayData());
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isVisible]);

  const healthPercentage = (hudData.health / hudData.maxHealth) * 100;

  if (!isVisible) return null;

  return (
    <div className="overlay-hud">
      <div className="hud-container">
        {/* Health Section */}
        <div className="hud-section health-section">
          <div className="section-header">
            <span className="section-label">Health: {Math.round(healthPercentage)}%</span>
            <button className="increase-btn" onClick={() => {
              const newHealth = Math.min(hudData.maxHealth, hudData.health + 10);
              overlayService.updateOverlayData({ health: newHealth });
              setHudData(overlayService.getOverlayData());
            }}>
              Increase health ▶
            </button>
          </div>
          <div className="health-bar">
            <div className="health-segments">
              {Array.from({ length: 30 }, (_, i) => (
                <div 
                  key={i} 
                  className={`health-segment ${i < (healthPercentage / 100 * 30) ? 'filled' : 'empty'}`}
                />
              ))}
            </div>
            <div className="health-values">
              <span className="current-health">{Math.round(healthPercentage)}%</span>
              <span className="max-health">100%</span>
            </div>
          </div>
          <button className="detect-btn">Detect health data</button>
        </div>

        {/* Ammo Section */}
        <div className="hud-section ammo-section">
          <div className="section-header">
            <span className="section-label">Ammo: {hudData.ammo}/{hudData.maxAmmo}</span>
            <button className="add-ammo-btn" onClick={() => {
              const newAmmo = Math.min(hudData.maxAmmo, hudData.ammo + 5);
              overlayService.updateOverlayData({ ammo: newAmmo });
              setHudData(overlayService.getOverlayData());
            }}>
              Add Ammo ▶
            </button>
          </div>
        </div>

        {/* Weapons Section */}
        <div className="hud-section weapons-section">
          <div className="section-header">
            <span className="section-label">Weapons</span>
            <button className="details-btn">Details</button>
          </div>
          <div className="weapons-grid">
            <div className="weapon-slot">⚔️ Leviathan Axe</div>
            <div className="weapon-slot">🔥 Blades of Chaos</div>
            <div className="weapon-slot">🏹 Bow</div>
          </div>
        </div>

        {/* Skills Section */}
        <div className="hud-section skills-section">
          <div className="section-header">
            <span className="section-label">Skills</span>
            <button className="configure-btn">Configure</button>
          </div>
          <div className="skills-grid">
            <div className="skill-slot">💪 Strength</div>
            <div className="skill-slot">⚡ Runic</div>
            <div className="skill-slot">🛡️ Defense</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OverlayHUD;
