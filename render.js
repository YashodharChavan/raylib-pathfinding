const r = require("raylib");
const { calcScreenDimensions } = require("./core/utils");
const { create } = require("./components/board");

const setup = function () {
    const config = {
        height: 30,
        width: 30,
        cellSize: 20,
        padding: 10,
    };
    const screen = calcScreenDimensions(config);

    r.SetTraceLogLevel(r.LOG_NONE);
    r.InitWindow(
        screen.width,
        screen.height,
        "PATHFINDING ALGORITHM VISUALIZATION",
    );
    r.SetTargetFPS(60);

    return create(config);
};

const isRunning = function () {
    return !r.WindowShouldClose();
};

const draw = function (board) {
    board.draw(board);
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
