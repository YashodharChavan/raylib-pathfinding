const r = require("raylib");
const { generateCityGrid, getPath } = require("./test");

const setup = function () {
    const world = {
        screen: {
            width: 900,
            height: 900,
        },
        config: {
            depth: 6,
            cellSize: 6,
            selectedCells: {},
            palette: {
                0: r.GREEN,
                1: r.GRAY,
                2: r.RED,
            },
            shouldSelectPath: true,
            path: [],
        },
    };

    world.config.cityGrid = generateCityGrid(world.screen, world.config);

    r.SetTraceLogLevel(r.LOG_NONE);
    r.InitWindow(world.screen.width, world.screen.height, "TITLE");
    r.SetTargetFPS(60);

    return world;
};

const drawCity = ({ cityGrid, cellSize, palette }) => {
    for (let y = 0; y < cityGrid.length; y++) {
        for (let x = 0; x < cityGrid[y].length; x++) {
            const posX = x * cellSize;
            const posY = y * cellSize;

            const color = palette[cityGrid[y][x]];
            r.DrawRectangle(posX, posY, cellSize, cellSize, color);
        }
    }
};

const highlightPath = (config) => {
    const { path, cellSize } = config;

    path.forEach((coordinate) => {
        const rect = {
            x: coordinate.x * cellSize,
            y: coordinate.y * cellSize,
            width: cellSize,
            height: cellSize,
        };

        r.DrawRectangleRec(rect, r.RED);
    });
};

const isRunning = function () {
    return !r.WindowShouldClose();
};

const draw = function (world) {
    r.BeginDrawing();
    r.ClearBackground(r.DARKGRAY);

    drawCity(world.config);
    highlightPath(world.config);

    r.EndDrawing();
};

const update = function (world) {
    const config = world.config;
    const { cityGrid, selectedCells, cellSize } = config;

    if (!r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT)) return;

    const x = Math.floor(r.GetMouseX() / cellSize);
    const y = Math.floor(r.GetMouseY() / cellSize);

    if (y < 0 || y >= cityGrid.length || x < 0 || x >= cityGrid[0].length)
        return;

    if (cityGrid[y][x] !== 1) {
        delete selectedCells.src;
        delete selectedCells.dest;
        config.path.length = 0;
        return;
    }

    const hasSrc = "src" in selectedCells;
    if (!hasSrc) {
        selectedCells.src = { x, y };
        return;
    }

    selectedCells.dest = { x, y };
    console.log("PATH FINDING");
    config.path = getPath(cityGrid, selectedCells);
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
