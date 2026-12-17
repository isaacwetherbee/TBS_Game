class enemy {

    // Shared enemy image cache
    static images = {};

    constructor(x, y, speed = 1.5, health = 1) {

        // Enemy brain
        this.state = "wandering";

        // Detection and firing
        this.detectionRange = 400;
        this.firingRange = 250;
        this.aimTolerance = 15;

        // Firing cooldown
        this.fireCooldown = 180;
        this.fireTimer = 0;

        // Random movement
        this.wanderAngle = Math.random() * Math.PI * 2;
        this.wanderTimer = 0;

        // Terrain avoidance
        this.avoidAngle = 0;
        this.avoidTimer = 0;

        // Absolute world coordinates
        this.x = x;
        this.y = y;

        // Relative screen coordinates
        this.relativeX = x;
        this.relativeY = y;

        // Enemy hitbox dimensions
        this.width = 50;
        this.height = 70;

        // Enemy sprite dimensions
        this.spriteHeight = 80;

        // Hitbox visualization
        this.showHitbox = false;

        // Movement speed
        this.speed = speed;

        // Enemy health
        this.maxHealth = health;
        this.health = health;

        // Facing direction
        this.direction = "forward";

        // Animation state
        this.isMoving = false;
        this.frameIndex = 0;
        this.frameTimer = 0;
        this.frameDelay = 10;

        // Firing state
        this.isFiring = false;
        this.fireTimer = 0;
        this.fireDuration = 50;
        this.fireDirection = "forward";

        // Enemy hitbox
        this.hitbox = new hitbox(
            this.x,
            this.y,
            this.width,
            this.height,
            0,
            0
        );

        // Sprite filenames
        this.sprites = {

            idle: {
                forward: "Enemy_FF_Walk_One.png",
                back: "Enemy_FB_Walk_One.png",
                left: "Enemy_FL_Walk_One.png",
                right: "Enemy_FR_Walk_One.png"
            },

            walk: {
                forward: [
                    "Enemy_FF_Walk_One.png",
                    "Enemy_FF_Walk_Two.png",
                    "Enemy_FF_Walk_Three.png",
                    "Enemy_FF_Walk_Four.png",
                    "Enemy_FF_Walk_Five.png"
                ],

                back: [
                    "Enemy_FB_Walk_One.png",
                    "Enemy_FB_Walk_Two.png",
                    "Enemy_FB_Walk_Three.png",
                    "Enemy_FB_Walk_Four.png",
                    "Enemy_FB_Walk_Five.png"
                ],

                left: [
                    "Enemy_FL_Walk_One.png",
                    "Enemy_FL_Walk_Two.png",
                    "Enemy_FL_Walk_Three.png",
                    "Enemy_FL_Walk_Four.png",
                    "Enemy_FL_Walk_Five.png"
                ],

                right: [
                    "Enemy_FR_Walk_One.png",
                    "Enemy_FR_Walk_Two.png",
                    "Enemy_FR_Walk_Three.png",
                    "Enemy_FR_Walk_Four.png",
                    "Enemy_FR_Walk_Five.png"
                ]
            },

            fire: {
                forward: "Enemy_FF_Firing.png",
                back: "Enemy_FB_Firing.png",
                left: "Enemy_FL_Firing.png",
                right: "Enemy_FR_Firing.png"
            }
        };

        // Preload all sprites
        this.loadAllSprites();
    }

    // Load one image and cache it
    static loadImage(path) {

        if (enemy.images[path]) {
            return enemy.images[path];
        }

        const img = new Image();
        img.src = path;
        enemy.images[path] = img;

        return img;
    }

    // Load every sprite used by the enemy
    loadAllSprites() {

        // Load idle sprites
        for (const dir in this.sprites.idle) {

            enemy.loadImage(this.sprites.idle[dir]);

        }

        // Load walking sprites
        for (const dir in this.sprites.walk) {

            for (const path of this.sprites.walk[dir]) {

                enemy.loadImage(path);

            }
        }

        // Load firing sprites
        for (const dir in this.sprites.fire) {

            enemy.loadImage(this.sprites.fire[dir]);

        }
    }

    // Update absolute position
    updatePosition(x, y) {

        this.x = x;
        this.y = y;

        this.updateHitbox();
    }

    // Calculate relative screen coordinates
    updateRelativePosition(cameraX, cameraY) {

        this.relativeX = this.x - cameraX;
        this.relativeY = this.y - cameraY;
    }

    // Synchronize hitbox with absolute coordinates
    updateHitbox() {

        this.hitbox.update(this.x, this.y);
    }

    // Reduce enemy health
    takeDamage(amount) {

        this.health = Math.max(
            0,
            this.health - amount
        );
    }

    // Restore enemy health
    heal(amount) {

        this.health = Math.min(
            this.maxHealth,
            this.health + amount
        );
    }

    // Check if enemy is alive
    isAlive() {

        return this.health > 0;
    }

    // Start firing animation
    startFiring() {

        // Prevent firing during cooldown or after death
        if (this.isFiring || !this.isAlive()) {
            return false;
        }

        this.isFiring = true;
        this.fireTimer = this.fireDuration;
        this.fireDirection = this.direction;

        return true;
    }

    // Update facing direction and movement state
    updateMovementState(dx, dy) {

        this.isMoving = (dx !== 0 || dy !== 0);

        if (!this.isMoving) {
            return;
        }

        // Decide facing direction
        if (Math.abs(dx) > Math.abs(dy)) {

            if (dx > 0) {

                this.direction = "right";

            } else if (dx < 0) {

                this.direction = "left";

            }

        } else {

            if (dy > 0) {

                this.direction = "forward";

            } else if (dy < 0) {

                this.direction = "back";

            }
        }
    }

    // Advance animation
    updateAnimation() {

        // Do not animate dead enemies
        if (!this.isAlive()) {
            return;
        }

        // Update firing timer
        if (this.isFiring) {

            this.fireTimer--;

            if (this.fireTimer <= 0) {

                this.isFiring = false;
                this.fireTimer = 0;

            }
        }

        // Walking animation
        if (!this.isMoving) {

            this.frameIndex = 0;
            this.frameTimer = 0;

            return;
        }

        this.frameTimer++;

        if (this.frameTimer >= this.frameDelay) {

            this.frameTimer = 0;

            const frames =
                this.sprites.walk[this.direction];

            this.frameIndex =
                (this.frameIndex + 1) % frames.length;
        }
    }

    // Get the current sprite image
    getCurrentSprite() {

        let path;

        if (this.isFiring) {

            path = this.sprites.fire[this.fireDirection];

        } else if (this.isMoving) {

            path = this.sprites.walk[this.direction][this.frameIndex];

        } else {

            path = this.sprites.idle[this.direction];

        }

        return enemy.images[path];
    }

    // Draw enemy
    draw(ctx, cameraX, cameraY) {

        // Do not draw dead enemies
        if (!this.isAlive()) {
            return;
        }

        // Update relative coordinates
        this.updateRelativePosition(cameraX, cameraY);

        const sprite = this.getCurrentSprite();

        if (
            sprite &&
            sprite.complete &&
            sprite.naturalWidth > 0 &&
            sprite.naturalHeight > 0
        ) {

            // Calculate original sprite aspect ratio
            const ratio =
                sprite.naturalWidth / sprite.naturalHeight;

            // Calculate dimensions without stretching
            const drawHeight = this.spriteHeight;
            const drawWidth = drawHeight * ratio;

            // Center sprite horizontally over hitbox
            const drawX =
                this.relativeX + (this.width - drawWidth) / 2;

            // Align bottom of sprite with bottom of hitbox
            const drawY =
                this.relativeY + this.height - drawHeight;

            // Preserve original canvas settings
            ctx.save();

            // Preserve pixel art appearance
            ctx.imageSmoothingEnabled = false;

            // Draw sprite without stretching
            ctx.drawImage(
                sprite,
                drawX,
                drawY,
                drawWidth,
                drawHeight
            );

            ctx.restore();

        } else {

            // Fallback if image is not loaded yet
            ctx.fillStyle = "red";

            ctx.fillRect(
                this.relativeX,
                this.relativeY,
                this.width,
                this.height
            );
        }

        // Draw hitbox for debugging
        if (this.showHitbox) {

            this.hitbox.draw(ctx, cameraX, cameraY);

        }
    }
    update(playerPosition, terrainFeatures, enemies) {

        this.otherEnemies = enemies;

    // Rest of existing update function

        if (this.health <= 0) {
            return null;
        }

        // Update firing cooldown
        if (this.fireTimer > 0) {
            this.fireTimer--;
        }

        // Do not move during firing animation
        if (this.isFiring) {
            return null;
        }

        // Enemy center
        let enemyX = this.x + this.width / 2;
        let enemyY = this.y + this.height / 2;

        // Player center
        let playerX = playerPosition.x +
            (playerPosition.width ?? this.width) / 2;

        let playerY = playerPosition.y +
            (playerPosition.height ?? this.height) / 2;

        // Position of player relative to enemy
        let dx = playerX - enemyX;
        let dy = playerY - enemyY;

        let distance = Math.hypot(dx, dy);

        // ==========================================
        // WANDERING
        // ==========================================

        if (distance > this.detectionRange) {

            this.state = "wandering";

            this.wander(terrainFeatures);

            return null;
        }

        // ==========================================
        // CHASING
        // ==========================================

        if (distance > this.firingRange) {

            this.state = "chasing";

            this.moveWithAvoidance(dx, dy, terrainFeatures);

            return null;
        }

        // ==========================================
        // CHECK FIRING ALIGNMENT
        // ==========================================

        let firingDirection = null;

        // Horizontal shot
        if (Math.abs(dy) <= this.aimTolerance &&
            Math.abs(dx) >= Math.abs(dy)) {

            firingDirection = dx > 0 ? "right" : "left";
        }

        // Vertical shot
        else if (Math.abs(dx) <= this.aimTolerance) {

            firingDirection = dy > 0 ? "forward" : "back";
        }

        // ==========================================
        // FIRING
        // ==========================================

        if (firingDirection !== null &&
            this.hasClearShot(
                playerX,
                playerY,
                firingDirection,
                terrainFeatures
            )) {

            this.state = "firing";

            // Stop moving
            this.updateMovementState(0, 0);

            // Face player
            this.direction = firingDirection;

            // Check firing cooldown
            if (this.fireTimer <= 0) {

                if (this.startFiring()) {

                    this.fireTimer = this.fireCooldown;

                    return this.fireDirection;
                }
            }

            return null;
        }

        // ==========================================
        // ALIGNING WITH PLAYER
        // ==========================================

        this.state = "aligning";

        // Already aligned, but terrain blocks shot
        if (firingDirection !== null) {

            this.moveWithAvoidance(dx, dy, terrainFeatures);
        }

        // Align horizontally
        else if (Math.abs(dx) > Math.abs(dy)) {

            this.moveWithAvoidance(0, dy, terrainFeatures);
        }

        // Align vertically
        else {

            this.moveWithAvoidance(dx, 0, terrainFeatures);
        }

        return null;
    }

    wander(terrainFeatures) {

        if (this.wanderTimer <= 0) {

            // Choose a random direction
            this.wanderAngle = Math.random() * Math.PI * 2;

            // Maintain direction for 60 - 180 frames
            this.wanderTimer = 60 + Math.random() * 120;
        }

        this.wanderTimer--;

        let dx = Math.cos(this.wanderAngle);
        let dy = Math.sin(this.wanderAngle);

        this.moveWithAvoidance(dx, dy, terrainFeatures);
    }
    canMoveTo(x, y, terrainFeatures) {

        let collision = false;

        // Temporarily move the hitbox
        this.hitbox.update(x, y);

        // Check terrain collisions
        for (let feature of terrainFeatures) {

            if (feature.hitbox &&
                this.hitbox.intersects(feature.hitbox)) {

                collision = true;
                break;
            }
        }

        // Check enemy collisions
        if (!collision) {

            collision = this.intersectsOtherEnemy(this.hitbox);
        }

        // Restore original hitbox position
        this.updateHitbox();

        return !collision;
    }
    moveWithAvoidance(dx, dy, terrainFeatures) {

        if (Math.hypot(dx, dy) === 0) {

            this.updateMovementState(0, 0);
            return;
        }

        let desiredAngle = Math.atan2(dy, dx);

        // Continue an existing avoidance maneuver
        if (this.avoidTimer > 0) {

            this.avoidTimer--;

            if (this.tryMove(this.avoidAngle, terrainFeatures)) {
                return;
            }

            this.avoidTimer = 0;
        }

        // Attempt direct movement first
        if (this.tryMove(desiredAngle, terrainFeatures)) {
            return;
        }

        // Randomly prefer the left or right side
        let side = Math.random() < 0.5 ? -1 : 1;

        // Alternative movement angles
        let angles = [
            side * Math.PI / 4,
            -side * Math.PI / 4,
            side * Math.PI / 2,
            -side * Math.PI / 2,
            side * 3 * Math.PI / 4,
            -side * 3 * Math.PI / 4,
            Math.PI
        ];

        for (let offset of angles) {

            let newAngle = desiredAngle + offset;

            if (this.tryMove(newAngle, terrainFeatures)) {

                // Maintain this direction temporarily
                this.avoidAngle = newAngle;
                this.avoidTimer = 20;

                return;
            }
        }

        // No available direction
        this.updateMovementState(0, 0);
    }
    tryMove(angle, terrainFeatures) {

        let moveX = Math.cos(angle) * this.speed;
        let moveY = Math.sin(angle) * this.speed;

        let newX = this.x + moveX;
        let newY = this.y + moveY;

        if (this.canMoveTo(newX, newY, terrainFeatures)) {

            this.updatePosition(newX, newY);

            this.updateHitbox();

            this.updateMovementState(moveX, moveY);

            return true;
        }

        return false;
    }
    hasClearShot(playerX, playerY, direction, terrainFeatures) {

        let enemyX = this.x + this.width / 2;
        let enemyY = this.y + this.height / 2;

        let x;
        let y;
        let width;
        let height;

        // Horizontal shot
        if (direction === "left" || direction === "right") {

            x = Math.min(enemyX, playerX);
            y = enemyY - 1;

            width = Math.max(1, Math.abs(playerX - enemyX));
            height = 2;
        }

        // Vertical shot
        else {

            x = enemyX - 1;
            y = Math.min(enemyY, playerY);

            width = 2;
            height = Math.max(1, Math.abs(playerY - enemyY));
        }

        // Temporary hitbox representing the shot
        let shotHitbox = new hitbox(
            x,
            y,
            width,
            height,
            0,
            0
        );

        for (let feature of terrainFeatures) {

            if (feature.hitbox &&
                shotHitbox.intersects(feature.hitbox)) {

                return false;
            }
        }

        // Check if another enemy is blocking the shot
        return !this.intersectsOtherEnemy(shotHitbox);
    }
    intersectsOtherEnemy(testHitbox) {

        for (let e of this.otherEnemies ?? []) {

            // Ignore itself
            if (e === this) {
                continue;
            }

            // Ignore dead enemies
            if (e.health <= 0) {
                continue;
            }

            // Check for intersection
            if (e.hitbox &&
                testHitbox.intersects(e.hitbox)) {

                return true;
            }
        }

        return false;
    }
}