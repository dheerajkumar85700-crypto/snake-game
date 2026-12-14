
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const box = 20;

let snake;
let frog;
let direction;
let nextDirection;
let score = 0;
let highScore = Number(localStorage.getItem("snakeHighScore")) || 0;

let gameSpeed = 120;
let gameInterval = null;
let gameOver = true;

let audioContext;
let musicEnabled = true;
let musicTimer = null;
let musicNoteIndex = 0;

// Background
function drawBackground() {
    ctx.fillStyle = "#a5c878";
    ctx.fillRect(0, 0, 400, 400);

    // Grass texture
    for (let i = 0; i < 400; i += 20) {
        for (let j = 0; j < 400; j += 20) {
            if ((i + j) % 40 === 0) {
                ctx.fillStyle = "rgba(50,100,30,0.10)";
                ctx.fillRect(i, j, 20, 20);
            }
        }
    }

    // Small grass marks
    for (let i = 0; i < 100; i++) {
        let x = (i * 47) % 400;
        let y = (i * 73) % 400;

        ctx.strokeStyle = "rgba(35,90,25,0.25)";
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 3, y - 5);
        ctx.stroke();
    }
}

// Create snake
function createSnake() {
    snake = [
        {x: 200, y: 200},
        {x: 180, y: 200},
        {x: 160, y: 200}
    ];

    direction = "RIGHT";
    nextDirection = "RIGHT";
}

// Realistic snake body
function drawSnake() {
    // Draw body from tail to head
    for (let i = snake.length - 1; i >= 1; i--) {
        const part = snake[i];

        const gradient = ctx.createRadialGradient(
            part.x + 7,
            part.y + 5,
            2,
            part.x + 10,
            part.y + 10,
            15
        );

        gradient.addColorStop(0, "#8be45a");
        gradient.addColorStop(0.6, "#268b27");
        gradient.addColorStop(1, "#104c18");

        ctx.fillStyle = gradient;

        ctx.beginPath();
        ctx.arc(part.x + 10, part.y + 10, 10, 0, Math.PI * 2);
        ctx.fill();

        // Small scale pattern
        ctx.strokeStyle = "rgba(10,65,15,0.5)";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(part.x + 10, part.y + 10, 6, 0.2, Math.PI - 0.2);
        ctx.stroke();

        // Highlight
        ctx.fillStyle = "rgba(220,255,180,0.35)";
        ctx.beginPath();
        ctx.arc(part.x + 7, part.y + 6, 3, 0, Math.PI * 2);
        ctx.fill();
    }

    // Draw head
    const head = snake[0];

    const headGradient = ctx.createRadialGradient(
        head.x + 6,
        head.y + 5,
        2,
        head.x + 10,
        head.y + 10,
        15
    );

    headGradient.addColorStop(0, "#a2f36a");
    headGradient.addColorStop(0.7, "#38a52e");
    headGradient.addColorStop(1, "#14551a");

    ctx.fillStyle = headGradient;

    ctx.beginPath();
    ctx.arc(head.x + 10, head.y + 10, 11, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = "white";

    let eye1 = {x: head.x + 6, y: head.y + 5};
    let eye2 = {x: head.x + 14, y: head.y + 5};

    if (direction === "DOWN") {
        eye1 = {x: head.x + 6, y: head.y + 14};
        eye2 = {x: head.x + 14, y: head.y + 14};
    }

    if (direction === "LEFT") {
        eye1 = {x: head.x + 5, y: head.y + 6};
        eye2 = {x: head.x + 5, y: head.y + 14};
    }

    if (direction === "RIGHT") {
        eye1 = {x: head.x + 15, y: head.y + 6};
        eye2 = {x: head.x + 15, y: head.y + 14};
    }

    [eye1, eye2].forEach(eye => {
        ctx.fillStyle = "white";
        ctx.beginPath();
        ctx.arc(eye.x, eye.y, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#111";
        ctx.beginPath();
        ctx.arc(eye.x, eye.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
    });

    // Tongue
    ctx.strokeStyle = "#ed334b";
    ctx.lineWidth = 2;

    ctx.beginPath();

    if (direction === "RIGHT") {
        ctx.moveTo(head.x + 20, head.y + 10);
        ctx.lineTo(head.x + 26, head.y + 10);
        ctx.lineTo(head.x + 29, head.y + 7);
        ctx.moveTo(head.x + 26, head.y + 10);
        ctx.lineTo(head.x + 29, head.y + 13);
    } else if (direction === "LEFT") {
        ctx.moveTo(head.x, head.y + 10);
        ctx.lineTo(head.x - 6, head.y + 10);
        ctx.lineTo(head.x - 9, head.y + 7);
        ctx.moveTo(head.x - 6, head.y + 10);
        ctx.lineTo(head.x - 9, head.y + 13);
    } else if (direction === "UP") {
        ctx.moveTo(head.x + 10, head.y);
        ctx.lineTo(head.x + 10, head.y - 6);
        ctx.lineTo(head.x + 7, head.y - 9);
        ctx.moveTo(head.x + 10, head.y - 6);
        ctx.lineTo(head.x + 13, head.y - 9);
    } else {
        ctx.moveTo(head.x + 10, head.y + 20);
        ctx.lineTo(head.x + 10, head.y + 26);
        ctx.lineTo(head.x + 7, head.y + 29);
        ctx.moveTo(head.x + 10, head.y + 26);
        ctx.lineTo(head.x + 13, head.y + 29);
    }

    ctx.stroke();
}

// Draw frog food
function drawFrog() {
    const x = frog.x;
    const y = frog.y;

    // Frog shadow
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath();
    ctx.ellipse(x + 10, y + 17, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Back legs
    ctx.fillStyle = "#247e36";

    ctx.beginPath();
    ctx.ellipse(x + 2, y + 17, 6, 4, -0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(x + 18, y + 17, 6, 4, 0.5, 0, Math.PI * 2);
    ctx.fill();

    // Frog body
    const frogGradient = ctx.createRadialGradient(
        x + 7, y + 5, 2,
        x + 10, y + 11, 14
    );

    frogGradient.addColorStop(0, "#b4ff72");
    frogGradient.addColorStop(0.6, "#48c957");
    frogGradient.addColorStop(1, "#176e2c");

    ctx.fillStyle = frogGradient;

    ctx.beginPath();
    ctx.ellipse(x + 10, y + 12, 10, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Frog eyes
    ctx.fillStyle = "#48c957";

    ctx.beginPath();
    ctx.arc(x + 5, y + 5, 5, 0, Math.PI * 2);
    ctx.arc(x + 15, y + 5, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "white";

    ctx.beginPath();
    ctx.arc(x + 5, y + 5, 3, 0, Math.PI * 2);
    ctx.arc(x + 15, y + 5, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "black";

    ctx.beginPath();
    ctx.arc(x + 5, y + 5, 1.5, 0, Math.PI * 2);
    ctx.arc(x + 15, y + 5, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Frog smile
    ctx.strokeStyle = "#145b26";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.arc(x + 10, y + 10, 5, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // Front feet
    ctx.fillStyle = "#65d96b";

    ctx.beginPath();
    ctx.arc(x + 2, y + 19, 3, 0, Math.PI * 2);
    ctx.arc(x + 18, y + 19, 3, 0, Math.PI * 2);
    ctx.fill();
}

// Generate frog position
function generateFood() {
    do {
        frog = {
            x: Math.floor(Math.random() * 20) * box,
            y: Math.floor(Math.random() * 20) * box
        };
    } while (
        snake.some(part => part.x === frog.x && part.y === frog.y)
    );
}

// Audio
async function initializeAudio() {
    if (!audioContext) {
        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (AudioContextClass) {
            audioContext = new AudioContextClass();
        }
    }

    if (audioContext && audioContext.state === "suspended") {
        await audioContext.resume();
    }
}

function playSound(frequency, duration, type = "sine") {
    if (!audioContext || audioContext.state !== "running") return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(0.08, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
}

function startSound() {
    playSound(500, 0.2);
}

function eatSound() {
    playSound(800, 0.15, "sine");
}

function gameOverSound() {
    playSound(150, 0.5, "triangle");
}

// Background music
function startBackgroundMusic() {
    stopBackgroundMusic();

    if (!musicEnabled) return;

    const notes = [262, 330, 392, 330, 294, 349, 440, 349];

    musicTimer = setInterval(() => {
        if (!gameOver) {
            playSound(notes[musicNoteIndex], 0.18);
            musicNoteIndex = (musicNoteIndex + 1) % notes.length;
        }
    }, 300);
}

function stopBackgroundMusic() {
    clearInterval(musicTimer);
}

// Change direction
function changeDirection(newDirection) {
    if (newDirection === "UP" && direction !== "DOWN") {
        nextDirection = "UP";
    }

    if (newDirection === "DOWN" && direction !== "UP") {
        nextDirection = "DOWN";
    }

    if (newDirection === "LEFT" && direction !== "RIGHT") {
        nextDirection = "LEFT";
    }

    if (newDirection === "RIGHT" && direction !== "LEFT") {
        nextDirection = "RIGHT";
    }
}

// Collision detection
function checkCollisionWithBody(head) {
    return snake.slice(1).some(
        part => part.x === head.x && part.y === head.y
    );
}

// Main game loop
function gameLoop() {
    if (gameOver) return;

    direction = nextDirection;

    let head = {
        x: snake[0].x,
        y: snake[0].y
    };

    if (direction === "UP") head.y -= box;
    if (direction === "DOWN") head.y += box;
    if (direction === "LEFT") head.x -= box;
    if (direction === "RIGHT") head.x += box;

    // Wall collision
    if (
        head.x < 0 || head.x >= 400 ||
        head.y < 0 || head.y >= 400
    ) {
        endGame();
        return;
    }

    const eating = head.x === frog.x && head.y === frog.y;

    // Body collision
    if (
        eating
            ? checkCollisionWithBody(head)
            : snake.slice(0, -1).some(
                part => part.x === head.x && part.y === head.y
            )
    ) {
        endGame();
        return;
    }

    snake.unshift(head);

    if (eating) {
        score += 10;
        eatSound();

        if (score > highScore) {
            highScore = score;
            localStorage.setItem("snakeHighScore", highScore);
        }

        generateFood();

        clearInterval(gameInterval);

        gameInterval = setInterval(
            gameLoop,
            Math.max(40, gameSpeed - Math.floor(score / 10) * 3)
        );
    } else {
        snake.pop();
    }

    document.getElementById("score").textContent = score;
    document.getElementById("gameHighScore").textContent = highScore;

    drawGame();
}

// Draw everything
function drawGame() {
    drawBackground();
    drawFrog();
    drawSnake();
}

// Difficulty
function setDifficulty() {
    const difficulty = document.getElementById("difficulty").value;

    if (difficulty === "easy") gameSpeed = 180;
    if (difficulty === "medium") gameSpeed = 120;
    if (difficulty === "hard") gameSpeed = 70;
}

// Start game
async function startGame() {
    await initializeAudio();

    clearInterval(gameInterval);
    stopBackgroundMusic();

    score = 0;
    gameOver = false;

    setDifficulty();
    createSnake();
    generateFood();

    document.getElementById("score").textContent = score;
    document.getElementById("highScore").textContent = highScore;
    document.getElementById("gameHighScore").textContent = highScore;

    document.getElementById("startScreen").style.display = "none";
    document.getElementById("gameOverScreen").style.display = "none";
    document.getElementById("gameScreen").style.display = "block";

    drawGame();

    gameInterval = setInterval(gameLoop, gameSpeed);

    startSound();
    startBackgroundMusic();
}

// Game over
function endGame() {
    gameOver = true;

    clearInterval(gameInterval);
    stopBackgroundMusic();

    if (score > highScore) {
        highScore = score;
        localStorage.setItem("snakeHighScore", highScore);
    }

    document.getElementById("gameScreen").style.display = "none";
    document.getElementById("gameOverScreen").style.display = "block";

    document.getElementById("finalScore").textContent = score;
    document.getElementById("finalHighScore").textContent = highScore;
    document.getElementById("highScore").textContent = highScore;

    gameOverSound();
}

// Return home
function returnHome() {
    clearInterval(gameInterval);
    stopBackgroundMusic();

    gameOver = true;

    document.getElementById("gameScreen").style.display = "none";
    document.getElementById("gameOverScreen").style.display = "none";
    document.getElementById("startScreen").style.display = "block";

    document.getElementById("highScore").textContent = highScore;
}

// Keyboard controls
document.addEventListener("keydown", event => {
    const keys = {
        ArrowUp: "UP",
        ArrowDown: "DOWN",
        ArrowLeft: "LEFT",
        ArrowRight: "RIGHT",
        w: "UP",
        s: "DOWN",
        a: "LEFT",
        d: "RIGHT"
    };

    if (keys[event.key]) {
        event.preventDefault();
        changeDirection(keys[event.key]);
    }
});

// Mobile controls
document.getElementById("upBtn").addEventListener(
    "click", () => changeDirection("UP")
);

document.getElementById("downBtn").addEventListener(
    "click", () => changeDirection("DOWN")
);

document.getElementById("leftBtn").addEventListener(
    "click", () => changeDirection("LEFT")
);

document.getElementById("rightBtn").addEventListener(
    "click", () => changeDirection("RIGHT")
);

// Buttons
document.getElementById("playBtn").addEventListener("click", startGame);

document.getElementById("restartBtn").addEventListener("click", startGame);

document.getElementById("playAgainBtn").addEventListener("click", startGame);

document.getElementById("homeBtn").addEventListener("click", returnHome);

// Music toggle
document.getElementById("musicBtn").addEventListener("click", () => {
    musicEnabled = !musicEnabled;

    document.getElementById("musicBtn").textContent =
        musicEnabled ? "🔊 Music ON" : "🔇 Music OFF";

    if (musicEnabled && !gameOver) {
        startBackgroundMusic();
    } else {
        stopBackgroundMusic();
    }
});

// Initial display
document.getElementById("highScore").textContent = highScore;
