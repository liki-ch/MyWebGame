// Game State Management
let gameState = 'menu'; // 'menu', 'playing', 'paused', 'gameOver'
let lives = 3;
let highScore = parseInt(localStorage.getItem('dogRunnerHighScore')) || 0;
let currentPowerUp = null;
let powerUpDuration = 0;
let invincible = false;
let speedBoost = false;

// Initialize game
window.addEventListener('load', () => {
    document.getElementById('highScore').innerHTML = highScore;
    createParticles();
    showStartScreen();
});

function showStartScreen() {
    gameState = 'menu';
    document.getElementById('startScreen').classList.remove('hidden');
    document.getElementById('b').classList.add('hidden');
    document.getElementById('end').style.visibility = 'hidden';
    document.getElementById('pauseScreen').style.display = 'none';
}

function startGame() {
    gameState = 'playing';
    document.getElementById('startScreen').classList.add('hidden');
    document.getElementById('b').classList.remove('hidden');
    resetGame();
}

function resetGame() {
    // Reset variables
    lives = 3;
    score = 0;
    runImage = 1;
    jumpImage = 1;
    b = 355;
    boxMarginLeft = 300;
    x = 0;
    deadImage = 1;
    invincible = false;
    speedBoost = false;
    currentPowerUp = null;
    powerUpDuration = 0;
    
    // Clear all intervals
    clearAllIntervals();
    
    // Reset UI
    document.getElementById('score1').innerHTML = score;
    updateLivesDisplay();
    document.getElementById('dog').style.marginTop = "355px";
    document.getElementById('dog').src = "Run (1).png";
    document.getElementById('dog').classList.remove('invincible');
    
    // Clear existing boxes and power-ups
    const boxes = document.querySelectorAll('.box');
    boxes.forEach(box => box.remove());
    
    const powerUps = document.querySelectorAll('.power-up');
    powerUps.forEach(powerUp => powerUp.remove());
    
    boxId = 0;
}

function backToMenu() {
    clearAllIntervals();
    showStartScreen();
}

function resumeGame() {
    if (gameState === 'paused') {
        gameState = 'playing';
        document.getElementById('pauseScreen').style.display = 'none';
        // Resume intervals based on current state
        if (runWorker === 0 && jumpWorker === 0) {
            runWorker = setInterval(run, 100);
            runSound.play();
        }
        if (backgroundWorker === 0) {
            backgroundWorker = setInterval(background, 100);
        }
        if (scoreWorker === 0) {
            scoreWorker = setInterval(updateScore, 100);
        }
        if (boxWorker === 0) {
            boxWorker = setInterval(move, 100);
        }
    }
}

function pauseGame() {
    if (gameState === 'playing') {
        gameState = 'paused';
        document.getElementById('pauseScreen').style.display = 'flex';
        clearAllIntervals();
        runSound.pause();
        jumpSound.pause();
    }
}

function clearAllIntervals() {
    clearInterval(runWorker);
    clearInterval(jumpWorker);
    clearInterval(backgroundWorker);
    clearInterval(scoreWorker);
    clearInterval(boxWorker);
    clearInterval(deadWorker);
    clearInterval(powerUpWorker);
    
    runWorker = 0;
    jumpWorker = 0;
    backgroundWorker = 0;
    scoreWorker = 0;
    boxWorker = 0;
    deadWorker = 0;
    powerUpWorker = 0;
}

function updateLivesDisplay() {
    const hearts = document.querySelectorAll('.heart');
    hearts.forEach((heart, index) => {
        if (index >= lives) {
            heart.classList.add('lost');
        } else {
            heart.classList.remove('lost');
        }
    });
}

// Enhanced keyboard handling
function keyDown(event) {
    if (gameState !== 'playing') return;
    
    var key = event.which;
    if (key == 27) { // Escape key
        pauseGame();
    }
}

function k(event) {
    var key = event.which;

    if (gameState === 'menu' && (key == 13 || key == 32)) {
        startGame();
        return;
    }
    
    if (gameState === 'paused' && key == 27) {
        resumeGame();
        return;
    }
    
    if (gameState !== 'playing') return;

    if (key == 13) {
        // Start running
        if (runWorker == 0) {
            boxId = boxes();
            runWorker = setInterval(run, speedBoost ? 80 : 100);
            runSound.play();
            backgroundWorker = setInterval(background, speedBoost ? 80 : 100);
            scoreWorker = setInterval(updateScore, 100);
            boxWorker = setInterval(move, speedBoost ? 80 : 100);
            
            // Start power-up system
            if (powerUpWorker === 0) {
                powerUpWorker = setInterval(createPowerUp, 8000);
            }
        }
    }

    if (key == 32) {
        // Jump
        if (jumpWorker == 0) {
            clearInterval(runWorker);
            runSound.pause();
            runWorker = -1;
            jumpWorker = setInterval(jump, speedBoost ? 80 : 100);
            jumpSound.play();
        }
    }
    
    if (key == 27) { // Escape key
        pauseGame();
    }
}

// Enhanced running animation
var runImage = 1;
var runWorker = 0;
var runSound = new Audio("run.mp3");
runSound.loop = true;

function run() {
    runImage = runImage + 1;
    if (runImage == 9) {
        runImage = 1;
    }
    document.getElementById("dog").src = "Run (" + runImage + ").png";
}

// Enhanced background movement
var backgroundWorker = 0;
var x = 0;

function background() {
    x = x - (speedBoost ? 30 : 20);
    document.getElementById("b").style.backgroundPositionX = x + "px";
}

// Enhanced jumping
var jumpImage = 1;
var jumpWorker = 0;
var b = 355;
var jumpSound = new Audio("jump.mp3");

function jump() {
    if (jumpImage <= 4) {
        b = b - 40;
        document.getElementById("dog").style.marginTop = b + "px";
    }
    if (jumpImage >= 5) {
        b = b + 40;
        document.getElementById("dog").style.marginTop = b + "px";
    }

    jumpImage = jumpImage + 1;

    if (jumpImage == 9) {
        jumpImage = 1;
        clearInterval(jumpWorker);
        jumpWorker = 0;

        if (boxId == 0) {
            boxId = boxes();
        }

        runWorker = setInterval(run, speedBoost ? 80 : 100);
        runSound.play();

        if (backgroundWorker == 0) {
            backgroundWorker = setInterval(background, speedBoost ? 80 : 100);
        }
        if (scoreWorker == 0) {
            scoreWorker = setInterval(updateScore, 100);
        }
        if (boxWorker == 0) {
            boxWorker = setInterval(move, speedBoost ? 80 : 100);
        }
    }

    document.getElementById("dog").src = "Jump (" + jumpImage + ").png";
}

// Enhanced scoring
var scoreWorker = 0;
var score = 0;

function updateScore() {
    score = score + (speedBoost ? 10 : 5);
    document.getElementById("score1").innerHTML = score;
    
    // Update power-up duration
    if (powerUpDuration > 0) {
        powerUpDuration -= 100;
        if (powerUpDuration <= 0) {
            deactivatePowerUp();
        }
    }
}

// Enhanced obstacle system
var boxId = 0;
var boxMarginLeft = 300;

function boxes() {
    for (var a = 0; a < 10; a++) {
        var box = document.createElement("div");
        box.className = "box";
        box.id = "d" + a;

        if (a <= 5) {
            boxMarginLeft = boxMarginLeft + 800;
        }
        if (a >= 6) {
            boxMarginLeft = boxMarginLeft + 500;
        }

        box.style.marginLeft = boxMarginLeft + "px";
        document.getElementById("b").appendChild(box);
    }
}

var boxWorker = 0;

function move() {
    for (var a = 0; a < 10; a++) {
        var element = document.getElementById("d" + a);
        if (!element) continue;
        
        var x = getComputedStyle(element);
        var p = parseInt(x.marginLeft);
        p = p - (speedBoost ? 30 : 20);

        element.style.marginLeft = p + "px";

        // Collision detection (only if not invincible)
        if (p >= 44 && p <= 138) {
            if (b > 320 && !invincible) {
                handleCollision();
                return;
            }
        }
    }
    
    // Move power-ups
    const powerUpElements = document.querySelectorAll('.power-up');
    powerUpElements.forEach((powerUp, index) => {
        const currentLeft = parseInt(powerUp.style.marginLeft || '0');
        const newLeft = currentLeft - (speedBoost ? 30 : 20);
        powerUp.style.marginLeft = newLeft + "px";
        
        // Check power-up collection
        if (newLeft >= 44 && newLeft <= 138 && b > 300) {
            collectPowerUp(powerUp.dataset.type);
            powerUp.remove();
        }
        
        // Remove off-screen power-ups
        if (newLeft < -100) {
            powerUp.remove();
        }
    });
}

function handleCollision() {
    lives--;
    updateLivesDisplay();
    
    if (lives > 0) {
        // Temporary invincibility
        invincible = true;
        document.getElementById('dog').classList.add('invincible');
        setTimeout(() => {
            invincible = false;
            document.getElementById('dog').classList.remove('invincible');
        }, 2000);
    } else {
        // Game over
        clearAllIntervals();
        runSound.pause();
        jumpSound.pause();
        deadWorker = setInterval(dead, 100);
        deadSound.play();
    }
}

// Power-up system
var powerUpWorker = 0;
const powerUpTypes = ['speed', 'invincibility', 'extra-life'];

function createPowerUp() {
    const powerUpContainer = document.getElementById('powerUps');
    const powerUp = document.createElement('div');
    const type = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
    
    powerUp.className = `power-up ${type}`;
    powerUp.dataset.type = type;
    powerUp.style.marginLeft = '1000px';
    
    // Add visual indicator
    switch(type) {
        case 'speed':
            powerUp.innerHTML = '⚡';
            break;
        case 'invincibility':
            powerUp.innerHTML = '🛡️';
            break;
        case 'extra-life':
            powerUp.innerHTML = '❤️';
            break;
    }
    
    powerUp.style.fontSize = '2rem';
    powerUp.style.display = 'flex';
    powerUp.style.alignItems = 'center';
    powerUp.style.justifyContent = 'center';
    
    powerUpContainer.appendChild(powerUp);
}

function collectPowerUp(type) {
    createFloatingText(`+${type.toUpperCase()}!`, 'var(--accent-color)');
    
    switch(type) {
        case 'speed':
            activateSpeedBoost();
            break;
        case 'invincibility':
            activateInvincibility();
            break;
        case 'extra-life':
            if (lives < 3) {
                lives++;
                updateLivesDisplay();
            }
            break;
    }
}

function activateSpeedBoost() {
    speedBoost = true;
    powerUpDuration = 5000; // 5 seconds
    currentPowerUp = 'speed';
}

function activateInvincibility() {
    invincible = true;
    document.getElementById('dog').classList.add('invincible');
    powerUpDuration = 3000; // 3 seconds
    currentPowerUp = 'invincibility';
}

function deactivatePowerUp() {
    if (currentPowerUp === 'speed') {
        speedBoost = false;
    } else if (currentPowerUp === 'invincibility') {
        invincible = false;
        document.getElementById('dog').classList.remove('invincible');
    }
    currentPowerUp = null;
    powerUpDuration = 0;
}

// Enhanced death animation
var deadSound = new Audio("dead.wav");
var deadImage = 1;
var deadWorker = 0;

function dead() {
    deadImage = deadImage + 1;

    if (deadImage == 11) {
        deadImage = 10;
        document.getElementById("dog").style.marginTop = "370px";
        
        // Check for high score
        let isNewRecord = false;
        if (score > highScore) {
            highScore = score;
            localStorage.setItem('dogRunnerHighScore', highScore);
            document.getElementById('highScore').innerHTML = highScore;
            document.getElementById('newRecordDiv').style.display = 'block';
            isNewRecord = true;
        }
        
        document.getElementById("end").style.visibility = "visible";
        document.getElementById("endscore").innerHTML = score;
        gameState = 'gameOver';
        
        if (isNewRecord) {
            createCelebrationParticles();
        }
    }

    document.getElementById("dog").src = "Dead (" + deadImage + ").png";
}

function r() {
    location.reload();
}

// Particle system
function createParticles() {
    const particlesContainer = document.getElementById('particles');
    
    setInterval(() => {
        if (gameState === 'playing') {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * window.innerWidth + 'px';
            particle.style.animationDelay = Math.random() * 2 + 's';
            particlesContainer.appendChild(particle);
            
            setTimeout(() => {
                particle.remove();
            }, 3000);
        }
    }, 500);
}

function createCelebrationParticles() {
    const colors = ['#ff6b6b', '#4ecdc4', '#ffd93d', '#2ecc71', '#e74c3c'];
    
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const particle = document.createElement('div');
            particle.style.position = 'fixed';
            particle.style.left = '50%';
            particle.style.top = '50%';
            particle.style.width = '10px';
            particle.style.height = '10px';
            particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            particle.style.borderRadius = '50%';
            particle.style.zIndex = '9999';
            particle.style.pointerEvents = 'none';
            
            const angle = Math.random() * Math.PI * 2;
            const velocity = Math.random() * 200 + 100;
            const vx = Math.cos(angle) * velocity;
            const vy = Math.sin(angle) * velocity;
            
            document.body.appendChild(particle);
            
            let x = 0, y = 0;
            const animate = () => {
                x += vx * 0.02;
                y += vy * 0.02;
                vy += 5; // gravity
                
                particle.style.transform = `translate(${x}px, ${y}px)`;
                
                if (y < window.innerHeight + 100) {
                    requestAnimationFrame(animate);
                } else {
                    particle.remove();
                }
            };
            animate();
        }, i * 20);
    }
}

function createFloatingText(text, color) {
    const floatingText = document.createElement('div');
    floatingText.textContent = text;
    floatingText.style.position = 'absolute';
    floatingText.style.left = '200px';
    floatingText.style.top = '300px';
    floatingText.style.color = color;
    floatingText.style.fontSize = '2rem';
    floatingText.style.fontWeight = 'bold';
    floatingText.style.zIndex = '200';
    floatingText.style.pointerEvents = 'none';
    floatingText.style.animation = 'floatUp 2s ease-out forwards';
    
    document.getElementById('b').appendChild(floatingText);
    
    setTimeout(() => {
        floatingText.remove();
    }, 2000);
}

// Add floating text animation to CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes floatUp {
        0% {
            opacity: 1;
            transform: translateY(0px);
        }
        100% {
            opacity: 0;
            transform: translateY(-100px);
        }
    }
`;
document.head.appendChild(style);