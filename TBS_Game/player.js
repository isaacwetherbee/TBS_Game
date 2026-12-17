class player {

    // Shared image cache
    static images = {};

    constructor(x, y, speed = 2, health = 10) {


        // Firing angle and directional sprite
        // Firing angle and directional sprite
        this.firingAngle = 0;
        this.firingSprite = null;

        // Absolute world coordinates
        this.x = x;
        this.y = y;

        // Relative screen coordinates
        this.relativeX = x;
        this.relativeY = y;

        // Player hitbox dimensions
        this.width = 50;
        this.height = 70;

        // Player sprite dimensions
        this.spriteHeight = 80;

        // Hitbox visualization
        this.showHitbox = false;

        // Movement speed
        this.speed = speed;

        // Player health
        this.maxHealth = health;
        this.health = health;

        // Facing direction
        this.direction = "forward";

        // Animation state
        this.isMoving = false;
        this.frameIndex = 0;
        this.frameTimer = 0;
        this.frameDelay = 10; // bigger = slower animation

        // Firing state
        this.isFiring = false;
        this.fireTimer = 0;
        this.fireDuration = 50; // how long the firing sprite stays active
        this.fireDirection = "forward";

        // Player hitbox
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
                forward: "FacingForward.png",
                back: "FacingBack.png",
                left: "FacingLeft.png",
                right: "FacingRight.png"
            },

            walk: {
                forward: [
                    "FF_Walk_One.png",
                    "FF_Walk_Two.png",
                    "FF_Walk_Three.png",
                    "FF_Walk_Four.png",
                    "FacingForward_Walk_Five.png"
                ],

                back: [
                    "FacingBack_Walk_One.png",
                    "FacingBack_Walk_Two.png",
                    "FacingBack_Walk_Three.png",
                    "FacingBack_Walk_Four.png",
                    "FacingBack_Walk_Five.png"
                ],

                left: [
                    "FacingLeft_Walk_One.png",
                    "FacingLeft_Walk_Two.png",
                    "FacingLeft_Walk_Three.png",
                    "FacingLeft_Walk_Four.png",
                    "FacingLeft.png"
                ],

                right: [
                    "FacingRight_Walk_One.png",
                    "FacingRight_Walk_Two.png",
                    "FacingRight_Walk_Three.png",
                    "FacingRight_Walk_Four.png",
                    "FacingRight.png"
                ]
            },

            fire: {
                forward: "PistolFire_FF.png",
                back: "PistolFire_FB.png",
                left: "PistolFire_FL.png",
                right: "PistolFire_FR.png"
            }
        };

        // Preload all sprites
        this.loadAllSprites();
    }

    // Load one image and cache it
    static loadImage(path) {

        if (player.images[path]) {
            return player.images[path];
        }

        const img = new Image();
        img.src = path;
        player.images[path] = img;

        return img;
    }

    // Load every sprite used by the player
    loadAllSprites() {

        // Load idle sprites
        for (const dir in this.sprites.idle) {
            player.loadImage(this.sprites.idle[dir]);
        }

        // Load walk sprites
        for (const dir in this.sprites.walk) {
            for (const path of this.sprites.walk[dir]) {
                player.loadImage(path);
            }
        }

        // Load fire sprites
        for (const dir in this.sprites.fire) {
            player.loadImage(this.sprites.fire[dir]);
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

    // Reduce player health
    takeDamage(amount) {

        this.health = Math.max(0, this.health - amount);
    }

    // Restore player health
    heal(amount) {

        this.health = Math.min(
            this.maxHealth,
            this.health + amount
        );
    }

    // Check if player is alive
    isAlive() {

        return this.health > 0;
    }

    // Start firing animation
    startFiring() {

        this.isFiring = true;
        this.fireTimer = this.fireDuration;

        // Standard firing direction
        this.fireDirection = this.direction;

        // Reset previous auto-aim information
        this.firingSprite = null;
        this.firingAngle = 0;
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
    updateFiringSprite(velocityX, velocityY) {

        // Ignore zero velocity
        if (velocityX === 0 && velocityY === 0) {
            return;
        }

        // Calculate firing angle in degrees
        let angle = Math.atan2(-velocityY, velocityX)
            * 180 / Math.PI;

        // Normalize angle between 0 and 360
        this.firingAngle = (angle + 360) % 360;

        // Determine firing sprite
        this.firingSprite = this.getFiringSprite(
            this.firingAngle
        );
    }
    // Advance animation
    updateAnimation() {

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

            const frames = this.sprites.walk[this.direction];

            this.frameIndex =
                (this.frameIndex + 1) % frames.length;
        }
    }
    getFiringSprite(angle) {

        // Normalize angle between 0 and 360
        angle = ((angle % 360) + 360) % 360;

        if (angle >= 315 || angle < 45) {
            return "FR";
        }

        if (angle < 135) {
            return "FB";
        }

        if (angle < 225) {
            return "FL";
        }

        return "FF";
    }
    // Get the current sprite image
    getCurrentSprite() {

        let path;

        // Firing animation takes priority
        if (this.isFiring) {

            // Default to standard firing direction
            let direction = this.fireDirection;

            // Determine auto-aim sprite direction
            switch (this.firingSprite) {

                case "FR":
                    direction = "right";
                    break;

                case "FB":
                    direction = "back";
                    break;

                case "FL":
                    direction = "left";
                    break;

                case "FF":
                    direction = "forward";
                    break;
            }

            path = this.sprites.fire[direction];

        } else if (this.isMoving) {

            path = this.sprites.walk[this.direction][this.frameIndex];

        } else {

            path = this.sprites.idle[this.direction];

        }

        return player.images[path];
    }

    // Draw player
    draw(ctx, cameraX, cameraY) {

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
            ctx.fillStyle = "lime";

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
}