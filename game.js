// Car Racing Game - Clean Version
const CANVAS_WIDTH = 560;
const CANVAS_HEIGHT = 400;
const WIN_WIDTH = 480;
const CAR_WIDTH = 32;
const CAR_HEIGHT = 32;
const ENEMY_COUNT = 3;
const HORIZON_Y = 0;

// Game object to hold all state
const game = {
    canvas: null,
    ctx: null,
    running: false,
    animationId: null,
    
    // Game state
    enemyY: [],
    enemyX: [],
    enemyActive: [],
    carPos: WIN_WIDTH / 2,
    score: 0,
    gameSpeed: 1,
    
    // Input
    keys: {},
    
    // Abilities
    abilities: {
        shield: { active: false, duration: 0, count: 0 },
        boost: { active: false, duration: 0, count: 0 },
        slowMo: { active: false, duration: 0, count: 0 }
    },
    
    // Ability queue for stacking
    abilityQueue: [],
    
    // Visual effects
    orbs: [],
    particles: [],
    roadOffset: 0,
    
    // Audio
    audioContext: null,
    sounds: {}
};

// Initialize game
function init() {
    game.canvas = document.getElementById('gameCanvas');
    game.ctx = game.canvas.getContext('2d');
    
    // Initialize arrays
    game.enemyY = new Array(ENEMY_COUNT).fill(-30);
    game.enemyX = new Array(ENEMY_COUNT).fill(0);
    game.enemyActive = new Array(ENEMY_COUNT).fill(false);
    game.orbs = [];
    game.particles = [];
    
    // Initialize audio
    initAudio();
    
    // Set up keyboard event listeners
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    showMenu();
}

// Audio functions
function initAudio() {
    try {
        game.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        createSounds();
    } catch (e) {
        console.log('Audio not supported');
        game.audioContext = null;
    }
}

function createSounds() {
    game.sounds.collect = () => playTone(800, 0.1, 0.1);
    game.sounds.crash = () => playTone(150, 0.3, 0.2);
    game.sounds.shield = () => playTone(400, 0.2, 0.3);
    game.sounds.boost = () => playTone(600, 0.15, 0.2);
    game.sounds.slowMo = () => playTone(200, 0.1, 0.4);
    game.sounds.score = () => playTone(1000, 0.1, 0.1);
}

function playTone(frequency, volume, duration) {
    if (!game.audioContext) return;
    
    const oscillator = game.audioContext.createOscillator();
    const gainNode = game.audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(game.audioContext.destination);
    
    oscillator.frequency.setValueAtTime(frequency, game.audioContext.currentTime);
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0, game.audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(volume, game.audioContext.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.001, game.audioContext.currentTime + duration);
    
    oscillator.start(game.audioContext.currentTime);
    oscillator.stop(game.audioContext.currentTime + duration);
}

// Input handling
function handleKeyDown(e) {
    game.keys[e.key.toLowerCase()] = true;
    game.keys[e.code.toLowerCase()] = true;
    
    if (e.key === 'Escape' && game.running) {
        endGame();
    }
    
    // Ability activation with stacking system
    if (game.running) {
        if (e.key === ' ') {
            activateNextAbility();
            e.preventDefault();
        }
    }
}

function handleKeyUp(e) {
    game.keys[e.key.toLowerCase()] = false;
    game.keys[e.code.toLowerCase()] = false;
}

// Drawing functions
function clearCanvas() {
    // Background gradient
    const gradient = game.ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    gradient.addColorStop(0, '#001122');
    gradient.addColorStop(0.5, '#003366');
    gradient.addColorStop(1, '#001122');
    
    game.ctx.fillStyle = gradient;
    game.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    drawRoad3D();
}

function drawRoad3D() {
    const roadLeft = 40;
    const roadRight = roadLeft + WIN_WIDTH;
    const centerX = CANVAS_WIDTH / 2;
    
    // Road surface with perspective - extends to top
    game.ctx.fillStyle = '#333333';
    game.ctx.beginPath();
    game.ctx.moveTo(centerX - 5, HORIZON_Y);  // Narrow at top
    game.ctx.lineTo(roadLeft, CANVAS_HEIGHT);
    game.ctx.lineTo(roadRight, CANVAS_HEIGHT);
    game.ctx.lineTo(centerX + 5, HORIZON_Y);  // Narrow at top
    game.ctx.closePath();
    game.ctx.fill();
    
    // Road borders
    game.ctx.strokeStyle = '#00ffff';
    game.ctx.lineWidth = 2;
    game.ctx.beginPath();
    game.ctx.moveTo(centerX - 5, HORIZON_Y);
    game.ctx.lineTo(roadLeft, CANVAS_HEIGHT);
    game.ctx.moveTo(centerX + 5, HORIZON_Y);
    game.ctx.lineTo(roadRight, CANVAS_HEIGHT);
    game.ctx.stroke();
    
    // Moving road stripes
    game.roadOffset += game.gameSpeed * 5;
    if (game.roadOffset > 40) game.roadOffset = 0;
    
    game.ctx.fillStyle = '#ffffff';
    
    for (let i = 0; i < 15; i++) {
        const y = HORIZON_Y + (i * 30) + game.roadOffset;
        if (y > CANVAS_HEIGHT) continue;
        
        const perspective = (y - HORIZON_Y) / (CANVAS_HEIGHT - HORIZON_Y);
        const stripeWidth = 2 + perspective * 6;
        const stripeX = centerX - stripeWidth / 2;
        
        game.ctx.fillRect(stripeX, y, stripeWidth, 8 + perspective * 12);
    }
}

function drawBorder() {
    game.ctx.strokeStyle = '#00ffff';
    game.ctx.lineWidth = 3;
    game.ctx.shadowColor = '#00ffff';
    game.ctx.shadowBlur = 10;
    game.ctx.strokeRect(40, 0, WIN_WIDTH, CANVAS_HEIGHT);
    game.ctx.shadowBlur = 0;
}

// 3D Car drawing
function draw3DCar(x, y, perspective, color, isPlayer = false) {
    const carWidth = 16 + perspective * 16;
    const carHeight = 20 + perspective * 10;
    const carX = x - carWidth / 2;
    const carY = y - carHeight;
    
    // Shield effect
    if (isPlayer && game.abilities.shield.active) {
        game.ctx.strokeStyle = '#00ffff';
        game.ctx.lineWidth = 3;
        game.ctx.shadowColor = '#00ffff';
        game.ctx.shadowBlur = 15;
        game.ctx.beginPath();
        game.ctx.arc(x, y - carHeight/2, carWidth/2 + 8, 0, Math.PI * 2);
        game.ctx.stroke();
        game.ctx.shadowBlur = 0;
    }
    
    // Boost flames
    if (isPlayer && game.abilities.boost.active) {
        for (let i = 0; i < 5; i++) {
            const flameWidth = carWidth * 0.8 - i * 2;
            const flameHeight = 4 + perspective * 4;
            game.ctx.fillStyle = `rgba(255, ${100 + i * 30}, 0, ${0.8 - i * 0.15})`;
            game.ctx.fillRect(carX + (carWidth - flameWidth)/2, carY + carHeight + i * 2, flameWidth, flameHeight);
        }
    }
    
    // Car body
    game.ctx.fillStyle = color;
    game.ctx.beginPath();
    game.ctx.moveTo(carX + carWidth * 0.2, carY);
    game.ctx.lineTo(carX + carWidth * 0.8, carY);
    game.ctx.lineTo(carX + carWidth, carY + carHeight);
    game.ctx.lineTo(carX, carY + carHeight);
    game.ctx.closePath();
    game.ctx.fill();
    
    // Car highlights
    game.ctx.fillStyle = isPlayer ? '#44ff44' : '#ff4444';
    game.ctx.fillRect(carX + carWidth * 0.2, carY, carWidth * 0.6, carHeight * 0.3);
    
    // Wheels
    const wheelSize = 3 + perspective * 3;
    game.ctx.fillStyle = '#222';
    game.ctx.fillRect(carX + carWidth * 0.15, carY + carHeight - wheelSize, wheelSize, wheelSize);
    game.ctx.fillRect(carX + carWidth * 0.85, carY + carHeight - wheelSize, wheelSize, wheelSize);
    
    // Windows
    game.ctx.fillStyle = isPlayer ? '#87ceeb' : '#ffaa00';
    game.ctx.fillRect(carX + carWidth * 0.3, carY + carHeight * 0.1, carWidth * 0.4, carHeight * 0.3);
}

function drawCar() {
    // Calculate position on the 3D road
    const roadLeft = 40;
    const roadWidth = WIN_WIDTH;
    const carRelativePos = game.carPos / WIN_WIDTH; // 0 to 1
    
    // At the bottom of the screen, use full road width
    const carScreenX = roadLeft + (carRelativePos * roadWidth);
    const carY = CANVAS_HEIGHT - 30;
    
    draw3DCar(carScreenX, carY, 1.0, '#00ff00', true);
}

function drawEnemy(index) {
    if (game.enemyActive[index]) {
        const enemyY = game.enemyY[index];
        const perspective = Math.max(0.1, (enemyY - HORIZON_Y) / (CANVAS_HEIGHT - HORIZON_Y));
        
        // Calculate road width at this Y position using perspective
        const roadLeft = 40;
        const roadRight = roadLeft + WIN_WIDTH;
        const centerX = CANVAS_WIDTH / 2;
        
        // Road width at this Y position
        const roadWidthAtY = 40 + perspective * (WIN_WIDTH - 40);
        const roadLeftAtY = centerX - roadWidthAtY / 2;
        
        // Convert enemy X position to screen coordinates
        const enemyRelativePos = game.enemyX[index] / WIN_WIDTH;
        const enemyScreenX = roadLeftAtY + (enemyRelativePos * roadWidthAtY);
        
        draw3DCar(enemyScreenX, enemyY + 20, perspective, '#ff0000', false);
    }
}

// Orb system
function spawnOrb() {
    if (Math.random() < 0.005) {
        const orbType = ['shield', 'boost', 'slowMo'][Math.floor(Math.random() * 3)];
        const orbColors = { shield: '#00ffff', boost: '#ff8800', slowMo: '#8800ff' };
        
        game.orbs.push({
            x: 20 + Math.random() * (WIN_WIDTH - 60),
            y: -20,
            type: orbType,
            color: orbColors[orbType],
            pulse: 0
        });
    }
}

function updateOrbs() {
    for (let i = game.orbs.length - 1; i >= 0; i--) {
        const orb = game.orbs[i];
        orb.y += 2 * game.gameSpeed;
        orb.pulse += 0.2;
        
        if (orb.y > CANVAS_HEIGHT) {
            game.orbs.splice(i, 1);
            continue;
        }
        
        // Check collision with player - use logical positions, not screen positions
        if (orb.y + 10 >= CANVAS_HEIGHT - 50 && orb.y <= CANVAS_HEIGHT - 20) {
            // Both orb.x and game.carPos are in logical road coordinates (0 to WIN_WIDTH)
            if (orb.x + 10 > game.carPos && orb.x < game.carPos + CAR_WIDTH) {
                game.abilities[orb.type].count++;
                if (game.sounds.collect) game.sounds.collect();
                
                // Calculate screen position for particles
                const roadLeft = 40;
                const carRelativePos = game.carPos / WIN_WIDTH;
                const carScreenX = roadLeft + (carRelativePos * WIN_WIDTH);
                
                // Add particles
                for (let j = 0; j < 10; j++) {
                    game.particles.push({
                        x: carScreenX + 5,
                        y: orb.y + 5,
                        vx: (Math.random() - 0.5) * 4,
                        vy: (Math.random() - 0.5) * 4,
                        life: 20,
                        color: orb.color
                    });
                }
                
                game.orbs.splice(i, 1);
                updateAbilityUI();
            }
        }
    }
}

function drawOrbs() {
    game.orbs.forEach(orb => {
        const orbY = orb.y;
        const perspective = Math.max(0.1, (orbY - HORIZON_Y) / (CANVAS_HEIGHT - HORIZON_Y));
        
        // Calculate road width at this Y position
        const centerX = CANVAS_WIDTH / 2;
        const roadWidthAtY = 40 + perspective * (WIN_WIDTH - 40);
        const roadLeftAtY = centerX - roadWidthAtY / 2;
        
        // Convert orb logical position to screen coordinates
        const orbRelativePos = orb.x / WIN_WIDTH;
        const orbScreenX = roadLeftAtY + (orbRelativePos * roadWidthAtY);
        
        const glowSize = 8 + Math.sin(orb.pulse) * 3;
        const orbSize = 3 + perspective * 4; // Scale orb with perspective
        
        game.ctx.shadowColor = orb.color;
        game.ctx.shadowBlur = glowSize;
        game.ctx.fillStyle = orb.color;
        game.ctx.beginPath();
        game.ctx.arc(orbScreenX, orbY, orbSize, 0, Math.PI * 2);
        game.ctx.fill();
        game.ctx.shadowBlur = 0;
        
        game.ctx.fillStyle = '#ffffff';
        game.ctx.beginPath();
        game.ctx.arc(orbScreenX, orbY, orbSize * 0.4, 0, Math.PI * 2);
        game.ctx.fill();
    });
}

// Ability queue management
function updateAbilityQueue() {
    // Build queue from available abilities
    game.abilityQueue = [];
    
    // Add abilities to queue based on count
    for (let i = 0; i < game.abilities.shield.count; i++) {
        game.abilityQueue.push('shield');
    }
    for (let i = 0; i < game.abilities.boost.count; i++) {
        game.abilityQueue.push('boost');
    }
    for (let i = 0; i < game.abilities.slowMo.count; i++) {
        game.abilityQueue.push('slowMo');
    }
}

function activateNextAbility() {
    updateAbilityQueue();
    
    if (game.abilityQueue.length === 0) return;
    
    // Get the first ability from queue
    const abilityType = game.abilityQueue[0];
    
    // Activate the ability
    switch (abilityType) {
        case 'shield':
            activateShield();
            break;
        case 'boost':
            activateBoost();
            break;
        case 'slowMo':
            activateSlowMo();
            break;
    }
}

// Individual ability activation functions
function activateShield() {
    if (game.abilities.shield.count <= 0) return;
    
    game.abilities.shield.active = true;
    game.abilities.shield.duration = 300; // 5 seconds at 60fps
    game.abilities.shield.count--;
    if (game.sounds.shield) game.sounds.shield();
}

function activateBoost() {
    if (game.abilities.boost.count <= 0) return;
    
    game.abilities.boost.active = true;
    game.abilities.boost.duration = 300; // 5 seconds at 60fps
    game.abilities.boost.count--;
    if (game.sounds.boost) game.sounds.boost();
}

function activateSlowMo() {
    if (game.abilities.slowMo.count <= 0) return;
    
    game.abilities.slowMo.active = true;
    game.abilities.slowMo.duration = 300; // 5 seconds at 60fps
    game.abilities.slowMo.count--;
    if (game.sounds.slowMo) game.sounds.slowMo();
}

function updateAbilities() {
    // Update each ability independently - multiple can be active
    Object.keys(game.abilities).forEach(key => {
        const ability = game.abilities[key];
        if (ability.active && ability.duration > 0) {
            ability.duration--;
            if (ability.duration <= 0) {
                ability.active = false;
            }
        }
    });
    updateAbilityUI();
}

function updateAbilityUI() {
    const elements = {
        shield: document.getElementById('shield'),
        boost: document.getElementById('boost'),
        slow: document.getElementById('slow')
    };
    
    const counters = {
        shield: document.getElementById('shieldCooldown'),
        boost: document.getElementById('boostCooldown'),
        slow: document.getElementById('slowCooldown')
    };
    
    Object.keys(game.abilities).forEach(key => {
        const ability = game.abilities[key];
        const element = elements[key === 'slowMo' ? 'slow' : key];
        const counter = counters[key === 'slowMo' ? 'slow' : key];
        
        if (ability.active) {
            const timeLeft = Math.ceil(ability.duration / 60);
            counter.textContent = `ACTIVE (${timeLeft}s)`;
            element.style.background = 'rgba(255,255,0,0.5)';
            element.classList.add('ready');
        } else {
            counter.textContent = ability.count;
            if (ability.count > 0) {
                element.classList.add('ready');
                element.style.background = 'rgba(0,255,0,0.3)';
            } else {
                element.classList.remove('ready');
                element.style.background = 'rgba(100,100,100,0.1)';
            }
        }
    });
    
    // Update ability queue display
    updateAbilityQueue();
    const queueText = game.abilityQueue.length > 0 ? 
        `Next: ${game.abilityQueue[0]} (${game.abilityQueue.length} total)` : 
        'No abilities queued';
    
    // You can add this to the UI if you want to show the queue
    // For now, it's just calculated for the activation system
}

// Particles
function updateParticles() {
    for (let i = game.particles.length - 1; i >= 0; i--) {
        const p = game.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        
        if (p.life <= 0) {
            game.particles.splice(i, 1);
        }
    }
}

function drawParticles() {
    game.particles.forEach(p => {
        const alpha = p.life / 20;
        game.ctx.fillStyle = p.color + Math.floor(alpha * 255).toString(16).padStart(2, '0');
        game.ctx.fillRect(p.x, p.y, 2, 2);
    });
}

// Game logic
function generateEnemy(index) {
    game.enemyX[index] = 20 + Math.random() * (WIN_WIDTH - 60);
}

function resetEnemy(index) {
    game.enemyY[index] = -30;
    game.enemyActive[index] = true;
    generateEnemy(index);
}

function checkCollision() {
    if (game.carPos <= 0 || game.carPos >= WIN_WIDTH - CAR_WIDTH) {
        return !game.abilities.shield.active;
    }
    
    if (game.abilities.shield.active) return false;
    
    for (let i = 0; i < ENEMY_COUNT; i++) {
        if (game.enemyActive[i] && game.enemyY[i] + CAR_HEIGHT >= CANVAS_HEIGHT - 50) {
            if (game.enemyX[i] + CAR_WIDTH > game.carPos && game.enemyX[i] < game.carPos + CAR_WIDTH) {
                return true;
            }
        }
    }
    return false;
}

function updateScore() {
    document.getElementById('score').textContent = game.score;
}

// Main game loop
function gameLoop() {
    if (!game.running) return;
    
    // Calculate game speed - abilities can stack
    game.gameSpeed = 1;
    if (game.abilities.slowMo.active) game.gameSpeed *= 0.3;
    if (game.abilities.boost.active) game.gameSpeed *= 2;
    
    // Handle input - boost affects movement speed
    let moveSpeed = 4;
    if (game.abilities.boost.active) moveSpeed *= 1.5;
    
    if (game.keys['a'] || game.keys['arrowleft'] || game.keys['keya']) {
        if (game.carPos > 10) game.carPos -= moveSpeed;
    }
    if (game.keys['d'] || game.keys['arrowright'] || game.keys['keyd']) {
        if (game.carPos < WIN_WIDTH - CAR_WIDTH - 10) game.carPos += moveSpeed;
    }
    
    // Update systems
    updateAbilities();
    updateParticles();
    spawnOrb();
    updateOrbs();
    
    // Draw everything
    clearCanvas();
    drawBorder();
    drawParticles();
    drawOrbs();
    drawCar();
    
    for (let i = 0; i < ENEMY_COUNT; i++) {
        drawEnemy(i);
    }
    
    // Check collision
    if (checkCollision()) {
        if (game.sounds.crash) game.sounds.crash();
        
        // Explosion particles
        for (let i = 0; i < 20; i++) {
            game.particles.push({
                x: game.carPos + 40 + CAR_WIDTH/2,
                y: CANVAS_HEIGHT - 30,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                life: 30,
                color: '#ff0000'
            });
        }
        
        setTimeout(() => gameOver(), 500);
        return;
    }
    
    // Move enemies
    const enemySpeed = 3 * game.gameSpeed;
    for (let i = 0; i < ENEMY_COUNT; i++) {
        if (game.enemyActive[i]) {
            game.enemyY[i] += enemySpeed;
            if (game.enemyY[i] > CANVAS_HEIGHT) {
                game.score++;
                if (game.sounds.score) game.sounds.score();
                resetEnemy(i);
                updateScore();
            }
        }
    }
    
    // Progressive enemy activation
    if (game.enemyY[0] > 100 && !game.enemyActive[1]) {
        game.enemyActive[1] = true;
    }
    if (game.score > 10 && game.enemyY[1] > 150 && !game.enemyActive[2]) {
        game.enemyActive[2] = true;
    }
    
    game.animationId = requestAnimationFrame(gameLoop);
}

// UI functions
function showMenu() {
    game.running = false;
    if (game.animationId) {
        cancelAnimationFrame(game.animationId);
    }
    
    document.getElementById('menu').classList.remove('hidden');
    document.getElementById('instructions').classList.add('hidden');
    document.getElementById('gameOver').classList.add('hidden');
    
    clearCanvas();
}

function showInstructions() {
    document.getElementById('menu').classList.add('hidden');
    document.getElementById('instructions').classList.remove('hidden');
}

function startGame() {
    // Initialize game state
    game.carPos = WIN_WIDTH / 2;
    game.score = 0;
    game.gameSpeed = 1;
    updateScore();
    
    // Reset abilities
    Object.keys(game.abilities).forEach(key => {
        game.abilities[key].active = false;
        game.abilities[key].duration = 0;
        game.abilities[key].count = 0;
    });
    
    // Clear arrays
    game.particles = [];
    game.orbs = [];
    game.abilityQueue = [];
    
    // Initialize enemies
    game.enemyY = new Array(ENEMY_COUNT).fill(-30);
    game.enemyX = new Array(ENEMY_COUNT).fill(0);
    game.enemyActive = new Array(ENEMY_COUNT).fill(false);
    
    for (let i = 0; i < ENEMY_COUNT; i++) {
        game.enemyY[i] = -30;
        game.enemyActive[i] = (i === 0);
        generateEnemy(i);
    }
    
    // Hide menus
    document.getElementById('menu').classList.add('hidden');
    document.getElementById('instructions').classList.add('hidden');
    document.getElementById('gameOver').classList.add('hidden');
    
    // Initialize audio
    if (game.audioContext && game.audioContext.state === 'suspended') {
        game.audioContext.resume();
    }
    
    game.running = true;
    updateAbilityUI();
    gameLoop();
}

function gameOver() {
    game.running = false;
    if (game.animationId) {
        cancelAnimationFrame(game.animationId);
    }
    
    document.getElementById('finalScore').textContent = game.score;
    document.getElementById('gameOver').classList.remove('hidden');
}

function endGame() {
    game.running = false;
    if (game.animationId) {
        cancelAnimationFrame(game.animationId);
    }
    showMenu();
}

// Initialize when page loads
window.addEventListener('load', init);