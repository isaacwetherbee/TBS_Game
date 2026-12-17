class terrainfeature {

    // Terrain type configurations
    static types = {
        tree: {
            image: "Lush Pixel Art Tree Sprite.png",
            defaultScale: 0.1,
            aspectRatio: 1,
            color: "darkgreen",

            hitbox: {
                width: 0.20,
                height: 0.15,
                offsetX: 0.40,
                offsetY: 0.80
            }
        },

        rock: {
            image: null,
            defaultScale: 1,
            aspectRatio: 1.2,
            color: "gray",

            hitbox: {
                width: 0.80,
                height: 0.80,
                offsetX: 0.10,
                offsetY: 0.10
            }
        },

        bush: {
            image: null,
            defaultScale: 1,
            aspectRatio: 1.33,
            color: "forestgreen",

            hitbox: {
                width: 0.80,
                height: 0.60,
                offsetX: 0.10,
                offsetY: 0.30
            }
        }
    };

    // Shared image storage
    static images = {};

    // Enable or disable hitbox visualization
    static showHitboxes = false;

    constructor(x, y, scale = null, type = "tree") {

        // Absolute world coordinates
        this.x = x;
        this.y = y;

        // Terrain type
        this.type = type;

        // Get terrain configuration
        this.config = terrainfeature.types[type];

        if (!this.config) {
            throw new Error(`Unknown terrain type: ${type}`);
        }

        // Scale multiplier
        this.scale = scale ?? this.config.defaultScale;

        // Original image aspect ratio
        this.ratio = this.config.aspectRatio;

        // Load corresponding sprite
        this.image = terrainfeature.loadImage(type);

        // Create hitbox
        this.hitbox = new hitbox(
            this.x,
            this.y,
            0,
            0
        );

        // Initialize hitbox dimensions
        this.updateHitbox();

        // Recalculate hitbox when image finishes loading
        if (this.image && !this.image.complete) {

            this.image.addEventListener("load", () => {
                this.updateHitbox();
            }, { once: true });
        }
    }

    // Load and cache terrain images
    static loadImage(type) {

        const config = terrainfeature.types[type];

        if (!config || !config.image) {
            return null;
        }

        // Return existing image if already loaded
        if (terrainfeature.images[type]) {
            return terrainfeature.images[type];
        }

        // Create and cache image
        const image = new Image();
        image.src = config.image;

        terrainfeature.images[type] = image;

        return image;
    }

    // Get scaled sprite width
    get width() {

        if (
            this.image &&
            this.image.complete &&
            this.image.naturalWidth > 0
        ) {
            return this.image.naturalWidth * this.scale;
        }

        return 96 * this.scale;
    }

    // Get scaled sprite height
    get height() {

        if (
            this.image &&
            this.image.complete &&
            this.image.naturalWidth > 0
        ) {
            return this.image.naturalHeight * this.scale;
        }

        return this.width / this.ratio;
    }

    // Update hitbox position and dimensions
    updateHitbox() {

        const config = this.config.hitbox;

        // Update absolute coordinates
        this.hitbox.update(this.x, this.y);

        // Scale hitbox relative to sprite dimensions
        this.hitbox.width = this.width * config.width;
        this.hitbox.height = this.height * config.height;

        // Scale hitbox offsets
        this.hitbox.offsetX = this.width * config.offsetX;
        this.hitbox.offsetY = this.height * config.offsetY;
    }

    // Draw terrain feature
    draw(ctx, screenX, screenY) {

        const width = this.width;
        const height = this.height;

        // Draw sprite
        if (
            this.image &&
            this.image.complete &&
            this.image.naturalWidth > 0
        ) {

            // Automatically determine original ratio
            this.ratio =
                this.image.naturalWidth /
                this.image.naturalHeight;

            // Draw sprite without stretching
            ctx.drawImage(
                this.image,
                screenX,
                screenY,
                width,
                height
            );

        } else {

            // Draw placeholder
            ctx.fillStyle = this.config.color;

            ctx.fillRect(
                screenX,
                screenY,
                width,
                height
            );
        }

        // Keep hitbox synchronized
        this.updateHitbox();

        // Draw hitbox for debugging
        if (terrainfeature.showHitboxes) {

            const cameraX = this.x - screenX;
            const cameraY = this.y - screenY;

            this.hitbox.draw(ctx, cameraX, cameraY);
        }
    }
}