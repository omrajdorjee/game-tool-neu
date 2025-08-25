import { window as neutralinoWindow } from "@neutralinojs/lib";

class OverlayService {
  constructor() {
    this.isOverlayVisible = false;
    this.overlayData = {
      health: 76,
      maxHealth: 100,
      ammo: 5,
      maxAmmo: 30,
      weapons: [],
      skills: []
    };
  }

  async createOverlayWindow() {
    try {
      // For this implementation, we'll use the same window but change its properties
      await neutralinoWindow.setAlwaysOnTop(true);
      await neutralinoWindow.setSize({ width: 400, height: 300 });
      await neutralinoWindow.move(50, 50);
      this.isOverlayVisible = true;
      return true;
    } catch (error) {
      console.error('Error creating overlay window:', error);
      return false;
    }
  }

  async hideOverlay() {
    try {
      await neutralinoWindow.setAlwaysOnTop(false);
      await neutralinoWindow.setSize({ width: 1200, height: 800 });
      await neutralinoWindow.center();
      this.isOverlayVisible = false;
      return true;
    } catch (error) {
      console.error('Error hiding overlay:', error);
      return false;
    }
  }

  async toggleOverlay() {
    if (this.isOverlayVisible) {
      return await this.hideOverlay();
    } else {
      return await this.createOverlayWindow();
    }
  }

  updateOverlayData(data) {
    this.overlayData = { ...this.overlayData, ...data };
  }

  getOverlayData() {
    return this.overlayData;
  }

  // Mock data detection - in real scenario this would hook into game memory
  async detectHealthData() {
    // Simulate health detection
    const mockHealth = Math.max(0, this.overlayData.health - Math.random() * 5);
    this.updateOverlayData({ health: Math.round(mockHealth) });
    return this.overlayData.health;
  }

  // Simulate ammo data detection
  async detectAmmoData() {
    const currentAmmo = this.overlayData.ammo;
    if (currentAmmo > 0 && Math.random() < 0.1) {
      this.updateOverlayData({ ammo: currentAmmo - 1 });
    }
    return this.overlayData.ammo;
  }
}

const overlayService = new OverlayService();
export default overlayService;
