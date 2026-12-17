const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

//==============================
//SOME CONSTANTS AND IMPORTANT INITIALIZATIONS
//==============================

// Camera
let camera = {
    x: 0,
    y: 0
};


// Game states
// 0 = Start Menu
// 1 = Gameplay
// 2 = Game Over
// 3 = Paused

let gameState = 0;
let gameOver = false;
let assetsReady = false;


//Game state
gameOver = false;

// Active projectiles
let projectiles = [];

const MAP_WIDTH = 3000;
const MAP_HEIGHT = 3000;

const MAP_MIN_X = -MAP_WIDTH / 2;
const MAP_MAX_X = MAP_WIDTH / 2;

const MAP_MIN_Y = -MAP_HEIGHT / 2;
const MAP_MAX_Y = MAP_HEIGHT / 2;

// Number of randomly generated interior trees
const TREE_COUNT = 100;

// Forest boundary settings
const BORDER_ROWS = 2;
const BORDER_TREE_SPACING = 90;
const BORDER_WIDTH = BORDER_ROWS * BORDER_TREE_SPACING;
// Initialize player
let mainPlayer = new player(375, 275, 2, 10);


const MAX_ENEMIES = 5;

const MIN_SPAWN_TIME = 1000;
const MAX_SPAWN_TIME = 3000;

const MIN_SPAWN_DISTANCE = 200;

let nextEnemySpawn = 0;


// Terrain features
let terrainFeatures = [];

// Enemies
let enemies = [];



// 
// QUESTION TOPIC SELECTION
// 

// Automatically retrieve all topic names
const topicNames = Object.keys(questionTopics);

// Enable all topics by default
let selectedTopics = new Set(topicNames);

// Count selected questions
function getSelectedQuestionCount() {

    let count = 0;

    for (let topic of selectedTopics) {

        const matches = questionTopics[topic]
            .match(/^Question:/gm);

        count += matches ? matches.length : 0;
    }

    return count;
}


let currentQuestion = null;


//-----------------------------------------------------------------------------------------------------------------------------

//------------------------------------------------------------------------------------------------------------------------------

























//==========================================
//KEY BINDS AND KEYBOARD INPUT
//==========================================


// Keyboard input
let keys = {};

// Firing input
let fireRequested = false;


let requestedAnswerKey = null;

canvas.addEventListener("click", (event) => {

    if (!assetsReady) {
        return;
    }

    const rect = canvas.getBoundingClientRect();

    const mouseX =
        (event.clientX - rect.left) *
        canvas.width / rect.width;

    const mouseY =
        (event.clientY - rect.top) *
        canvas.height / rect.height;

    // 
    // START SCREEN
    // 

    if (gameState === 0) {

        // Check topic selections
        for (let button of getTopicButtons()) {

            if (buttonContains(
                mouseX,
                mouseY,
                button.x,
                button.y,
                button.width,
                button.height
            )) {

                // Toggle selected topic
                if (selectedTopics.has(button.topic)) {

                    selectedTopics.delete(button.topic);

                }
                else {

                    selectedTopics.add(button.topic);

                }

                // Redraw menu
                drawStartScreen();

                return;
            }
        }

        // Check play button
        const playButton = getPlayButton();

        if (buttonContains(
            mouseX,
            mouseY,
            playButton.x,
            playButton.y,
            playButton.width,
            playButton.height
        )) {

            startGame();

        }
    }

    // 
    // GAME OVER SCREEN
    // 

    else if (gameState === 2) {

        // Play Again
        if (buttonContains(
            mouseX,
            mouseY,
            canvas.width / 2 - 120,
            canvas.height / 2 - 45,
            240,
            60
        )) {

            startGame();

        }

        // Main Menu
        else if (buttonContains(
            mouseX,
            mouseY,
            canvas.width / 2 - 120,
            canvas.height / 2 + 35,
            240,
            60
        )) {

            gameState = 0;

            drawStartScreen();

        }
    }
});

window.addEventListener("keydown", (event) => {

    if (gameState !== 1) {
        return;
    }

    const key = event.key.toLowerCase();

    keys[key] = true;

    // Trigger firing
    if (
        !event.repeat &&
        !mainPlayer.isFiring &&
        !fireRequested &&
        (
            key === "arrowup" ||
            key === "arrowdown" ||
            key === "arrowleft" ||
            key === "arrowright"
        )
    ) {

        event.preventDefault();

        // Store selected answer
        requestedAnswerKey = key;

        // Request projectile
        fireRequested = true;

    }
});

window.addEventListener("keyup", (event) => {

    keys[event.key.toLowerCase()] = false;

});

// Reset keyboard inputs if window loses focus
window.addEventListener("blur", () => {

    keys = {};
    fireRequested = false;

});

//-----------------------------------------------------------------------------------------------------------------------------

//------------------------------------------------------------------------------------------------------------------------------














//=====================
//TERRAIN STUFF
//=====================

// Generate random terrain features
function generateTerrain() {

    // Clear existing terrain
    terrainFeatures = [];

    // ==========================================
    // GENERATE RANDOM INTERIOR TREES
    // ==========================================

    let interiorCount = 0;
    let attempts = 0;

    while (interiorCount < TREE_COUNT && attempts < TREE_COUNT * 100) {

        attempts++;

        // Random scale between 0.08 and 0.15
        let scale = 0.08 + Math.random() * 0.07;

        // Random coordinates inside the forest boundary
        let x = MAP_MIN_X + BORDER_WIDTH +
            Math.random() * (MAP_WIDTH - 2 * BORDER_WIDTH);

        let y = MAP_MIN_Y + BORDER_WIDTH +
            Math.random() * (MAP_HEIGHT - 2 * BORDER_WIDTH);

        // Create tree
        let tree = new terrainfeature(
            x,
            y,
            scale,
            "tree"
        );

        // Prevent terrain from spawning on the player
        if (!mainPlayer.hitbox.intersects(tree.hitbox)) {

            terrainFeatures.push(tree);
            interiorCount++;

        }
    }

    // ==========================================
    // GENERATE FOREST BOUNDARY
    // ==========================================

    const columns = Math.ceil(MAP_WIDTH / BORDER_TREE_SPACING);
    const rows = Math.ceil(MAP_HEIGHT / BORDER_TREE_SPACING);

    const spacingX = MAP_WIDTH / columns;
    const spacingY = MAP_HEIGHT / rows;

    for (let row = 0; row < rows; row++) {

        for (let col = 0; col < columns; col++) {

            // Determine whether this location is on the border
            const isBorder = (
                row < BORDER_ROWS ||
                row >= rows - BORDER_ROWS ||
                col < BORDER_ROWS ||
                col >= columns - BORDER_ROWS
            );

            if (!isBorder) {
                continue;
            }

            // Calculate absolute world coordinates
            let x = MAP_MIN_X + (col + 0.5) * spacingX;
            let y = MAP_MIN_Y + (row + 0.5) * spacingY;

            // Small random displacement for a natural appearance
            x += (Math.random() - 0.5) * 20;
            y += (Math.random() - 0.5) * 20;

            // Larger trees for the boundary
            let scale = 0.15 + Math.random() * 0.04;

            // Create boundary tree
            let tree = new terrainfeature(
                x,
                y,
                scale,
                "tree"
            );

            terrainFeatures.push(tree);
        }
    }
}


function drawTerrain() {

    for (const feature of terrainFeatures) {

        // Convert absolute coordinates to screen coordinates
        let screenX = feature.x - camera.x;
        let screenY = feature.y - camera.y;

        // Draw terrain feature
        feature.draw(ctx, screenX, screenY);
    }
}


//------------------------------------------------------------------------------------------------------------------------

//------------------------------------------------------------------------------------------------------------------------


















//=====================
//PLAYER STUFF
//=====================




// Check collision at proposed player coordinates
function checkCollision(x, y) {

    // Temporarily move player hitbox
    mainPlayer.hitbox.update(x, y);

    let collision = false;

    // Check all terrain hitboxes
    for (const feature of terrainFeatures) {

        if (mainPlayer.hitbox.intersects(feature.hitbox)) {

            collision = true;
            break;

        }
    }

    // Restore hitbox to current player position
    mainPlayer.updateHitbox();

    return collision;
}

// Update player movement
function updatePlayer() {

    let dx = 0;
    let dy = 0;

    // Determine intended movement
    if (keys["w"]) dy -= mainPlayer.speed;
    if (keys["s"]) dy += mainPlayer.speed;
    if (keys["a"]) dx -= mainPlayer.speed;
    if (keys["d"]) dx += mainPlayer.speed;

    mainPlayer.updateMovementState(dx, dy);

    // Check horizontal movement
    if (dx !== 0) {

        if (!checkCollision(mainPlayer.x + dx, mainPlayer.y)) {

            mainPlayer.updatePosition(
                mainPlayer.x + dx,
                mainPlayer.y
            );

        }
    }

    // Check vertical movement
    if (dy !== 0) {

        if (!checkCollision(mainPlayer.x, mainPlayer.y + dy)) {

            mainPlayer.updatePosition(
                mainPlayer.x,
                mainPlayer.y + dy
            );

        }
    }
}

function updatePlayerFiring() {

    if (!fireRequested) {
        return;
    }

    // Consume firing request
    fireRequested = false;

    // Prevent firing during an existing animation
    if (mainPlayer.isFiring) {
        return;
    }

    // Trigger firing animation
    mainPlayer.startFiring();

    // Create bullet
    spawnProjectile(
        mainPlayer,
        mainPlayer.fireDirection,
        "bullet"
    );
}


//------------------------------------------------------------------------------------------------------------------------

//------------------------------------------------------------------------------------------------------------------------















//=====================
//ENEMY STUFF
//=====================


function getClosestVisibleEnemy() {

    let closestEnemy = null;
    let closestDistance = Infinity;

    // Player center in absolute coordinates
    const playerX = mainPlayer.x + mainPlayer.width / 2;
    const playerY = mainPlayer.y + mainPlayer.height / 2;

    for (let e of enemies) {

        // Ignore dead enemies
        if (e.health <= 0) {
            continue;
        }

        // Enemy screen coordinates
        const screenX = e.x - camera.x;
        const screenY = e.y - camera.y;

        // Ignore enemies outside the screen
        if (
            screenX + e.width <= 0 ||
            screenX >= canvas.width ||
            screenY + e.height <= 0 ||
            screenY >= canvas.height
        ) {
            continue;
        }

        // Enemy center in absolute coordinates
        const enemyX = e.x + e.width / 2;
        const enemyY = e.y + e.height / 2;

        // Calculate distance
        const distance = Math.hypot(
            enemyX - playerX,
            enemyY - playerY
        );

        // Store closest visible enemy
        if (distance < closestDistance) {

            closestDistance = distance;
            closestEnemy = e;

        }
    }

    return closestEnemy;
}

function updateEnemies() {

    for (let e of enemies) {

        let firingDirection = e.update(
            mainPlayer,
            terrainFeatures,
            enemies
        );

        // Create projectile if enemy decides to fire
        if (firingDirection !== null) {

            spawnProjectile(
                e,
                firingDirection,
                "bullet"
            );
        }

        // Update enemy animation
        e.updateAnimation();
    }
}
function spawnEnemies() {

    // Do not exceed maximum enemy count
    if (gameOver || enemies.length >= MAX_ENEMIES) {
        return;
    }

    const currentTime = performance.now();

    // Wait until next spawn time
    if (currentTime < nextEnemySpawn) {
        return;
    }

    // Schedule next random spawn time
    nextEnemySpawn = currentTime +
        MIN_SPAWN_TIME +
        Math.random() * (MAX_SPAWN_TIME - MIN_SPAWN_TIME);

    // Attempt to find a valid spawn location
    for (let attempt = 0; attempt < 50; attempt++) {

        // Random absolute world coordinates
        let x = MAP_MIN_X + BORDER_WIDTH +
            Math.random() * (MAP_WIDTH - 2 * BORDER_WIDTH);

        let y = MAP_MIN_Y + BORDER_WIDTH +
            Math.random() * (MAP_HEIGHT - 2 * BORDER_WIDTH);

        // Distance from player
        let distance = Math.hypot(
            x - mainPlayer.x,
            y - mainPlayer.y
        );

        // Prevent spawning too close to player
        if (distance < MIN_SPAWN_DISTANCE) {
            continue;
        }

        // Create potential enemy
        let newEnemy = new enemy(x, y, 1.25, 1);

        let collision = false;

        // Check terrain collisions
        for (let feature of terrainFeatures) {

            if (feature.hitbox &&
                newEnemy.hitbox.intersects(feature.hitbox)) {

                collision = true;
                break;
            }
        }

        if (collision) {
            continue;
        }

        // Check other enemy collisions
        for (let e of enemies) {

            if (e.hitbox &&
                newEnemy.hitbox.intersects(e.hitbox)) {

                collision = true;
                break;
            }
        }

        if (collision) {
            continue;
        }

        // Valid spawn location found
        enemies.push(newEnemy);

        return;
    }
}

function drawEnemyIndicators() {

    const edgeMargin = 20;
    const bottomMargin = 50;
    const arrowSize = 12;

    // Distance controlling indicator brightness
    const nearDistance = 400;
    const farDistance = 2000;

    // Indicator screen boundaries
    const left = edgeMargin;
    const right = canvas.width - edgeMargin;
    const top = edgeMargin;
    const bottom = canvas.height - bottomMargin;

    // Player absolute center
    const playerX = mainPlayer.x + mainPlayer.width / 2;
    const playerY = mainPlayer.y + mainPlayer.height / 2;

    // Player relative screen position
    const originX = Math.max(left, Math.min(
        right, playerX - camera.x
    ));

    const originY = Math.max(top, Math.min(
        bottom, playerY - camera.y
    ));

    for (let e of enemies) {

        if (e.health <= 0) {
            continue;
        }

        // Enemy absolute center
        let enemyX = e.x + e.width / 2;
        let enemyY = e.y + e.height / 2;

        // Enemy relative screen position
        let screenX = enemyX - camera.x;
        let screenY = enemyY - camera.y;

        // Do not draw indicators for visible enemies
        if (screenX + e.width / 2 >= 0 &&
            screenX - e.width / 2 <= canvas.width &&
            screenY + e.height / 2 >= 0 &&
            screenY - e.height / 2 <= canvas.height) {

            continue;
        }

        // Direction toward enemy
        let dx = screenX - originX;
        let dy = screenY - originY;

        let angle = Math.atan2(dy, dx);

        // Absolute distance from player
        let distance = Math.hypot(
            enemyX - playerX,
            enemyY - playerY
        );

        // Find intersection with screen edge
        let tx = Infinity;
        let ty = Infinity;

        if (dx > 0) {
            tx = (right - originX) / dx;
        }
        else if (dx < 0) {
            tx = (left - originX) / dx;
        }

        if (dy > 0) {
            ty = (bottom - originY) / dy;
        }
        else if (dy < 0) {
            ty = (top - originY) / dy;
        }

        let t = Math.min(tx, ty);

        let indicatorX = originX + dx * t;
        let indicatorY = originY + dy * t;

        // Normalize distance between 0 and 1
        let distanceRatio = Math.max(0, Math.min(1,
            (distance - nearDistance) /
            (farDistance - nearDistance)
        ));

        // Nearby = vivid red
        // Distant = pale red
        let colorValue = Math.round(
            30 + 170 * distanceRatio
        );

        // Reduce opacity with distance
        let opacity = 1 - 0.75 * distanceRatio;

        ctx.save();

        ctx.translate(indicatorX, indicatorY);
        ctx.rotate(angle);

        ctx.globalAlpha = opacity;

        ctx.fillStyle =
            `rgb(255, ${colorValue}, ${colorValue})`;

        // Draw directional arrow
        ctx.beginPath();

        ctx.moveTo(arrowSize, 0);

        ctx.lineTo(
            -arrowSize * 0.7,
            -arrowSize * 0.6
        );

        ctx.lineTo(-arrowSize * 0.3, 0);

        ctx.lineTo(
            -arrowSize * 0.7,
            arrowSize * 0.6
        );

        ctx.closePath();
        ctx.fill();

        // Arrow outline
        ctx.strokeStyle = "darkred";
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.restore();
    }
}

// Draw all enemies
function drawEnemies() {

    for (const e of enemies) {

        e.draw(
            ctx,
            camera.x,
            camera.y
        );
    }
}


//------------------------------------------------------------------------------------------------------------------------

//------------------------------------------------------------------------------------------------------------------------























//=====================
//PROJECTILE STUFF
//=====================



// Spawn a new projectile
function spawnProjectile(sender, direction, type = "bullet") {

    if (gameOver || sender.health <= 0) {

        return;
    }

    const config = projectile.types[type];

    // Start at center of sender hitbox
    let x = sender.x + sender.width / 2;
    let y = sender.y + sender.height / 2;

    // Projectile spawn offsets
    const forwardOffset = 25;
    const backOffset = 25;
    const horizontalOffset = 25;
    const horizontalVerticalOffset = 25;

    // Adjust starting position based on firing direction
    switch (direction) {

        case "forward":

            y += forwardOffset;
            break;

        case "back":

            y -= backOffset;
            break;

        case "left":

            x -= horizontalOffset;
            y -= horizontalVerticalOffset;
            break;

        case "right":

            x += horizontalOffset;
            y -= horizontalVerticalOffset;
            break;
    }

    // Center projectile at spawn position
    x -= config.width / 2;
    y -= config.height / 2;

    // Create projectile
    const newProjectile = new projectile(
        x,
        y,
        direction,
        sender,
        type
    );

    // ==========================================
    // PLAYER AUTO TARGETING
    // ==========================================


    if (sender === mainPlayer) {

        const target = getClosestVisibleEnemy();

        if (target !== null) {

            const targetX = target.x + target.width / 2;
            const targetY = target.y + target.height / 2;

            const projectileX = x + config.width / 2;
            const projectileY = y + config.height / 2;

            const dx = targetX - projectileX;
            const dy = targetY - projectileY;

            const distance = Math.hypot(dx, dy);

            if (distance > 0) {

                // Set projectile trajectory
                newProjectile.aimX = dx / distance;
                newProjectile.aimY = dy / distance;

                // Immediately update player firing sprite
                sender.updateFiringSprite(
                    newProjectile.aimX,
                    newProjectile.aimY
                );
            }
        }
    }

    // Associate player projectiles with an answer
    if (sender === mainPlayer && currentQuestion !== null) {

        newProjectile.question = currentQuestion;

        newProjectile.answerKey = requestedAnswerKey;

        newProjectile.answer = currentQuestion.getAnswer(
            requestedAnswerKey
        );

        newProjectile.correctAnswer = currentQuestion.isCorrect(
            requestedAnswerKey
        );
    }

    // Add projectile to active array
    projectiles.push(newProjectile);
}


// Update all projectiles
function updateProjectiles() {

    for (let p of projectiles) {

        // DEBUGGING
        if (typeof p.checkCollision !== "function") {

            console.error("Invalid projectile:", p);

            console.log("Constructor:", p.constructor.name);

            console.log("Prototype:", Object.getPrototypeOf(p));

            console.log("Expected prototype:", projectile.prototype);

            console.log("Is projectile:", p instanceof projectile);

            debugger;

            return;
        }

        if (!p.active) {
            continue;
        }

        // Move projectile
        p.update();

        if (!p.active) {
            continue;
        }

        // 
        // TERRAIN COLLISIONS
        // 

        for (let feature of terrainFeatures) {

            if (p.checkCollision(feature)) {

                p.onImpact(feature);
                break;
            }
        }

        if (!p.active) {
            continue;
        }

        // 
        // PLAYER PROJECTILES
        // 

        if (p.sender === mainPlayer) {

            for (let e of enemies) {

                // Ignore dead enemies
                if (e.health <= 0) {
                    continue;
                }

                if (p.checkCollision(e)) {

                    // Check answer and associated question
                    if (
                        p.correctAnswer === true &&
                        p.question === currentQuestion
                    ) {

                        // Damage enemy
                        p.damage = 1;
                        p.onImpact(e);

                        // Select new question when enemy dies
                        if (e.health <= 0) {

                            currentQuestion =
                                question.getRandomQuestion(currentQuestion);
                        }
                    }
                    else {

                        // Incorrect or outdated answer
                        p.active = false;
                    }

                    break;
                }
            }
        }

        // 
        // ENEMY PROJECTILES
        // 

        else if (p.sender instanceof enemy) {

            if (mainPlayer.health > 0 &&
                p.checkCollision(mainPlayer)) {

                p.damage = 1;

                // Damage player and destroy projectile
                p.onImpact(mainPlayer);
            }
        }
    }

    // Remove destroyed projectiles
    projectiles = projectiles.filter(p => p.active);

    // Remove dead enemies
    enemies = enemies.filter(e => e.health > 0);

    // Check if player has died
    if (mainPlayer.health <= 0) {

        gameOver = true;
    }
}

// Draw all projectiles
function drawProjectiles() {

    for (const p of projectiles) {

        p.draw(
            ctx,
            camera.x,
            camera.y
        );
    }
}


//------------------------------------------------------------------------------------------------------------------------

//------------------------------------------------------------------------------------------------------------------------



























//==================================
//QUESTIONS BUTTONS AND DISPLAY (MISC)
//==================================
function getTopicButtons() {

    const buttons = [];

    const width = 300;
    const height = 32;
    const gap = 10;

    const startX = canvas.width / 2 - width / 2;
    const startY = canvas.height / 2 - 100;

    for (let i = 0; i < topicNames.length; i++) {

        buttons.push({

            topic: topicNames[i],

            x: startX,
            y: startY + i * (height + gap),

            width: width,
            height: height

        });
    }

    return buttons;
}

function getPlayButton() {

    return {

        x: canvas.width / 2 - 120,

        y: canvas.height / 2 - 100
            + topicNames.length * 42 + 40,

        width: 240,
        height: 60

    };
}

function drawTopicButton(button) {

    const selected = selectedTopics.has(button.topic);

    const checkboxSize = 24;

    ctx.save();

    // Checkbox background
    ctx.fillStyle = selected ? "#527c48" : "#303630";

    ctx.fillRect(
        button.x,
        button.y + 4,
        checkboxSize,
        checkboxSize
    );

    // Checkbox border
    ctx.strokeStyle = "#a0b49a";
    ctx.lineWidth = 2;

    ctx.strokeRect(
        button.x,
        button.y + 4,
        checkboxSize,
        checkboxSize
    );

    // Draw checkmark
    if (selected) {

        ctx.strokeStyle = "white";
        ctx.lineWidth = 3;

        ctx.beginPath();

        ctx.moveTo(button.x + 5, button.y + 16);
        ctx.lineTo(button.x + 10, button.y + 21);
        ctx.lineTo(button.x + 20, button.y + 9);

        ctx.stroke();
    }

    // Topic name
    ctx.fillStyle = "white";
    ctx.font = "20px Arial";

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";

    ctx.fillText(
        button.topic,
        button.x + checkboxSize + 15,
        button.y + button.height / 2
    );

    ctx.restore();
}




function drawGameOver() {

    ctx.save();

    // Darken the screen
    ctx.fillStyle = "rgba(0, 0, 0, 0.8)";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    // Game over title
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillStyle = "#dc4545";
    ctx.font = "bold 64px Arial";

    ctx.fillText(
        "GAME OVER",
        canvas.width / 2,
        canvas.height / 2 - 30
    );

    // Subtitle
    ctx.fillStyle = "white";
    ctx.font = "22px Arial";

    ctx.fillText(
        "You have been eliminated",
        canvas.width / 2,
        canvas.height / 2 + 35
    );

    ctx.restore();
}

// Update camera position
function updateCamera() {

    // Center camera on player
    camera.x = mainPlayer.x
        + mainPlayer.width / 2
        - canvas.width / 2;

    camera.y = mainPlayer.y
        + mainPlayer.height / 2
        - canvas.height / 2;

    // Update player relative coordinates
    mainPlayer.updateRelativePosition(
        camera.x,
        camera.y
    );
}





function drawQuestion() {

    if (!currentQuestion) {
        return;
    }

    // ==========================================
    // DISPLAY SETTINGS
    // ==========================================

    const padding = 15;
    const topMargin = 15;
    const leftMargin = 20;

    const questionWidth = Math.min(660, canvas.width - 40);
    const answerWidth = 220;

    const questionLineHeight = 24;
    const answerLineHeight = 20;
    const answerGap = 15;

    const arrowSize = 8;
    const arrowSpacing = 30;

    const textOpacity = 0.90;

    ctx.save();

    // Apply slight transparency to text and arrows
    ctx.globalAlpha = textOpacity;

    // ==========================================
    // TEXT WRAPPING
    // ==========================================

    function wrapText(text, maxWidth) {

        const words = String(text).split(/\s+/);
        const lines = [];

        let line = "";

        for (let word of words) {

            let testLine = line ? line + " " + word : word;

            if (
                ctx.measureText(testLine).width > maxWidth &&
                line !== ""
            ) {

                lines.push(line);
                line = word;

            }
            else {

                line = testLine;
            }
        }

        lines.push(line);

        return lines;
    }

    // ==========================================
    // QUESTION DISPLAY
    // ==========================================

    ctx.font = "bold 20px Arial";

    const questionLines = wrapText(
        currentQuestion.questionText,
        questionWidth - padding * 2
    );

    const questionHeight =
        questionLines.length * questionLineHeight +
        padding * 2;

    const questionY = topMargin;

    // Draw question text without background
    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    for (let i = 0; i < questionLines.length; i++) {

        ctx.fillText(
            questionLines[i],
            canvas.width / 2,
            questionY + padding + i * questionLineHeight
        );
    }

    // ==========================================
    // PREPARE ANSWERS
    // ==========================================

    ctx.font = "16px Arial";

    const answerLines = currentQuestion.options.map(option =>
        wrapText(
            option,
            answerWidth - padding * 2 - arrowSpacing
        )
    );

    // Calculate total answer display height
    let answerHeight = padding * 2;

    for (let lines of answerLines) {

        answerHeight += lines.length * answerLineHeight;
    }

    answerHeight += answerGap * 3;

    // Center answers vertically on left side
    const answerX = leftMargin;

    const answerY = Math.max(
        questionY + questionHeight + 15,
        (canvas.height - answerHeight) / 2
    );

    // ==========================================
    // TRIANGLE INDICATORS
    // ==========================================

    function drawArrow(x, y, direction) {

        ctx.save();

        ctx.translate(x, y);

        switch (direction) {

            case "up":
                ctx.rotate(-Math.PI / 2);
                break;

            case "down":
                ctx.rotate(Math.PI / 2);
                break;

            case "left":
                ctx.rotate(Math.PI);
                break;

            case "right":
                break;
        }

        ctx.fillStyle = "#eeeeee";

        ctx.beginPath();

        ctx.moveTo(arrowSize, 0);
        ctx.lineTo(-arrowSize * 0.7, -arrowSize);
        ctx.lineTo(-arrowSize * 0.7, arrowSize);

        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }

    // ==========================================
    // DRAW ANSWERS
    // ==========================================

    const directions = [
        "up",
        "down",
        "left",
        "right"
    ];

    let currentY = answerY + padding;

    ctx.textAlign = "left";
    ctx.textBaseline = "top";

    for (let i = 0; i < 4; i++) {

        // Draw directional triangle
        drawArrow(
            answerX + padding + arrowSize,
            currentY + answerLineHeight / 2,
            directions[i]
        );

        // Draw answer text
        ctx.font = "16px Arial";
        ctx.fillStyle = "white";

        for (let j = 0; j < answerLines[i].length; j++) {

            ctx.fillText(
                answerLines[i][j],
                answerX + padding + arrowSpacing,
                currentY + j * answerLineHeight
            );
        }

        // Move to next answer
        currentY +=
            answerLines[i].length * answerLineHeight +
            answerGap;
    }

    ctx.restore();
}
function drawHealthBar() {

    const barWidth = 250;
    const barHeight = 18;
    const gap = 3;
    const bottomMargin = 20;

    // Center health bar at bottom of screen
    const x = (canvas.width - barWidth) / 2;
    const y = canvas.height - barHeight - bottomMargin;

    const maxHealth = mainPlayer.maxHealth;
    const health = Math.max(0, mainPlayer.health);

    const segmentWidth =
        (barWidth - gap * (maxHealth - 1)) / maxHealth;

    ctx.save();

    // Health bar transparency
    ctx.globalAlpha = 0.75;

    // Determine health bar color
    let healthColor = "#44b34b";

    if (health / maxHealth <= 0.2) {
        healthColor = "#dc4545";
    }
    else if (health / maxHealth <= 0.5) {
        healthColor = "#e5ab32";
    }

    // Draw individual health segments
    for (let i = 0; i < maxHealth; i++) {

        let segmentX = x + i * (segmentWidth + gap);

        // Empty or filled segment
        ctx.fillStyle =
            i < health ? healthColor : "#424742";

        ctx.fillRect(
            segmentX,
            y,
            segmentWidth,
            barHeight
        );

        // Segment border
        ctx.strokeStyle = "black";
        ctx.lineWidth = 1;

        ctx.strokeRect(
            segmentX,
            y,
            segmentWidth,
            barHeight
        );
    }

    ctx.restore();
}
// Draw a button with text
function drawButton(text, x, y, width, height) {

    ctx.save();

    // Button background
    ctx.fillStyle = "#354735";
    ctx.fillRect(x, y, width, height);

    // Button border
    ctx.strokeStyle = "#a0b49a";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, width, height);

    // Button text
    ctx.fillStyle = "white";
    ctx.font = "bold 24px Arial";

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillText(
        text,
        x + width / 2,
        y + height / 2
    );

    ctx.restore();
}

function buttonContains(mouseX, mouseY, x, y, width, height) {

    return (
        mouseX >= x &&
        mouseX <= x + width &&
        mouseY >= y &&
        mouseY <= y + height
    );
}


function drawStartScreen() {

    ctx.save();

    // ==========================================
    // BACKGROUND
    // ==========================================

    ctx.fillStyle = "#172219";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // ==========================================
    // GAME TITLE
    // ==========================================

    ctx.fillStyle = "#e3eadf";
    ctx.font = "bold 64px Arial";

    ctx.fillText(
        "TBS GAME",
        canvas.width / 2,
        80
    );

    ctx.fillStyle = "#a0b49a";
    ctx.font = "22px Arial";

    ctx.fillText(
        "Select your study topics",
        canvas.width / 2,
        150
    );

    // ==========================================
    // TOPIC SELECTION
    // ==========================================

    const topicButtons = getTopicButtons();

    for (let button of topicButtons) {

        drawTopicButton(button);

    }

    // ==========================================
    // QUESTION COUNT
    // ==========================================

    const playButton = getPlayButton();
    const questionCount = getSelectedQuestionCount();

    ctx.fillStyle = "#a0b49a";
    ctx.font = "18px Arial";

    ctx.fillText(
        `${questionCount} questions selected`,
        canvas.width / 2,
        playButton.y - 20
    );

    // ==========================================
    // PLAY BUTTON
    // ==========================================

    ctx.globalAlpha = questionCount > 0 ? 1 : 0.4;

    drawButton(
        "PLAY",
        playButton.x,
        playButton.y,
        playButton.width,
        playButton.height
    );

    ctx.globalAlpha = 1;

    // ==========================================
    // CONTROLS
    // ==========================================

    ctx.fillStyle = "#a0b49a";
    ctx.font = "18px Arial";

    ctx.fillText(
        "WASD - Movement",
        canvas.width / 2,
        canvas.height - 60
    );

    ctx.fillText(
        "Arrow Keys - Select Answer and Fire",
        canvas.width / 2,
        canvas.height - 30
    );

    ctx.restore();
}

function drawGameOver() {

    ctx.save();

    // Darken gameplay background
    ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Game over title
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillStyle = "#dc4545";
    ctx.font = "bold 64px Arial";

    ctx.fillText(
        "GAME OVER",
        canvas.width / 2,
        canvas.height / 2 - 110
    );

    // Play again button
    drawButton(
        "PLAY AGAIN",
        canvas.width / 2 - 120,
        canvas.height / 2 - 45,
        240,
        60
    );

    // Main menu button
    drawButton(
        "MAIN MENU",
        canvas.width / 2 - 120,
        canvas.height / 2 + 35,
        240,
        60
    );

    ctx.restore();
}




//------------------------------------------------------------------------------------------------------------------------

//------------------------------------------------------------------------------------------------------------------------





























//=========================================
//GAME OPERATION FUNCTIONS
//=========================================

// Update game
function update() {

    // Move player first
    updatePlayer();

    // Update existing animations
    mainPlayer.updateAnimation();

    // Update existing projectiles
    updateProjectiles();

    // Process firing input
    updatePlayerFiring();

    // Camera follows accepted player position
    updateCamera();
}

// Main game loop
function gameLoop() {

    if (gameState !== 1) {
        return;
    }


    /*
   // Display debugging information
   ctx.fillStyle = "white";
   ctx.font = "16px Arial";

   ctx.fillText(`Camera X: ${camera.x}`, 10, 20);
   ctx.fillText(`Camera Y: ${camera.y}`, 10, 40);

   ctx.fillText(`Player X: ${mainPlayer.x}`, 10, 60);
   ctx.fillText(`Player Y: ${mainPlayer.y}`, 10, 80);

   ctx.fillText(`Player Health: ${mainPlayer.health}`, 10, 100);

   // Player animation information
   ctx.fillText(`Direction: ${mainPlayer.direction}`, 10, 120);
   ctx.fillText(`Firing: ${mainPlayer.isFiring}`, 10, 140);
   ctx.fillText(`Fire Timer: ${mainPlayer.fireTimer}`, 10, 160);

   // Projectile debugging information
   ctx.fillText(`Projectiles: ${projectiles.length}`, 10, 180);

   // Firing cooldown information
   ctx.fillText(
       `Ready to Fire: ${!mainPlayer.isFiring}`,
       10,
       200
   );

   // Enemy debugging information
   ctx.fillText(`Enemies: ${enemies.length}`, 10, 220);

   */



    // ==========================================
    // UPDATE GAME
    // ==========================================

    update();

    if (!gameOver) {

        updateEnemies();
        spawnEnemies();
    }

    // ==========================================
    // DRAW GAME
    // ==========================================

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    mainPlayer.draw(ctx, camera.x, camera.y);

    drawEnemies();
    drawProjectiles();
    drawTerrain();

    // ==========================================
    // USER INTERFACE
    // ==========================================

    drawEnemyIndicators();
    drawHealthBar();
    drawQuestion();

    // ==========================================
    // GAME OVER
    // ==========================================

    if (gameOver) {

        gameState = 2;

        drawGameOver();

        return;
    }

    // Continue gameplay
    requestAnimationFrame(gameLoop);
}


function resetGame() {

    // Reset game state
    gameOver = false;

    // Reset player
    mainPlayer = new player(375, 275, 2, 10);

    // Reset camera
    camera.x = 0;
    camera.y = 0;

    // Clear existing entities
    enemies = [];
    projectiles = [];
    terrainFeatures = [];

    // Generate starting enemies


    // Reset enemy spawn timer
    nextEnemySpawn = 0;

    // Reset keyboard input
    keys = {};
    fireRequested = false;
    requestedAnswerKey = null;

    // Generate new terrain
    generateTerrain();

    // Reset camera position
    updateCamera();

    // Select starting question
    currentQuestion = question.getRandomQuestion();
}


//Reset game and start the main loop
async function startGame() {

    if (
        !assetsReady ||
        gameState === 1 ||
        getSelectedQuestionCount() === 0
    ) {
        return;
    }

    // Prevent duplicate starts while loading
    assetsReady = false;

    try {

        // ==========================================
        // BUILD SELECTED QUESTION DATA
        // ==========================================

        questionData = Array.from(selectedTopics)
            .map(topic => questionTopics[topic].trim())
            .join("\n\n");

        // Clear previously loaded questions
        question.questions = [];

        // Load selected questions
        await question.loadQuestions();

        // Verify questions were loaded
        if (question.questions.length === 0) {

            throw new Error("No questions were loaded.");
        }

        // Debugging information
        console.log(
            "Selected topics:",
            Array.from(selectedTopics)
        );

        console.log(
            "Questions loaded:",
            question.questions.length
        );

        // ==========================================
        // START GAME
        // ==========================================

        resetGame();

        gameState = 1;

        requestAnimationFrame(gameLoop);

    }
    catch (error) {

        console.error(error);

    }
    finally {

        assetsReady = true;

    }
}


// Initialize game
async function initializeGame() {

    // Load tree sprite
    const image = terrainfeature.loadImage("tree");

    if (image && !image.complete) {

        await new Promise(resolve => {

            image.addEventListener(
                "load",
                resolve,
                { once: true }
            );

            image.addEventListener(
                "error",
                resolve,
                { once: true }
            );
        });
    }

    assetsReady = true;

    // Display start screen
    gameState = 0;

    drawStartScreen();
}


initializeGame().catch(error => {
    console.error(error);
});
