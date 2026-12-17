class hitbox {

    constructor(x, y, width, height, offsetX = 0, offsetY = 0) {

        // Absolute world coordinates
        this.x = x;
        this.y = y;

        // Hitbox dimensions
        this.width = width;
        this.height = height;

        // Offset relative to parent object
        this.offsetX = offsetX;
        this.offsetY = offsetY;

        this.active = true;
    }

    // Hitbox boundaries
    get left() {
        return this.x + this.offsetX;
    }

    get right() {
        return this.left + this.width;
    }

    get top() {
        return this.y + this.offsetY;
    }

    get bottom() {
        return this.top + this.height;
    }

    // Update absolute position
    update(x, y) {
        this.x = x;
        this.y = y;
    }

    // Check collision with another hitbox
    intersects(other) {

        if (!this.active || !other.active) {
            return false;
        }

        return (
            this.left < other.right &&
            this.right > other.left &&
            this.top < other.bottom &&
            this.bottom > other.top
        );
    }

    // Check whether a point is inside the hitbox
    containsPoint(x, y) {

        return (
            this.active &&
            x >= this.left &&
            x <= this.right &&
            y >= this.top &&
            y <= this.bottom
        );
    }

    // Draw hitbox for debugging
    draw(ctx, cameraX = 0, cameraY = 0) {

        if (!this.active) {
            return;
        }

        ctx.save();

        ctx.strokeStyle = "red";
        ctx.lineWidth = 2;

        ctx.strokeRect(
            this.left - cameraX,
            this.top - cameraY,
            this.width,
            this.height
        );

        ctx.restore();
    }
}
