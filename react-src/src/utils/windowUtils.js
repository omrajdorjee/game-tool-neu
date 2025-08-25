// Window management utilities for NeutralinoJS

import { window as neutralinoWindow } from "@neutralinojs/lib";

export const WindowUtils = {
  // Set window to always on top
  async setAlwaysOnTop(enabled = true) {
    try {
      await neutralinoWindow.setAlwaysOnTop(enabled);
      return true;
    } catch (error) {
      console.error('Error setting always on top:', error);
      return false;
    }
  },

  // Make window transparent for overlay effect
  async setTransparency(enabled = true) {
    try {
      // Note: This would require custom implementation in production
      console.log(`Transparency ${enabled ? 'enabled' : 'disabled'}`);
      return true;
    } catch (error) {
      console.error('Error setting transparency:', error);
      return false;
    }
  },

  // Minimize window to system tray
  async minimizeToTray() {
    try {
      await neutralinoWindow.hide();
      return true;
    } catch (error) {
      console.error('Error minimizing to tray:', error);
      return false;
    }
  },

  // Center window on screen
  async centerWindow() {
    try {
      await neutralinoWindow.center();
      return true;
    } catch (error) {
      console.error('Error centering window:', error);
      return false;
    }
  },

  // Set window size and position for overlay mode
  async setOverlayMode(enabled = true) {
    try {
      if (enabled) {
        await neutralinoWindow.setSize({ width: 400, height: 300 });
        await neutralinoWindow.move(50, 50);
        await neutralinoWindow.setAlwaysOnTop(true);
      } else {
        await neutralinoWindow.setSize({ width: 1200, height: 800 });
        await neutralinoWindow.center();
        await neutralinoWindow.setAlwaysOnTop(false);
      }
      return true;
    } catch (error) {
      console.error('Error setting overlay mode:', error);
      return false;
    }
  },

  // Get current window state
  async getWindowState() {
    try {
      // This would return window dimensions, position, etc.
      // For now, return mock data
      return {
        width: 1200,
        height: 800,
        x: 100,
        y: 100,
        alwaysOnTop: false,
        visible: true
      };
    } catch (error) {
      console.error('Error getting window state:', error);
      return null;
    }
  }
};

export default WindowUtils;
