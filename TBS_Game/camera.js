class Camera {
    constructor(width, height) {
        this.x = 0;
        this.y = 0;

        this.width = width;
        this.height = height;
    }

    follow(target) {
        this.x = target.x - this.width / 2;
        this.y = target.y - this.height / 2;
    }

    clamp(mapWidth, mapHeight) {
        this.x = Math.max(0, Math.min(mapWidth - this.width, this.x));
        this.y = Math.max(0, Math.min(mapHeight - this.height, this.y));
    }

    worldToScreen(object) {
        return {
            x: object.x - this.x,
            y: object.y - this.y
        };
    }
}