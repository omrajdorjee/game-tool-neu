import { filesystem, os } from "@neutralinojs/lib";

class SteamService {
  constructor() {
    this.steamPaths = [
      'C:\\Program Files (x86)\\Steam',
      'C:\\Program Files\\Steam',
      'D:\\Steam',
      'E:\\Steam'
    ];
    this.games = [];
  }

  async findSteamInstallation() {
    for (const path of this.steamPaths) {
      try {
        await filesystem.readDirectory(path);
        return path;
      } catch (error) {
        continue;
      }
    }
    
    // Try registry approach (Windows)
    try {
      const osInfo = await os.getInfo();
      if (osInfo.name === 'Windows') {
        // For now, we'll use the default paths
        return 'C:\\Program Files (x86)\\Steam';
      }
    } catch (error) {
      console.error('Error checking OS:', error);
    }
    
    return null;
  }

  async getInstalledGames() {
    try {
      const steamPath = await this.findSteamInstallation();
      if (!steamPath) {
        console.log('Steam installation not found');
        return [];
      }

      const commonPath = `${steamPath}\\steamapps\\common`;
      
      try {
        const commonGames = await filesystem.readDirectory(commonPath);
        const games = commonGames.filter(item => item.type === 'directory').map(game => ({
          name: game.entry,
          path: `${commonPath}\\${game.entry}`,
          type: 'steam',
          installed: true
        }));
        
        this.games = games;
        return games;
      } catch (error) {
        console.error('Error reading Steam games:', error);
        return [];
      }
    } catch (error) {
      console.error('Error in getInstalledGames:', error);
      return [];
    }
  }

  async launchGame(gamePath) {
    try {
      // Find the main executable in the game directory
      const gameFiles = await filesystem.readDirectory(gamePath);
      const exeFiles = gameFiles.filter(file => 
        file.entry.toLowerCase().endsWith('.exe') && 
        !file.entry.toLowerCase().includes('unins') &&
        !file.entry.toLowerCase().includes('setup')
      );

      if (exeFiles.length > 0) {
        const mainExe = exeFiles[0].entry;
        const fullPath = `${gamePath}\\${mainExe}`;
        
        await os.execCommand(`"${fullPath}"`);
        return true;
      } else {
        console.error('No executable found in game directory');
        return false;
      }
    } catch (error) {
      console.error('Error launching game:', error);
      return false;
    }
  }

  // Mock data for demonstration
  getMockGames() {
    return [
      {
        name: "God of War",
        path: "C:\\Program Files (x86)\\Steam\\steamapps\\common\\GodOfWar",
        type: "steam",
        installed: true,
        icon: null
      },
      {
        name: "Cyberpunk 2077",
        path: "C:\\Program Files (x86)\\Steam\\steamapps\\common\\Cyberpunk2077",
        type: "steam",
        installed: true,
        icon: null
      },
      {
        name: "The Witcher 3",
        path: "C:\\Program Files (x86)\\Steam\\steamapps\\common\\Witcher3",
        type: "steam",
        installed: true,
        icon: null
      }
    ];
  }
}

const steamService = new SteamService();
export default steamService;
