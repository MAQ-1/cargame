#include <iostream>
#include <conio.h>
#include <windows.h>
#include <ctime>
#include <cstdlib>

using namespace std;

// Constants
const int SCREEN_WIDTH = 80;
const int SCREEN_HEIGHT = 20;
const int WIN_WIDTH = 70;
const int CAR_WIDTH = 4;
const int CAR_HEIGHT = 4;
const int ENEMY_COUNT = 2;

// Global variables
HANDLE console = GetStdHandle(STD_OUTPUT_HANDLE);
COORD cursorPos;

int enemyY[ENEMY_COUNT];
int enemyX[ENEMY_COUNT];
bool enemyActive[ENEMY_COUNT];
int carPos = WIN_WIDTH / 2;
int score = 0;

char car[CAR_HEIGHT][CAR_WIDTH] = {
    {' ', '^', '^', ' '},
    {'O', '|', '|', 'O'},
    {' ', '|', '|', ' '},
    {'O', '-', '-', 'O'}
};

// Function declarations
void gotoxy(int x, int y);
void setCursor(bool visible);
void drawBorder();
void updateScore();
void drawCar();
void eraseCar();
void drawEnemy(int index);
void eraseEnemy(int index);
void generateEnemy(int index);
void resetEnemy(int index);
bool checkCollision();
void gameLoop();
void showInstructions();
void showMenu();

// Utility functions
void gotoxy(int x, int y) {
    cursorPos.X = x;
    cursorPos.Y = y;
    SetConsoleCursorPosition(console, cursorPos);
}

void setCursor(bool visible) {
    CONSOLE_CURSOR_INFO cursorInfo;
    cursorInfo.dwSize = 20;
    cursorInfo.bVisible = visible;
    SetConsoleCursorInfo(console, &cursorInfo);
}

// Drawing functions
void drawBorder() {
    for (int i = 0; i < SCREEN_HEIGHT; i++) {
        gotoxy(0, i);
        cout << "|";
        gotoxy(WIN_WIDTH, i);
        cout << "|";
    }
}

void updateScore() {
    gotoxy(WIN_WIDTH + 5, 5);
    cout << "Score: " << score;
}

void drawCar() {
    for (int i = 0; i < CAR_HEIGHT; i++) {
        for (int j = 0; j < CAR_WIDTH; j++) {
            gotoxy(carPos + j, SCREEN_HEIGHT - 6 + i);
            cout << car[i][j];
        }
    }
}

void eraseCar() {
    for (int i = 0; i < CAR_HEIGHT; i++) {
        for (int j = 0; j < CAR_WIDTH; j++) {
            gotoxy(carPos + j, SCREEN_HEIGHT - 6 + i);
            cout << " ";
        }
    }
}

void drawEnemy(int index) {
    if (enemyActive[index]) {
        gotoxy(enemyX[index], enemyY[index]);
        cout << "****";
        gotoxy(enemyX[index], enemyY[index] + 1);
        cout << " ** ";
        gotoxy(enemyX[index], enemyY[index] + 2);
        cout << "****";
        gotoxy(enemyX[index], enemyY[index] + 3);
        cout << " ** ";
    }
}

void eraseEnemy(int index) {
    if (enemyActive[index]) {
        for (int i = 0; i < 4; i++) {
            gotoxy(enemyX[index], enemyY[index] + i);
            cout << "    ";
        }
    }
}

// Game logic functions
void generateEnemy(int index) {
    enemyX[index] = 2 + (rand() % (WIN_WIDTH - 6));
}

void resetEnemy(int index) {
    enemyY[index] = 1;
    enemyActive[index] = true;
    generateEnemy(index);
}

bool checkCollision() {
    // Check border collision
    if (carPos <= 1 || carPos >= WIN_WIDTH - CAR_WIDTH) {
        return true;
    }
    
    // Check enemy collision
    for (int i = 0; i < ENEMY_COUNT; i++) {
        if (enemyActive[i] && enemyY[i] + 4 >= SCREEN_HEIGHT - 6) {
            if (enemyX[i] + 4 > carPos && enemyX[i] < carPos + CAR_WIDTH) {
                return true;
            }
        }
    }
    return false;
}

void gameLoop() {
    carPos = WIN_WIDTH / 2;
    score = 0;
    
    // Initialize enemies
    for (int i = 0; i < ENEMY_COUNT; i++) {
        enemyY[i] = 1;
        enemyActive[i] = (i == 0);
        generateEnemy(i);
    }

    system("cls");
    drawBorder();
    updateScore();

    gotoxy(WIN_WIDTH + 5, 2);
    cout << "Car Racing";
    gotoxy(WIN_WIDTH + 5, 8);
    cout << "Controls:";
    gotoxy(WIN_WIDTH + 5, 9);
    cout << "A - Left";
    gotoxy(WIN_WIDTH + 5, 10);
    cout << "D - Right";
    gotoxy(WIN_WIDTH + 5, 11);
    cout << "ESC - Quit";

    gotoxy(20, 8);
    cout << "Press any key to start";
    getch();
    gotoxy(20, 8);
    cout << "                     ";

    while (true) {
        if (kbhit()) {
            char key = getch();
            if (key == 'a' || key == 'A') {
                if (carPos > 4) carPos -= 3;
            }
            else if (key == 'd' || key == 'D') {
                if (carPos < WIN_WIDTH - CAR_WIDTH - 4) carPos += 3;
            }
            else if (key == 27) break; // ESC key
        }

        drawCar();
        for (int i = 0; i < ENEMY_COUNT; i++) {
            drawEnemy(i);
        }

        if (checkCollision()) {
            gotoxy(25, 10);
            cout << "GAME OVER!";
            gotoxy(20, 12);
            cout << "Press any key to continue";
            getch();
            return;
        }

        Sleep(100);
        eraseCar();
        for (int i = 0; i < ENEMY_COUNT; i++) {
            eraseEnemy(i);
        }

        // Move enemies
        for (int i = 0; i < ENEMY_COUNT; i++) {
            if (enemyActive[i]) {
                enemyY[i]++;
                if (enemyY[i] > SCREEN_HEIGHT) {
                    score++;
                    resetEnemy(i);
                    updateScore();
                }
            }
        }

        // Activate second enemy
        if (enemyY[0] > 8 && !enemyActive[1]) {
            enemyActive[1] = true;
        }
    }
}

void showInstructions() {
    system("cls");
    gotoxy(10, 5);
    cout << "=== INSTRUCTIONS ===";
    gotoxy(10, 7);
    cout << "1. Use A key to move left";
    gotoxy(10, 8);
    cout << "2. Use D key to move right";
    gotoxy(10, 9);
    cout << "3. Avoid enemy cars";
    gotoxy(10, 10);
    cout << "4. Score points by surviving";
    gotoxy(10, 11);
    cout << "5. Press ESC to quit game";
    gotoxy(10, 13);
    cout << "Press any key to return...";
    getch();
}

void showMenu() {
    gotoxy(15, 5);
    cout << "=== CAR RACING GAME ===";
    gotoxy(15, 7);
    cout << "1. Start Game";
    gotoxy(15, 8);
    cout << "2. Instructions";
    gotoxy(15, 9);
    cout << "3. Quit";
    gotoxy(15, 11);
    cout << "Select option: ";
}

int main() {
    setCursor(false);
    srand(time(NULL));

    while (true) {
        system("cls");
        showMenu();
        
        char choice = getch();
        
        switch (choice) {
            case '1':
                gameLoop();
                break;
            case '2':
                showInstructions();
                break;
            case '3':
                exit(0);
                break;
        }
    }

    return 0;
}