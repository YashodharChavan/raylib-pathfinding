const r = require("raylib");
const { calcScreenDimensions } = require("./core/utils");
const { create } = require("./board/board");

const setup = function () {
    const config = {
        height: 20,
        width: 20,
        cellSize: 20,
        padding: 10,
    };
    const board = create(config);
    const screen = calcScreenDimensions(config);

    r.SetTraceLogLevel(r.LOG_NONE);
    r.InitWindow(screen.width, screen.height, "A* Pathfinding");
    r.SetTargetFPS(60);

    return board;
};

const isRunning = function () {
    return !r.WindowShouldClose();
};

const draw = function (board) {
    r.BeginDrawing();
    r.ClearBackground(r.GRAY);

    board.draw();

    r.EndDrawing();
};

const update = function (board) {
    board.update(board);
};

const tearDown = function () {
    r.CloseWindow();
};

module.exports = {
    setup,
    isRunning,
    draw,
    update,
    tearDown,
};
