const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('overlay');
const menu = document.getElementById('menu');
const startBtn = document.getElementById('startBtn');

const hitSound = document.getElementById('hitSound');
const scoreSound = document.getElementById('scoreSound');
const winSound = document.getElementById('winSound');

const effectCanvas = document.getElementById('effectCanvas');
const ectx = effectCanvas.getContext('2d');

let CANVAS_WIDTH = canvas.width;
let CANVAS_HEIGHT = canvas.height;
let PADDLE_WIDTH = 12;
let PADDLE_HEIGHT = 100;
let PADDLE_MARGIN = 24;
let BALL_SIZE = 16;

let BALL_SPEED = 6;
let AI_SPEED = 4;
let WINNING_SCORE = 5;

let playerY = CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2;
let aiY = CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2;
let ballX = CANVAS_WIDTH / 2 - BALL_SIZE / 2;
let ballY = CANVAS_HEIGHT / 2 - BALL_SIZE / 2;
let ballVX = BALL_SPEED * (Math.random() < 0.5 ? 1 : -1);
let ballVY = BALL_SPEED * (Math.random() * 2 - 1);

let playerScore = 0;
let aiScore = 0;
let gameStarted = false;
let gameOver = false;
let isPaused = false;

let trail = []; 
let balloons = []; 
let confetti = []; 
let effectActive = false; 

startBtn.addEventListener('click', () => {
    WINNING_SCORE = parseInt(document.getElementById('winningScore').value);
    BALL_SPEED = parseInt(document.getElementById('ballSpeed').value);
    AI_SPEED = parseInt(document.getElementById('aiDifficulty').value);
    resetBall();
    menu.style.display = "none";
    canvas.style.display = "block";
    startCountdown();
});

canvas.addEventListener('mousemove', function (e) {
    const rect = canvas.getBoundingClientRect();
    const mouseY = e.clientY - rect.top;
    playerY = mouseY - PADDLE_HEIGHT / 2;
    if (playerY < 0) playerY = 0;
    if (playerY + PADDLE_HEIGHT > CANVAS_HEIGHT)
        playerY = CANVAS_HEIGHT - PADDLE_HEIGHT;
});

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        if (gameOver) restartGame();
        else if (gameStarted) togglePause();
    }
});

function startCountdown() {
    let count = 3;
    overlay.innerHTML = count;
    overlay.style.display = "block";
    let countdown = setInterval(() => {
        count--;
        overlay.innerHTML = count;
        if (count === 0) {
            clearInterval(countdown);
            overlay.style.display = "none";
            gameStarted = true;
            isPaused = false;
        }
    }, 1000);
}

function togglePause() {
    isPaused = !isPaused;
    overlay.innerHTML = isPaused ? 'Paused<br>Press Space to Resume' : '';
    overlay.style.display = isPaused ? 'block' : 'none';
}

function restartGame() {
    playerScore = 0;
    aiScore = 0;
    BALL_SPEED = parseInt(document.getElementById('ballSpeed').value);
    resetBall();
    gameOver = false;
    startCountdown();
}

function endGame(winner) {
    gameOver = true;
    isPaused = true;
    winSound.play();
    overlay.innerHTML = `${winner} Wins!<br><small>Press Space to Restart</small>`;
    overlay.style.display = 'block';
    createVictoryEffects(); 
}

function resetBall(direction = 1) {
    ballX = CANVAS_WIDTH / 2 - BALL_SIZE / 2;
    ballY = CANVAS_HEIGHT / 2 - BALL_SIZE / 2;
    ballVX = BALL_SPEED * direction;
    ballVY = BALL_SPEED * (Math.random() * 2 - 1);
}

function drawTrail() {
    trail.push({x: ballX + BALL_SIZE/2, y: ballY + BALL_SIZE/2});
    if (trail.length > 10) trail.shift();
    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < trail.length; i++) {
        ctx.lineTo(trail[i].x, trail[i].y);
    }
    ctx.stroke();
}

function createVictoryEffects() {
    balloons = [];
    confetti = [];

    
    for (let i = 0; i < 10; i++) {
        balloons.push({
            x: Math.random() * CANVAS_WIDTH,
            y: CANVAS_HEIGHT + Math.random() * 200,
            speed: 1 + Math.random() * 2,
            color: `hsl(${Math.random() * 360}, 70%, 60%)`
        });
    }

    for (let i = 0; i < 50; i++) {
        confetti.push({
            x: Math.random() * CANVAS_WIDTH,
            y: Math.random() * -CANVAS_HEIGHT,
            speedY: 2 + Math.random() * 3,
            size: 8 + Math.random() * 6,
            emoji: Math.random() > 0.5 ? "🎉" : "🎊"
        });
    }

    effectActive = true;
    effectCanvas.style.display = 'block';

    setTimeout(() => {
        effectActive = false;
        effectCanvas.style.display = 'none';
    }, 4000);
}

function drawVictoryEffects() {
    ectx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    for (let b of balloons) {
        ectx.beginPath();
        ectx.fillStyle = b.color;
        ectx.arc(b.x, b.y, 20, 0, Math.PI * 2);
        ectx.fill();
        ectx.moveTo(b.x, b.y + 20);
        ectx.lineTo(b.x, b.y + 40);
        ectx.strokeStyle = "#fff";
        ectx.stroke();
        b.y -= b.speed;
    }

    ectx.font = "20px Arial";
    for (let c of confetti) {
        ectx.fillText(c.emoji, c.x, c.y);
        c.y += c.speedY;
        if (c.y > CANVAS_HEIGHT) {
            c.y = -20;
            c.x = Math.random() * CANVAS_WIDTH;
        }
    }
}

function drawRect(x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }
function drawCircle(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
}
function drawText(text, x, y, color, size = '32px') {
    ctx.fillStyle = color;
    ctx.font = `${size} monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y);
}
function drawNet() {
    ctx.strokeStyle = "#00ffae";
    ctx.lineWidth = 4;
    for (let i = 0; i < CANVAS_HEIGHT; i += 30) {
        ctx.beginPath();
        ctx.moveTo(CANVAS_WIDTH / 2, i);
        ctx.lineTo(CANVAS_WIDTH / 2, i + 20);
        ctx.stroke();
    }
}

function updateAI() {
    const aiCenter = aiY + PADDLE_HEIGHT / 2;
    const ballCenter = ballY + BALL_SIZE / 2;
    if (aiCenter < ballCenter - 10) aiY += AI_SPEED;
    else if (aiCenter > ballCenter + 10) aiY -= AI_SPEED;
    if (aiY < 0) aiY = 0;
    if (aiY + PADDLE_HEIGHT > CANVAS_HEIGHT) aiY = CANVAS_HEIGHT - PADDLE_HEIGHT;
}

function ballCollisions() {
    if (ballY <= 0 || ballY + BALL_SIZE >= CANVAS_HEIGHT) { ballVY *= -1; }
    if (ballX <= PADDLE_MARGIN + PADDLE_WIDTH && ballY + BALL_SIZE >= playerY && ballY <= playerY + PADDLE_HEIGHT) {
        hitSound.play();
        ballVX *= -1;
    }
    if (ballX + BALL_SIZE >= CANVAS_WIDTH - PADDLE_MARGIN - PADDLE_WIDTH && ballY + BALL_SIZE >= aiY && ballY <= aiY + PADDLE_HEIGHT) {
        hitSound.play();
        ballVX *= -1;
    }
    if (ballX < 0) {
        scoreSound.play();
        aiScore++;
        if (aiScore >= WINNING_SCORE) endGame("AI");
        else resetBall(1);
    } else if (ballX + BALL_SIZE > CANVAS_WIDTH) {
        scoreSound.play();
        playerScore++;
        if (playerScore >= WINNING_SCORE) endGame("Player");
        else resetBall(-1);
    }
}
function update() {
    ballX += ballVX;
    ballY += ballVY;
    updateAI();
    ballCollisions();
}

function draw() {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    drawNet();
    drawTrail();
    drawRect(PADDLE_MARGIN, playerY, PADDLE_WIDTH, PADDLE_HEIGHT, '#0F0');
    drawRect(CANVAS_WIDTH - PADDLE_MARGIN - PADDLE_WIDTH, aiY, PADDLE_WIDTH, PADDLE_HEIGHT, '#F00');
    drawCircle(ballX + BALL_SIZE / 2, ballY + BALL_SIZE / 2, BALL_SIZE / 2, '#FFF');
    drawText(playerScore, CANVAS_WIDTH / 2 - 80, 60, '#0F0');
    drawText(aiScore, CANVAS_WIDTH / 2 + 80, 60, '#F00');
}

function gameLoop() {
    if (gameStarted && !isPaused && !gameOver) { update(); draw(); }
    if (effectActive) drawVictoryEffects();
    requestAnimationFrame(gameLoop);
}
gameLoop();
