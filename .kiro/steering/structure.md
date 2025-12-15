# Project Structure

## File Organization

```
/
├── .kiro/                  # Kiro AI assistant configuration
│   └── steering/           # AI guidance documents
├── .vscode/                # VS Code workspace settings
│   └── settings.json       # Editor configuration
├── CarRacing.cpp           # Main source file (single-file project)
└── CarRacing.exe           # Compiled executable
```

## Code Organization

The project follows a single-file architecture with clear functional separation:

### Function Categories

1. **Utility Functions** (top of file)
   - `gotoxy()` - Console cursor positioning
   - `setCursor()` - Cursor visibility control

2. **Drawing Functions**
   - `drawBorder()` - Game area boundaries
   - `drawCar()` / `eraseCar()` - Player car rendering
   - `drawEnemy()` / `eraseEnemy()` - Enemy car rendering
   - `updateScore()` - Score display

3. **Game Logic Functions**
   - `generateEnemy()` - Enemy spawn logic
   - `resetEnemy()` - Enemy reset after passing
   - `checkCollision()` - Collision detection
   - `gameLoop()` - Main game execution

4. **UI Functions**
   - `showMenu()` - Main menu display
   - `showInstructions()` - Help screen

### Global State
- Game constants defined at top (SCREEN_WIDTH, CAR_WIDTH, etc.)
- Game state variables (carPos, score, enemy arrays)
- Console handle and cursor position

## Development Guidelines

- **Single File Approach**: Keep all code in CarRacing.cpp for simplicity
- **Function Ordering**: Declarations first, then implementations grouped by category
- **Constants**: Define all magic numbers as named constants at file top
- **Windows Dependencies**: All Windows-specific code isolated to utility functions