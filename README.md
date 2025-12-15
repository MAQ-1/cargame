# Car Racing Game - Web Version

A web-based version of the classic console Car Racing game, now playable in your browser!

## 🎮 How to Play

### Quick Start
1. **Windows Users**: Double-click `start_game.bat`
2. **All Users**: Run `python server.py` in terminal
3. Open your browser to `http://localhost:8000`
4. Click "Start Game" and enjoy!

### Controls
- **A** or **←** (Left Arrow): Move car left
- **D** or **→** (Right Arrow): Move car right
- **SPACE**: Activate Shield (blocks damage for 3 seconds)
- **SHIFT**: Activate Boost (double speed for 2 seconds)  
- **CTRL**: Activate Slow-Mo (slows enemies for 3 seconds)
- **ESC**: Return to menu

### Objective
- Avoid the red enemy cars using movement and abilities
- Use special abilities strategically to survive longer
- Score points by surviving and letting enemies pass
- Master the timing of your abilities for maximum survival!

## 🚀 Running the Game

### Method 1: Batch File (Windows)
```bash
start_game.bat
```

### Method 2: Python Server
```bash
python server.py
```

### Method 3: Manual Server
```bash
# Using Python 3
python -m http.server 8000

# Then open http://localhost:8000 in your browser
```

## 🛠️ Technical Details

- **Frontend**: HTML5 Canvas + JavaScript
- **Backend**: Python HTTP server
- **Port**: 8000 (configurable in server.py)
- **Browser**: Any modern web browser

## 📁 Files

- `index.html` - Game interface and styling
- `game.js` - Game logic and rendering
- `server.py` - Local web server
- `start_game.bat` - Windows launcher
- `CarRacing.cpp` - Original C++ version

## 🎯 Game Features

### Core Gameplay
- Real-time collision detection with retro 3D visual effects
- Progressive difficulty (up to 3 simultaneous enemies)
- Score tracking with visual feedback
- Smooth 60fps gameplay with particle effects

### Special Abilities System
- **Shield** - Temporary invincibility with cyan energy barrier
- **Boost** - Double movement speed with flame trail effects
- **Slow-Mo** - Slows down all enemies for strategic positioning
- Cooldown system prevents ability spam

### Audio & Visual Effects
- Procedural sound effects (engine, collision, abilities, scoring)
- Retro 3D road with moving perspective lines
- Particle system for explosions, shields, and score effects
- Neon-style UI with glowing borders and gradients
- Dynamic lighting and shadow effects

### Enhanced Graphics
- 3D-style car models with highlights and reflections
- Animated road surface with depth perception
- Gradient backgrounds simulating horizon
- Ability-specific visual effects (shield aura, boost flames)

Enjoy the game! 🏁