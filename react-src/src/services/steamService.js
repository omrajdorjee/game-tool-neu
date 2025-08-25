import { filesystem, os } from "@neutralinojs/lib";

class SteamService {
  constructor() {
    this.steamPaths = [
      'C:\\Program Files (x86)\\Steam',
      'C:\\Program Files\\Steam',
      'D:\\Steam',
      'E:\\Steam',
      'F:\\Steam',
      'G:\\Steam'
    ];
    this.games = [];
    this.steamPath = null;
  }

  async findSteamInstallation() {
    console.log('🔍 Searching for Steam installation...');
    
    for (const path of this.steamPaths) {
      try {
        console.log(`Checking: ${path}`);
        await filesystem.readDirectory(path);
        
        // Verify it's actually Steam by checking for steam.exe
        try {
          const steamFiles = await filesystem.readDirectory(path);
          const hasSteamExe = steamFiles.some(file => 
            file.entry.toLowerCase() === 'steam.exe'
          );
          
          if (hasSteamExe) {
            console.log(`✅ Found Steam installation at: ${path}`);
            this.steamPath = path;
            return path;
          }
        } catch (steamCheckError) {
          console.log(`❌ No steam.exe found in ${path}`);
        }
      } catch (error) {
        console.log(`❌ Path not accessible: ${path}`);
        continue;
      }
    }
    
    console.log('❌ Steam installation not found in any common locations');
    return null;
  }

  // Parse Steam's appmanifest files for better game detection
  async parseAppManifest(manifestPath) {
    try {
      const manifestContent = await filesystem.readFile(manifestPath);
      const lines = manifestContent.split('\n');
      const appData = {};
      
      for (const line of lines) {
        const trimmedLine = line.trim();
        if (trimmedLine.includes('"appid"')) {
          const match = trimmedLine.match(/"appid"\s+"(\d+)"/);
          if (match) appData.appid = match[1];
        }
        if (trimmedLine.includes('"name"')) {
          const match = trimmedLine.match(/"name"\s+"([^"]+)"/);
          if (match) appData.name = match[1];
        }
        if (trimmedLine.includes('"installdir"')) {
          const match = trimmedLine.match(/"installdir"\s+"([^"]+)"/);
          if (match) appData.installdir = match[1];
        }
        if (trimmedLine.includes('"StateFlags"')) {
          const match = trimmedLine.match(/"StateFlags"\s+"(\d+)"/);
          if (match) appData.installed = match[1] === '4'; // 4 means fully installed
        }
      }
      
      return appData;
    } catch (error) {
      console.error('Error parsing manifest:', error);
      return null;
    }
  }

  async getInstalledGames() {
    try {
      console.log('🎮 Scanning for installed Steam games...');
      
      const steamPath = await this.findSteamInstallation();
      if (!steamPath) {
        console.log('❌ Steam installation not found, using mock data');
        return this.getMockGames();
      }

      const steamAppsPath = `${steamPath}\\steamapps`;
      const commonPath = `${steamPath}\\steamapps\\common`;
      
      console.log(`📁 Scanning Steam apps directory: ${steamAppsPath}`);
      
      const detectedGames = [];
      
      try {
        // Method 1: Scan appmanifest files for accurate game info
        const steamAppsFiles = await filesystem.readDirectory(steamAppsPath);
        const manifestFiles = steamAppsFiles.filter(file => 
          file.entry.startsWith('appmanifest_') && file.entry.endsWith('.acf')
        );
        
        console.log(`📋 Found ${manifestFiles.length} app manifest files`);
        
        for (const manifestFile of manifestFiles.slice(0, 20)) { // Limit to first 20 for performance
          try {
            const manifestPath = `${steamAppsPath}\\${manifestFile.entry}`;
            const appData = await this.parseAppManifest(manifestPath);
            
            if (appData && appData.name && appData.installdir) {
              const gamePath = `${commonPath}\\${appData.installdir}`;
              
              // Verify the game directory actually exists
              try {
                await filesystem.readDirectory(gamePath);
                
                detectedGames.push({
                  name: appData.name,
                  path: gamePath,
                  type: 'steam',
                  installed: appData.installed || true,
                  appid: appData.appid,
                  icon: null
                });
                
                console.log(`✅ Found game: ${appData.name}`);
              } catch (dirError) {
                console.log(`⚠️ Game directory not found for: ${appData.name}`);
              }
            }
          } catch (manifestError) {
            console.error('Error processing manifest:', manifestError);
          }
        }
      } catch (manifestScanError) {
        console.log('⚠️ Could not read app manifests, trying directory scan...');
      }
      
      // Method 2: Fallback to directory scanning if manifest parsing fails
      if (detectedGames.length === 0) {
        try {
          console.log('📂 Scanning common directory for game folders...');
          const commonGames = await filesystem.readDirectory(commonPath);
          const gameDirectories = commonGames.filter(item => item.type === 'directory');
          
          console.log(`📁 Found ${gameDirectories.length} game directories`);
          
          for (const gameDir of gameDirectories) {
            const gamePath = `${commonPath}\\${gameDir.entry}`;
            
            // Try to find executable files to confirm it's a game
            try {
              const gameFiles = await filesystem.readDirectory(gamePath);
              const hasExecutable = gameFiles.some(file => 
                file.entry.toLowerCase().endsWith('.exe') && 
                !file.entry.toLowerCase().includes('unins') &&
                !file.entry.toLowerCase().includes('setup') &&
                !file.entry.toLowerCase().includes('crash')
              );
              
              if (hasExecutable) {
                detectedGames.push({
                  name: gameDir.entry.replace(/([A-Z])/g, ' $1').trim(), // Add spaces before capitals
                  path: gamePath,
                  type: 'steam',
                  installed: true,
                  icon: null
                });
                
                console.log(`✅ Found game directory: ${gameDir.entry}`);
              }
            } catch (fileError) {
              console.log(`⚠️ Could not scan files in: ${gameDir.entry}`);
            }
          }
        } catch (dirScanError) {
          console.error('Error scanning common directory:', dirScanError);
        }
      }
      
      if (detectedGames.length > 0) {
        console.log(`🎮 Successfully detected ${detectedGames.length} Steam games!`);
        this.games = detectedGames;
        return detectedGames;
      } else {
        console.log('⚠️ No games detected, using mock data');
        return this.getMockGames();
      }
      
    } catch (error) {
      console.error('❌ Error in getInstalledGames:', error);
      return this.getMockGames();
    }
  }

  async launchGame(game) {
    try {
      console.log(`🚀 Attempting to launch: ${game.name}`);
      
      // Method 1: Try launching through Steam if we have an appid
      if (game.appid && this.steamPath) {
        try {
          const steamExePath = `${this.steamPath}\\steam.exe`;
          const steamCommand = `"${steamExePath}" -applaunch ${game.appid}`;
          console.log(`🎮 Launching via Steam: ${steamCommand}`);
          
          await os.execCommand(steamCommand);
          console.log(`✅ Successfully launched ${game.name} via Steam`);
          return true;
        } catch (steamLaunchError) {
          console.log('⚠️ Steam launch failed, trying direct executable...');
        }
      }
      
      // Method 2: Find and launch the main executable directly
      const gameFiles = await filesystem.readDirectory(game.path);
      
      // Look for common executable patterns
      const executablePatterns = [
        // Common game executable names
        game.name.toLowerCase().replace(/\s+/g, ''),
        game.name.toLowerCase().replace(/\s+/g, '_'),
        game.name.toLowerCase().replace(/\s+/g, '-'),
        'game',
        'main',
        'launcher'
      ];
      
      let mainExe = null;
      
      // First, try to find executables matching the game name
      for (const pattern of executablePatterns) {
        const matchingExe = gameFiles.find(file => 
          file.entry.toLowerCase().startsWith(pattern) && 
          file.entry.toLowerCase().endsWith('.exe')
        );
        if (matchingExe) {
          mainExe = matchingExe.entry;
          break;
        }
      }
      
      // If no named executable found, find any valid game executable
      if (!mainExe) {
        const exeFiles = gameFiles.filter(file => 
          file.entry.toLowerCase().endsWith('.exe') && 
          !file.entry.toLowerCase().includes('unins') &&
          !file.entry.toLowerCase().includes('setup') &&
          !file.entry.toLowerCase().includes('crash') &&
          !file.entry.toLowerCase().includes('report') &&
          !file.entry.toLowerCase().includes('config') &&
          !file.entry.toLowerCase().includes('update')
        );

        if (exeFiles.length > 0) {
          // Prefer larger executable files (likely the main game)
          const exeFilesWithSize = [];
          for (const exeFile of exeFiles) {
            try {
              const stats = await filesystem.getStats(`${game.path}\\${exeFile.entry}`);
              exeFilesWithSize.push({ 
                name: exeFile.entry, 
                size: stats.size || 0 
              });
            } catch (error) {
              exeFilesWithSize.push({ 
                name: exeFile.entry, 
                size: 0 
              });
            }
          }
          
          // Sort by size (largest first) and pick the largest
          exeFilesWithSize.sort((a, b) => b.size - a.size);
          mainExe = exeFilesWithSize[0].name;
        }
      }

      if (mainExe) {
        const fullPath = `${game.path}\\${mainExe}`;
        console.log(`🎯 Launching executable: ${fullPath}`);
        
        // Try different launch methods
        try {
          await os.execCommand(`"${fullPath}"`);
          console.log(`✅ Successfully launched ${game.name}`);
          return true;
        } catch (directLaunchError) {
          console.log('⚠️ Direct launch failed, trying with start command...');
          try {
            await os.execCommand(`start "" "${fullPath}"`);
            console.log(`✅ Successfully launched ${game.name} with start command`);
            return true;
          } catch (startCommandError) {
            console.error('❌ All launch methods failed:', startCommandError);
            return false;
          }
        }
      } else {
        console.error('❌ No executable found in game directory');
        return false;
      }
    } catch (error) {
      console.error('❌ Error launching game:', error);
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
