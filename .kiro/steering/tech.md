# Technology Stack

## Language & Platform
- **Language**: C++
- **Platform**: Windows (uses Windows-specific APIs)
- **Compiler**: Compatible with standard C++ compilers (g++, MSVC)

## Dependencies
- **Standard Libraries**: iostream, conio.h, windows.h, ctime, cstdlib
- **Windows APIs**: Console manipulation functions (SetConsoleCursorPosition, GetStdHandle, etc.)

## Build System
No formal build system is configured. The project uses direct compilation.

### Common Commands

#### Compilation
```bash
# Using g++ (MinGW on Windows)
g++ -o CarRacing.exe CarRacing.cpp

# Using MSVC
cl CarRacing.cpp /Fe:CarRacing.exe
```

#### Running
```bash
# Execute the compiled binary
CarRacing.exe
```

## Code Style Conventions
- **Naming**: camelCase for variables and functions, UPPER_CASE for constants
- **Indentation**: 4 spaces
- **Braces**: Opening brace on same line for functions, new line for control structures
- **Comments**: Function declarations documented, inline comments for complex logic
- **Global Variables**: Used for game state (acceptable for simple game projects)

## Architecture Patterns
- **Procedural Programming**: Function-based approach with clear separation of concerns
- **Game Loop Pattern**: Main game loop with input handling, update, and render phases
- **State Management**: Global variables for game state (simple but effective for this scope)