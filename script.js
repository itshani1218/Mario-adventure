
const player = document.getElementById("layer");
const world = document.getElementById("world");

const coinText = document.getElementById("coinCount");
const livesText = document.getElementById("lives");
const scoreText = document.getElementById("score");

let selectedCharacter = "mario";

let gameStarted = false;
let gameRunning = false;

let x = 100;
let y = 100;

let velocityX = 0;
let velocityY = 0;

let speed = 6;
let jumpPower = 15;

let gravity = 0.7;

let onGround = false;

let coins = 0;
let lives = 3;
let score = 0;

let cameraX = 0;

const keys = {
    left: false,
    right: false,
    jump: false
};

function selectCharacter(character) {

    selectedCharacter = character;

    const hat = document.querySelector(".hat");
    const body = document.querySelector(".body");
    const letter = document.querySelector(".hat span");

    if (character === "mario") {

        hat.style.background = "#e52521";
        body.style.background = "#e52521";
        letter.textContent = "M";

    } else if (character === "luigi"){

        hat.style.background = "#16a83a";
        body.style.background = "#16a83a";
        letter.textContent = "L";
    } else {

        hat.style.background = "#d3c019";
        body.style.background = "#d3c019";
        letter.textContent = "B";
    }
}

function startGame() {

    document.getElementById("menu").style.display = "none";

    gameStarted = true;
    gameRunning = true;

    x = 100;
    y = 100;

    updatePlayer();

    requestAnimationFrame(gameLoop);
}

document.addEventListener("keydown", e => {

    if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
        keys.left = true;
    }

    if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
        keys.right = true;
    }

    if (
        e.key === "ArrowUp" ||
        e.key === " " ||
        e.key.toLowerCase() === "w"
    ) {
        keys.jump = true;
    }
});

document.addEventListener("keyup", e => {

    if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
        keys.left = false;
    }

    if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
        keys.right = false;
    }

    if (
        e.key === "ArrowUp" ||
        e.key === " " ||
        e.key.toLowerCase() === "w"
    ) {
        keys.jump = false;
    }
});

function mobileButton(button, key) {

    button.addEventListener("touchstart", e => {
        e.preventDefault();
        keys[key] = true;
    });

    button.addEventListener("touchend", e => {
        e.preventDefault();
        keys[key] = false;
    });

    button.addEventListener("mousedown", () => {
        keys[key] = true;
    });

    button.addEventListener("mouseup", () => {
        keys[key] = false;
    });
}

mobileButton(document.getElementById("leftBtn"), "left");
mobileButton(document.getElementById("rightBtn"), "right");
mobileButton(document.getElementById("jumpBtn"), "jump");


/* =========================================
   COLLISION
========================================= */

function getRect(element) {

    return {
        left: element.offsetLeft,
        right: element.offsetLeft + element.offsetWidth,
        top: element.offsetTop,
        bottom: element.offsetTop + element.offsetHeight
    };
}


function playerRect() {

    return {
        left: x,
        right: x + player.offsetWidth,
        top: y,
        bottom: y + player.offsetHeight
    };
}


function collision(a, b) {

    return (
        a.left < b.right &&
        a.right > b.left &&
        a.top < b.bottom &&
        a.bottom > b.top
    );
}


function updatePhysics() {

    if (keys.left) {
        velocityX = -speed;
    }

    else if (keys.right) {
        velocityX = speed;
    }

    else {
        velocityX *= 0.8;
    }

    if (keys.jump && onGround) {

        velocityY = -jumpPower;
        onGround = false;

    }

    velocityY += gravity;

    x += velocityX;
    y += velocityY;

    if (x < 0) {
        x = 0;
    }

    if (x > 4700) {
        x = 4700;
    }

    onGround = false;

    const p = playerRect();

    /* Ground collision */

    const groundTop = window.innerHeight - 100;

    if (p.bottom >= groundTop) {

        y = groundTop - player.offsetHeight;
        velocityY = 0;
        onGround = true;
    }


    /* Platform collisions */

    const platforms = document.querySelectorAll(
        ".platform, .block, .pipe"
    );

    platforms.forEach(platform => {

        const r = getRect(platform);

        const newP = playerRect();

        if (collision(newP, r)) {

            /* Falling onto object */

            if (
                velocityY >= 0 &&
                newP.bottom - velocityY <= r.top + 10
            ) {

                y = r.top - player.offsetHeight;
                velocityY = 0;
                onGround = true;
            }

            /* Hit underside */

            else if (
                velocityY < 0 &&
                newP.top - velocityY >= r.bottom - 10
            ) {

                y = r.bottom;
                velocityY = 0;
            }

            /* Horizontal collision */

            else {

                if (velocityX > 0) {
                    x = r.left - player.offsetWidth;
                }

                if (velocityX < 0) {
                    x = r.right;
                }

                velocityX = 0;
            }
        }
    });
}


/* =========================================
   COINS
========================================= */

function checkCoins() {

    const p = playerRect();

    document.querySelectorAll(".coin").forEach(coin => {
    // document.querySelectorAll(".scoin").forEach(coin => {

        if (coin.dataset.collected === "true") {
            return;
        }

        const r = getRect(coin);

        if (collision(p, r)) {

            coin.dataset.collected = "true";
            coin.style.display = "none";

            coins++;
            score += 100;

            coinText.textContent = coins;
            scoreText.textContent = score;
        }
    });
}
function checksCoins() {

    const p = playerRect();

    document.querySelectorAll(".scoin").forEach(coin => {
    // document.querySelectorAll(".scoin").forEach(coin => {

        if (coin.dataset.collected === "true") {
            return;
        }

        const r = getRect(coin);

        if (collision(p, r)) {

            coin.dataset.collected = "true";
            coin.style.display = "none";

            coins++;
            score += 100000;

            coinText.textContent = coins;
            scoreText.textContent = score;
        }
    });
}

/* =========================================
   ENEMIES
========================================= */

function updateEnemies() {

    document.querySelectorAll(".enemy").forEach(enemy => {

        if (enemy.dataset.dead === "true") {
            return;
        }

        let enemyX = parseFloat(enemy.style.left);

        if (!enemy.dataset.direction) {
            enemy.dataset.direction = "1";
        }

        let direction = parseFloat(enemy.dataset.direction);

        enemyX += direction * 1.2;

        /* Turn around */

        if (enemyX < 600 || enemyX > 3900) {
            direction *= -1;
        }

        enemy.style.left = enemyX + "px";
        enemy.dataset.direction = direction;

        const p = playerRect();
        const e = getRect(enemy);

        if (collision(p, e)) {

            /* Jump on enemy */

            if (
                velocityY > 0 &&
                p.bottom - velocityY < e.top + 15
            ) {

                enemy.dataset.dead = "true";
                enemy.classList.add("dead");

                velocityY = -10;

                score += 250;
                scoreText.textContent = score;

                setTimeout(() => {
                    enemy.style.display = "none";
                }, 300);

            } else {

                loseLife();
            }
        }
    });
}
function updatefEnemies() {

    document.querySelectorAll(".fenemy").forEach(enemy => {

        if (enemy.dataset.dead === "true") {
            return;
        }

        let enemyX = parseFloat(enemy.style.left);

        if (!enemy.dataset.direction) {
            enemy.dataset.direction = "1";
        }

        let direction = parseFloat(enemy.dataset.direction);

        enemyX += direction * 1.2;

        /* Turn around */

        if (enemyX < 300 || enemyX > 3900) {
            direction *= -1;
        }

        enemy.style.left = enemyX + "px";
        enemy.dataset.direction = direction;

        const p = playerRect();
        const e = getRect(enemy);

        if (collision(p, e)) {

            /* Jump on enemy */

            if (
                velocityY > 0 &&
                p.bottom - velocityY < e.top + 15
            ) {

                enemy.dataset.dead = "true";
                enemy.classList.add("dead");

                velocityY = -10;

                score += 25000000;
                scoreText.textContent = score;

                setTimeout(() => {
                    enemy.style.display = "none";
                }, 300);

            } else {

                loseLife();
            }
        }
    });
}


/* =========================================
   LOSE LIFE
========================================= */

let invincible = false;

function loseLife() {

    if (invincible || !gameRunning) {
        return;
    }

    invincible = true;

    lives--;

    livesText.textContent = lives;

    if (lives <= 0) {

        endGame("GAME OVER");
        return;
    }

    /* Respawn */

    x = Math.max(50, x - 250);
    y = 100;

    velocityX = 0;
    velocityY = 0;

    player.style.opacity = "0.5";

    setTimeout(() => {

        invincible = false;
        player.style.opacity = "1";

    }, 1500);
}


/* =========================================
   CAMERA
========================================= */

function updateCamera() {

    const screenCenter = window.innerWidth / 2;

    cameraX = x - screenCenter;

    if (cameraX < 0) {
        cameraX = 0;
    }

    if (cameraX > 4100) {
        cameraX = 4100;
    }

    world.style.transform =
        `translateX(${-cameraX}px)`;
}


/* =========================================
   PLAYER GRAPHICS
========================================= */

function updatePlayer() {

    player.style.left = x + "px";
    player.style.top = y + "px";

    /* Small walking animation */

    if (Math.abs(velocityX) > 0.5) {

        player.style.transform =
            `rotate(${Math.sin(Date.now() / 80) * 5}deg)`;

    } else {

        player.style.transform = "rotate(0deg)";
    }
}


/* =========================================
   FINISH
========================================= */

function checkFinish() {

    if (x >= 4050) {

        score += coins * 50;

        endGame("YOU WIN! 🎉");
    }
}


/* =========================================
   GAME OVER
========================================= */

function endGame(title) {

    gameRunning = false;

    document.getElementById("gameOver").style.display = "flex";

    document.getElementById("gameOverTitle").textContent = title;

    document.getElementById("finalScore").textContent =
        `Coins: ${coins} | Score: ${score}`;
}


/* =========================================
   MAIN GAME LOOP
========================================= */

function gameLoop() {

    if (!gameRunning) {
        return;
    }

    updatePhysics();
    checksCoins();
    checkCoins();
    updateEnemies();
    updatefEnemies();
    updateCamera();
    updatePlayer();
    checkFinish();

    requestAnimationFrame(gameLoop);
}


/* =========================================
   INITIAL CHARACTER
========================================= */

selectCharacter("mario");
