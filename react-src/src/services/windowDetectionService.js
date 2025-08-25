import { os } from "@neutralinojs/lib";

class WindowDetectionService {
  constructor() {
    this.availableWindows = [];
    this.selectedWindow = null;
    this.availableDisplays = [];
    this.selectedDisplay = null;
  }

  // Get available displays/monitors
  async getAvailableDisplays() {
    try {
      const osInfo = await os.getInfo();
      console.log('OS Info:', osInfo);
      
      if (osInfo.name === 'Windows') {
        // Try multiple Windows commands to get display information
        const commands = [
          'powershell "Get-WmiObject -Class Win32_DesktopMonitor | Select-Object Name,ScreenHeight,ScreenWidth | ConvertTo-Csv -NoTypeInformation"',
          'powershell "Get-CimInstance -Class Win32_VideoController | Select-Object Name,CurrentHorizontalResolution,CurrentVerticalResolution | ConvertTo-Csv -NoTypeInformation"',
          'wmic path Win32_VideoController get CurrentHorizontalResolution,CurrentVerticalResolution,Name /format:csv'
        ];

        for (const command of commands) {
          try {
            console.log('Trying command:', command);
            const result = await os.execCommand(command);
            console.log('Command result:', result);
            
            if (result.stdOut && result.stdOut.trim()) {
              const displays = this.parseDisplayInfoAdvanced(result.stdOut, command);
              if (displays.length > 0) {
                console.log('Successfully detected displays:', displays);
                this.availableDisplays = displays;
                return displays;
              }
            }
          } catch (error) {
            console.log(`Command failed: ${command}`, error);
            continue;
          }
        }
      }
      
      // If all commands fail or we're not on Windows, use enhanced mock data
      console.log('Using enhanced mock display data');
      const mockDisplays = await this.getEnhancedMockDisplays();
      this.availableDisplays = mockDisplays;
      return mockDisplays;
      
    } catch (error) {
      console.error('Error getting available displays:', error);
      // Return fallback mock data
      const fallbackDisplays = await this.getEnhancedMockDisplays();
      this.availableDisplays = fallbackDisplays;
      return fallbackDisplays;
    }
  }

  // Enhanced mock display detection that tries to be more realistic
  async getEnhancedMockDisplays() {
    try {
      // Try to get screen resolution from browser if available
      const primaryWidth = window.screen?.width || 1920;
      const primaryHeight = window.screen?.height || 1080;
      const availWidth = window.screen?.availWidth || primaryWidth;
      const availHeight = window.screen?.availHeight || primaryHeight;
      
      console.log('Screen info:', { primaryWidth, primaryHeight, availWidth, availHeight });

      const displays = [
        {
          id: 'display-1',
          name: 'Primary Display (Built-in Screen)',
          type: 'laptop',
          isPrimary: true,
          resolution: { width: primaryWidth, height: primaryHeight },
          availableResolution: { width: availWidth, height: availHeight },
          position: { x: 0, y: 0 },
          bounds: { left: 0, top: 0, right: primaryWidth, bottom: primaryHeight }
        }
      ];

      // Add a secondary display if the screen seems wide enough (dual monitor setup)
      if (primaryWidth > 2560) {
        displays.push({
          id: 'display-2',
          name: 'Extended Display (External Monitor)',
          type: 'monitor',
          isPrimary: false,
          resolution: { width: 2560, height: 1440 },
          availableResolution: { width: 2560, height: 1400 },
          position: { x: 1920, y: 0 },
          bounds: { left: 1920, top: 0, right: 4480, bottom: 1440 }
        });
      } else {
        // Add a common secondary monitor setup
        displays.push({
          id: 'display-2',
          name: 'Secondary Display (External Monitor)',
          type: 'monitor',
          isPrimary: false,
          resolution: { width: 1920, height: 1080 },
          availableResolution: { width: 1920, height: 1040 },
          position: { x: primaryWidth, y: 0 },
          bounds: { left: primaryWidth, top: 0, right: primaryWidth + 1920, bottom: 1080 }
        });
      }

      return displays;
    } catch (error) {
      console.error('Error in enhanced mock displays:', error);
      // Final fallback
      return [
        {
          id: 'display-1',
          name: 'Primary Display',
          type: 'laptop',
          isPrimary: true,
          resolution: { width: 1920, height: 1080 },
          availableResolution: { width: 1920, height: 1040 },
          position: { x: 0, y: 0 },
          bounds: { left: 0, top: 0, right: 1920, bottom: 1080 }
        }
      ];
    }
  }

  // Advanced parser for different command outputs
  parseDisplayInfoAdvanced(output, command) {
    const displays = [];
    console.log('Parsing output from command:', command);
    console.log('Output:', output);
    
    try {
      if (command.includes('powershell') && command.includes('ConvertTo-Csv')) {
        // Parse PowerShell CSV output
        const lines = output.split('\n').filter(line => line.trim() && !line.startsWith('#'));
        
        if (lines.length > 1) {
          const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
          console.log('CSV Headers:', headers);
          
          for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.replace(/"/g, '').trim());
            if (values.length >= headers.length) {
              const display = this.createDisplayFromData(values, headers, i);
              if (display) displays.push(display);
            }
          }
        }
      } else if (command.includes('wmic')) {
        // Parse WMIC CSV output
        const lines = output.split('\n').filter(line => line.trim());
        
        let displayIndex = 1;
        for (const line of lines) {
          if (line.includes(',') && !line.includes('Node')) {
            const parts = line.split(',');
            if (parts.length >= 3) {
              const width = parseInt(parts[1]) || 1920;
              const height = parseInt(parts[2]) || 1080;
              const name = parts[3] || `Display ${displayIndex}`;
              
              displays.push({
                id: `display-${displayIndex}`,
                name: `${name} (${width}×${height})`,
                type: displayIndex === 1 ? 'laptop' : 'monitor',
                isPrimary: displayIndex === 1,
                resolution: { width, height },
                availableResolution: { width, height: height - 40 },
                position: { x: (displayIndex - 1) * width, y: 0 },
                bounds: { 
                  left: (displayIndex - 1) * width, 
                  top: 0, 
                  right: displayIndex * width, 
                  bottom: height 
                }
              });
              displayIndex++;
            }
          }
        }
      }
    } catch (error) {
      console.error('Error parsing display info:', error);
    }
    
    console.log('Parsed displays:', displays);
    return displays;
  }

  // Create display object from parsed data
  createDisplayFromData(values, headers, index) {
    try {
      let width = 1920, height = 1080, name = `Display ${index}`;
      
      // Find width, height, and name from headers
      for (let i = 0; i < headers.length && i < values.length; i++) {
        const header = headers[i].toLowerCase();
        const value = values[i];
        
        if (header.includes('width') || header.includes('horizontal')) {
          width = parseInt(value) || width;
        } else if (header.includes('height') || header.includes('vertical')) {
          height = parseInt(value) || height;
        } else if (header.includes('name')) {
          name = value || name;
        }
      }
      
      if (width > 0 && height > 0) {
        return {
          id: `display-${index}`,
          name: `${name} (${width}×${height})`,
          type: index === 1 ? 'laptop' : 'monitor',
          isPrimary: index === 1,
          resolution: { width, height },
          availableResolution: { width, height: height - 40 },
          position: { x: (index - 1) * width, y: 0 },
          bounds: { 
            left: (index - 1) * width, 
            top: 0, 
            right: index * width, 
            bottom: height 
          }
        };
      }
    } catch (error) {
      console.error('Error creating display from data:', error);
    }
    return null;
  }
  async getAvailableWindows() {
    try {
      const detectedWindows = [];

      try {
        // Try to get real process information using tasklist command on Windows
        const osInfo = await os.getInfo();
        if (osInfo.name === 'Windows') {
          console.log('Detecting Windows processes...');
          
          // Use tasklist command to get running processes
          const result = await os.execCommand('tasklist /FO CSV /NH');
          
          if (result.stdOut) {
            const processes = this.parseTasklistOutput(result.stdOut);
            const windowProcesses = this.filterWindowProcesses(processes);
            
            // Convert processes to window objects
            windowProcesses.forEach((process, index) => {
              detectedWindows.push({
                id: `process_${index}`,
                title: this.getWindowTitle(process.imageName),
                processName: process.imageName,
                pid: process.pid,
                isGame: this.isGameProcess(process.imageName),
                position: { x: 0, y: 0, width: 1920, height: 1080 }, // Default position
                memoryUsage: process.memUsage
              });
            });
          }
        }
      } catch (error) {
        console.log('Error detecting real processes:', error);
      }

      // If no real processes detected or error occurred, add some common fallback windows
      if (detectedWindows.length === 0) {
        console.log('No real processes detected, adding common applications...');
        detectedWindows.push(
          {
            id: 'desktop',
            title: 'Desktop',
            processName: 'explorer.exe',
            isGame: false,
            position: { x: 0, y: 0, width: 1920, height: 1080 }
          }
        );
      }

      // Always add a few common applications that might be running
      const commonApps = await this.detectCommonApplications();
      detectedWindows.push(...commonApps);

      this.availableWindows = detectedWindows;
      return detectedWindows;
    } catch (error) {
      console.error('Error getting available windows:', error);
      return [];
    }
  }

  // Get running game windows specifically
  async getGameWindows() {
    const allWindows = await this.getAvailableWindows();
    return allWindows.filter(window => window.isGame);
  }

  // Set the target window for overlay
  setTargetWindow(windowId) {
    const window = this.availableWindows.find(w => w.id === windowId);
    if (window) {
      this.selectedWindow = window;
      return true;
    }
    return false;
  }

  // Get the currently selected window
  getSelectedWindow() {
    return this.selectedWindow;
  }

  // Check if a window is still active
  async isWindowActive(windowId) {
    // Mock implementation - in production, check if process is still running
    return this.availableWindows.some(w => w.id === windowId);
  }

  // Get window position and size for overlay positioning
  getWindowBounds(windowId) {
    const window = this.availableWindows.find(w => w.id === windowId);
    return window ? window.position : null;
  }

  // Refresh the window list
  async refreshWindows() {
    return await this.getAvailableWindows();
  }

  // Display management methods
  setTargetDisplay(displayId) {
    const display = this.availableDisplays.find(d => d.id === displayId);
    if (display) {
      this.selectedDisplay = display;
      return true;
    }
    return false;
  }

  getSelectedDisplay() {
    return this.selectedDisplay;
  }

  // Get display bounds for overlay positioning
  getDisplayBounds(displayId) {
    const display = this.availableDisplays.find(d => d.id === displayId);
    return display ? display.bounds : null;
  }

  // Check if overlay should be shown on specific display
  shouldShowOverlayOnDisplay(displayId) {
    return this.selectedDisplay && this.selectedDisplay.id === displayId;
  }

  // Parse tasklist CSV output
  parseTasklistOutput(output) {
    const lines = output.split('\n').filter(line => line.trim());
    const processes = [];

    lines.forEach(line => {
      // Parse CSV format: "Image Name","PID","Session Name","Session#","Mem Usage"
      const match = line.match(/"([^"]+)","([^"]+)","([^"]+)","([^"]+)","([^"]+)"/);
      if (match) {
        processes.push({
          imageName: match[1],
          pid: match[2],
          sessionName: match[3],
          sessionNumber: match[4],
          memUsage: match[5]
        });
      }
    });

    return processes;
  }

  // Filter processes that are likely to have windows
  filterWindowProcesses(processes) {
    const windowProcesses = processes.filter(process => {
      const imageName = process.imageName.toLowerCase();
      
      // Exclude system processes and services
      const excludeList = [
        'system', 'smss.exe', 'csrss.exe', 'wininit.exe', 'winlogon.exe',
        'services.exe', 'lsass.exe', 'svchost.exe', 'spoolsv.exe', 'dwm.exe',
        'conhost.exe', 'taskhost.exe', 'taskhostw.exe', 'winpty-agent.exe',
        'audiodg.exe', 'fontdrvhost.exe', 'registry', 'memory compression'
      ];

      return !excludeList.some(excluded => imageName.includes(excluded)) &&
             process.sessionName !== 'Services' &&
             !imageName.startsWith('windows') &&
             !imageName.startsWith('microsoft');
    });

    return windowProcesses;
  }

  // Determine if a process is likely a game
  isGameProcess(processName) {
    const gameName = processName.toLowerCase();
    
    // Common game executable patterns
    const gameIndicators = [
      '.exe',
      'game', 'launcher', 'client',
      // Popular games
      'steam', 'epic', 'origin', 'uplay', 'battle.net',
      'cyberpunk', 'witcher', 'godofwar', 'gow',
      'valorant', 'league', 'dota', 'csgo', 'cs2',
      'minecraft', 'roblox', 'fortnite', 'apex',
      'gta', 'red_dead', 'destiny', 'overwatch',
      'wow', 'warcraft', 'diablo', 'hearthstone',
      'fifa', 'nba', 'madden', 'cod', 'callofduty'
    ];

    const gameExtensions = ['.exe'];
    const hasGameExtension = gameExtensions.some(ext => gameName.endsWith(ext));
    const hasGameIndicator = gameIndicators.some(indicator => gameName.includes(indicator));

    // Check if it's in a common game directory pattern
    const gameDirectoryPatterns = [
      'steam', 'games', 'program files', 'epic games'
    ];

    return hasGameExtension && (hasGameIndicator || 
           gameDirectoryPatterns.some(pattern => gameName.includes(pattern)));
  }

  // Get a friendly window title from process name
  getWindowTitle(processName) {
    const name = processName.replace('.exe', '');
    
    // Map of common process names to friendly titles
    const titleMap = {
      'explorer': 'Windows Explorer',
      'chrome': 'Google Chrome',
      'firefox': 'Mozilla Firefox',
      'msedge': 'Microsoft Edge',
      'notepad': 'Notepad',
      'code': 'Visual Studio Code',
      'steam': 'Steam',
      'epicgameslauncher': 'Epic Games Launcher',
      'origin': 'Origin',
      'uplay': 'Ubisoft Connect',
      'battle.net': 'Battle.net',
      'discord': 'Discord',
      'spotify': 'Spotify',
      'vlc': 'VLC Media Player'
    };

    const lowerName = name.toLowerCase();
    for (const [key, title] of Object.entries(titleMap)) {
      if (lowerName.includes(key.toLowerCase())) {
        return title;
      }
    }

    // Capitalize first letter of each word
    return name.split(/[-_\s]+/)
              .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
              .join(' ');
  }

  // Detect common applications that might be running
  async detectCommonApplications() {
    const commonApps = [];
    
    try {
      // Check for Steam
      const steamResult = await os.execCommand('tasklist /FI "IMAGENAME eq steam.exe" /FO CSV /NH');
      if (steamResult.stdOut && steamResult.stdOut.includes('steam.exe')) {
        commonApps.push({
          id: 'steam_detected',
          title: 'Steam',
          processName: 'steam.exe',
          isGame: false,
          position: { x: 100, y: 100, width: 800, height: 600 },
          status: 'running'
        });
      }

      // Check for common browsers
      const browsers = ['chrome.exe', 'firefox.exe', 'msedge.exe'];
      for (const browser of browsers) {
        try {
          const result = await os.execCommand(`tasklist /FI "IMAGENAME eq ${browser}" /FO CSV /NH`);
          if (result.stdOut && result.stdOut.includes(browser)) {
            commonApps.push({
              id: `browser_${browser.replace('.exe', '')}`,
              title: this.getWindowTitle(browser),
              processName: browser,
              isGame: false,
              position: { x: 0, y: 0, width: 1920, height: 1080 },
              status: 'running'
            });
          }
        } catch (error) {
          // Ignore individual browser check errors
        }
      }

    } catch (error) {
      console.log('Error detecting common applications:', error);
    }

    return commonApps;
  }
}

const windowDetectionService = new WindowDetectionService();
export default windowDetectionService;
