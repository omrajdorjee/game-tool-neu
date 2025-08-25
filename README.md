# Game Tool UI - NeutralinoJS + React

A comprehensive game tool built with NeutralinoJS and React that provides game launching capabilities, overlay HUD functionality, and always-on-top features for enhanced gaming experience.

## 🚀 Features

### 1. Game Launcher
- **Steam Integration**: Automatically detects Steam games installed on your system
- **Game Library**: Displays all installed games with icons and status
- **Quick Launch**: Launch games directly from the tool
- **Multi-Platform Support**: Works on Windows, Mac, and Linux

### 2. Overlay HUD System
- **Real-time Health Monitoring**: Displays health bars with visual indicators
- **Ammo Counter**: Shows current ammunition status
- **Weapon Management**: Display equipped weapons and tools
- **Skills Interface**: Show active skills and abilities
- **Always-on-Top**: Overlay stays visible over games

### 3. Floating Control Button
- **Draggable Interface**: Move the control button anywhere on screen
- **Quick Toggle**: Instantly show/hide overlay
- **Always-on-Top Control**: Toggle window priority
- **Expandable Menu**: Hover to reveal additional options

## 🛠️ Technology Stack

- **Frontend**: React 18 with modern hooks
- **Desktop Framework**: NeutralinoJS 6.2.0
- **Styling**: Modern CSS with gradients and animations
- **Platform Integration**: Native OS API access

## 🎮 Usage Guide

### Game Launcher
1. Launch the application
2. Click on "Game Launcher" tab
3. The tool will automatically scan for Steam games
4. Click "Launch" on any game to start it
5. Use "Refresh" to rescan for newly installed games

### Overlay HUD
1. Click on "Overlay Demo" tab to see HUD preview
2. Use the floating button (🎮) to toggle overlay
3. Drag the floating button to reposition it
4. The overlay shows:
   - Health percentage with visual bar
   - Ammo count with controls
   - Weapon slots
   - Skill configurations

### Floating Button Controls
- **Hover**: Expands to show menu options
- **Show/Hide HUD**: Toggle overlay visibility
- **Always On Top**: Keep window above other applications
- **Settings**: Access configuration options
- **Drag**: Click and drag to move the button

## 🚀 Installation & Setup

### Prerequisites
- Node.js 16+ installed
- NeutralinoJS CLI installed globally

### Development Setup
```bash
# Install NeutralinoJS CLI (if not already installed)
npm install -g @neutralinojs/neu

# Navigate to project directory
cd game-tool-ui

# Install React dependencies
cd react-src
npm install

# Build React app
npm run build

# Return to root and run the application
cd ..
neu run
```

## How to bundle the app

Trigger a new React build and create the application bundle with the following command:
```bash
neu build
```

## License

[MIT](LICENSE)
