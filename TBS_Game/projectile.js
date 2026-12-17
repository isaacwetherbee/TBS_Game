class projectile {

    // Projectile type configurations
    static types = {

        bullet: {
            speed: 12,
            damage: 10,
            width: 6,
            height: 6,
            lifetime: 120,
            color: "yellow"
        }

        // Additional projectile types will go here

    };

    constructor(x, y, direction, sender, type = "bullet") {

        // Validate projectile type
        const config = projectile.types[type];

        if (!config) {
            throw new Error("Unknown projectile type: " + type);
        }

        // Absolute world coordinates
        this.x = x;
        this.y = y;

        // Relative screen coordinates
        this.relativeX = x;
        this.relativeY = y;

        // Projectile type
        this.type = type;

        // Entity that created the projectile
        this.sender = sender;

        // Direction of travel
        this.direction = direction;

        // Projectile properties
        this.speed = config.speed;
        this.damage = config.damage;

        this.width = config.width;
        this.height = config.height;

        this.color = config.color;

        // Lifetime
        this.lifetime = config.lifetime;
        this.age = 0;

        // Projectile state
        this.active = true;

        // Hitbox visualization
        this.showHitbox = false;

        // Velocity components
        this.velocityX = 0;
        this.velocityY = 0;

        // Projectile hitbox
        this.hitbox = new hitbox(
            this.x,
            this.y,
            this.width,
            this.height,
            0,
            0
        );

        // Auto-targeting direction
        this.aimX = null;
        this.aimY = null;

        // Initialize velocity
        this.updateVelocity();
    }

    // Calculate velocity based on direction
    updateVelocity() {

        this.velocityX = 0;
        this.velocityY = 0;

        switch (this.direction) {

            case "forward":
                this.velocityY = this.speed;
                break;

            case "back":
                this.velocityY = -this.speed;
                break;

            case "left":
                this.velocityX = -this.speed;
                break;

            case "right":
                this.velocityX = this.speed;
                break;

            default:
                throw new Error(
                    "Unknown projectile direction: " + this.direction
                );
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

    // Update projectile
    update() {

        if (!this.active) {
            return;
        }

        // ==========================================
        // AUTO-TARGETING
        // ==========================================

        if (this.aimX != null && this.aimY != null) {

            // Preserve original projectile speed
            const speed = Math.hypot(
                this.velocityX,
                this.velocityY
            );

            // Adjust velocity toward target
            this.velocityX = this.aimX * speed;
            this.velocityY = this.aimY * speed;

            // Only adjust trajectory once
            this.aimX = null;
            this.aimY = null;
        }

        // ==========================================
        // PROJECTILE MOVEMENT
        // ==========================================

        this.updatePosition(
            this.x + this.velocityX,
            this.y + this.velocityY
        );

        // Increase projectile age
        this.age++;

        // Check projectile lifetime
        if (this.age >= this.lifetime) {

            this.destroy();

        }
    }
    // Check collision with another entity
    checkCollision(entity) {

        if (!this.active) {
            return false;
        }

        // Prevent collision with the sender
        if (entity === this.sender) {
            return false;
        }

        // Check that entity has a hitbox
        if (!entity || !entity.hitbox) {
            return false;
        }

        return this.hitbox.intersects(entity.hitbox);
    }

    // Handle projectile impact
    onImpact(entity) {

        if (!this.checkCollision(entity)) {
            return false;
        }

        // Apply damage if entity supports it
        if (typeof entity.takeDamage === "function") {

            entity.takeDamage(this.damage);

        }

        // Destroy projectile after impact
        this.destroy();

        return true;
    }

    // Deactivate projectile
    destroy() {

        this.active = false;
    }

    // Draw projectile
    draw(ctx, cameraX, cameraY) {

        if (!this.active) {
            return;
        }

        // Update relative coordinates
        this.updateRelativePosition(cameraX, cameraY);

        ctx.save();

        // Draw projectile
        ctx.fillStyle = this.color;

        ctx.fillRect(
            this.relativeX,
            this.relativeY,
            this.width,
            this.height
        );

        ctx.restore();

        // Draw hitbox for debugging
        if (this.showHitbox) {

            this.hitbox.draw(ctx, cameraX, cameraY);

        }
    }
}