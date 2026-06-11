"use strict";
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
let gravity = 0.6;
const frictionCoeff = 0.99;
// const colorPalette = ["#880d1e", "#dd2d4a", "#f26a8d", "#f49cbb", "#cbeef3"];
const colorPalette = [
    "#03045e",
    "#023e8a",
    "#0077b6",
    "#0096c7",
    "#00b4d8",
    "#48cae4",
    "#90e0ef",
    "#ade8f4",
    "#caf0f8",
];
canvas.height = window.innerHeight;
canvas.width = window.innerWidth;
const maxRadius = 30;
const TileSize = maxRadius * 2;
let Rows = Math.floor(canvas.height / TileSize) + 1;
let Cols = Math.floor(canvas.width / TileSize) + 1;
window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    Rows = Math.floor(canvas.height / TileSize) + 1;
    Cols = Math.floor(canvas.width / TileSize) + 1;
    init();
    initGrid();
});
window.addEventListener("click", () => {
    init();
    initGrid();
});
class Ball {
    center;
    velocity;
    radius;
    color;
    mass;
    //   public mass: number;
    constructor(center, velocity, radius, color, mass) {
        this.center = center;
        this.velocity = velocity;
        this.radius = radius;
        this.color = color;
        this.mass = mass;
        // this.mass = radius;
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.center.x, this.center.y, this.radius, 0, Math.PI * 2, false);
        ctx.fillStyle = this.color;
        ctx.stroke();
        ctx.fill();
    }
    applyGravity() {
        this.velocity.y += gravity;
    }
    applyBoundary() {
        if (this.center.x < this.radius) {
            this.center.x = this.radius;
            this.velocity.x *= -frictionCoeff;
        }
        else if (this.center.x + this.radius > canvas.width) {
            this.center.x = canvas.width - this.radius;
            this.velocity.x *= -frictionCoeff;
        }
        if (this.center.y < this.radius) {
            this.center.y = this.radius;
            this.velocity.y *= -frictionCoeff;
        }
        else if (this.center.y + this.radius > canvas.height) {
            this.center.y = canvas.height - this.radius;
            this.velocity.y *= -frictionCoeff;
        }
    }
    update() {
        this.center = add(this.center, this.velocity);
        this.applyBoundary();
        if (Math.abs(this.velocity.x) < 0.5)
            this.velocity.x = 0;
        if (Math.abs(this.velocity.y) < 0.5)
            this.velocity.y = 0;
        this.applyGravity();
    }
}
const add = (a, b) => {
    return { x: a.x + b.x, y: a.y + b.y };
};
const sub = (a, b) => {
    return { x: a.x - b.x, y: a.y - b.y };
};
const scalarMultiply = (a, v) => {
    return { x: v.x * a, y: v.y * a };
};
const magnitude = (v) => {
    return Math.sqrt(v.x ** 2 + v.y ** 2);
};
const normalize = (v) => {
    return { x: v.x / magnitude(v), y: v.y / magnitude(v) };
};
const distance = (a, b) => {
    return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
};
const dot = (a, b) => {
    return a.x * b.x + a.y * b.y;
};
let grid;
function initGrid() {
    grid = Array.from({ length: Rows }, () => Array.from({ length: Cols }, () => []));
    for (let i = 0; i < balls.length; ++i) {
        const c = Math.floor(balls[i].center.x / TileSize);
        const r = Math.floor(balls[i].center.y / TileSize);
        grid[r][c].push(balls[i]);
    }
}
function gridCollisions() {
    let collisionChecks = 0;
    for (let i = 0; i < Rows; ++i) {
        for (let j = 0; j < Cols; ++j) {
            let ballsArray = [];
            ballsArray = ballsArray.concat(grid[i][j]);
            // right
            if (j + 1 < Cols && grid[i][j + 1])
                ballsArray = ballsArray.concat(grid[i][j + 1]);
            // down
            if (i + 1 < Rows && grid[i + 1][j])
                ballsArray = ballsArray.concat(grid[i + 1][j]);
            //bottom right
            if (i + 1 < Rows && j + 1 < Cols && grid[i + 1][j + 1])
                ballsArray = ballsArray.concat(grid[i + 1][j + 1]);
            collisionChecks = checkCollision(ballsArray, collisionChecks);
        }
    }
    // console.log("collision checks ", collisionChecks);
}
let balls = [];
function init() {
    balls = [];
    for (let i = 0; i < 100; ++i) {
        const radius = getRandomInt(5, maxRadius);
        let center = {
            x: getRandomInt(radius, innerWidth),
            y: getRandomInt(radius, innerHeight),
        };
        let velocity = {
            x: getRandomNum(-2, 2),
            y: getRandomNum(-2, 2),
        };
        let color = colorPalette[getRandomInt(0, colorPalette.length - 1)];
        balls.push(new Ball(center, velocity, radius, color, radius));
    }
}
const clamp = (x, min, max) => {
    return Math.min(Math.max(x, min), max);
};
const getRandomInt = (min, max) => {
    return Math.floor(Math.random() * (max - min + 1) + min);
};
const getRandomNum = (min, max) => {
    return Math.random() * (max - min) + min;
};
init();
function checkCollision(ballsArray, collisionChecks) {
    for (let i = 0; i < ballsArray.length; ++i) {
        for (let j = i + 1; j < ballsArray.length; ++j) {
            ++collisionChecks;
            let dist = ballsArray[i].radius + ballsArray[j].radius;
            let voc_dash = normalize(sub(ballsArray[j].center, ballsArray[i].center));
            let u1Para_dash = scalarMultiply(dot(voc_dash, ballsArray[j].velocity), voc_dash);
            let u0Para_dash = scalarMultiply(dot(voc_dash, ballsArray[i].velocity), voc_dash);
            if (distance(ballsArray[i].center, ballsArray[j].center) < dist &&
                dot(sub(u1Para_dash, u0Para_dash), voc_dash) < 0) {
                let overlap = dist - distance(ballsArray[i].center, ballsArray[j].center);
                let d = scalarMultiply(overlap / 2, normalize(sub(ballsArray[j].center, ballsArray[i].center)));
                ballsArray[i].center = sub(ballsArray[i].center, d);
                ballsArray[j].center = add(ballsArray[j].center, d);
                let voc = normalize(sub(ballsArray[j].center, ballsArray[i].center));
                let n = normalize({ x: voc.y, y: -voc.x });
                let v1Perpend = scalarMultiply(dot(n, ballsArray[j].velocity), n);
                let u1Para = scalarMultiply(dot(voc, ballsArray[j].velocity), voc);
                let v0Perpend = scalarMultiply(dot(n, ballsArray[i].velocity), n);
                let u0Para = scalarMultiply(dot(voc, ballsArray[i].velocity), voc);
                let mass1 = ballsArray[j].mass;
                let mass0 = ballsArray[i].mass;
                let totalMass = mass0 + mass1;
                let v1Para = add(scalarMultiply((mass1 - mass0) / totalMass, u1Para), scalarMultiply((2 * mass0) / totalMass, u0Para));
                let v0Para = add(scalarMultiply((mass0 - mass1) / totalMass, u0Para), scalarMultiply((2 * mass1) / totalMass, u1Para));
                ballsArray[i].velocity = add(scalarMultiply(frictionCoeff, v0Para), v0Perpend);
                ballsArray[j].velocity = add(scalarMultiply(frictionCoeff, v1Para), v1Perpend);
            }
        }
    }
    return collisionChecks;
}
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const ball of balls) {
        ball.update();
    }
    for (let i = 0; i < 10; ++i) {
        initGrid();
        gridCollisions();
    }
    for (const ball of balls) {
        ball.draw();
        // console.log(ball.velocity);
    }
    requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
