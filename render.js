const r = require("raylib");
const { createMap, AStar } = require("./astar");

const WALL = 0;
const EMPTY = 1;

const getScreen = (grid) => {
    const { width, height, cellSize, padding } = grid;

    return {
        width: width * (cellSize + 1) + 2 * padding,
        height: height * (cellSize + 6) + 2 * padding,
    };
};

const setup = function () {
    const world = {
        board: {
            height: 20,
            width: 20,
            cellSize: 20,
            padding: 10,
            palette: {
                0: r.BLACK,
                1: r.WHITE,
                2: r.GREEN,
                3: r.RED,
                4: r.PURPLE,
            },

            start: { x: 5, y: 5 },
            end: { x: 13, y: 18 },

            map: null,
            buttons: null,
        },
    };

    world.screen = getScreen(world.board);
    world.board.map = createMap(world.board);
    world.board.buttons = createButtons(world.board);

    r.SetTraceLogLevel(r.LOG_NONE);
    r.InitWindow(world.screen.width, world.screen.height, "A* Pathfinding");
    r.SetTargetFPS(60);

    return world;
};

const isRunning = function () {
    return !r.WindowShouldClose();
};

const drawPoint = (point, board, color) => {
    if (isEmpty(point)) return;

    const { cellSize, padding } = board;

    const size = {
        x: cellSize,
        y: cellSize,
    };
    const position = {
        x: point.x * (cellSize + 1) + padding,
        y: point.y * (cellSize + 1) + padding,
    };
    r.DrawRectangleV(position, size, color);
};

const createButtons = (board) => {
    const { padding, start, end, map, height, width, cellSize } = board;

    const buttonWidth = (width * (cellSize + 1) - 3 * padding) / 4;
    const buttonHeight = cellSize * 2;
    const baseX = padding;
    const baseY = height * (cellSize + 1) + 2 * padding;

    return [
        {
            x: baseX,
            y: baseY,
            width: buttonWidth,
            height: buttonHeight,
            text: "START",
            action: function (coordinate) {
                start.x = coordinate.x;
                start.y = coordinate.y;
            },
        },
        {
            x: 2 * baseX + buttonWidth,
            y: baseY,
            width: buttonWidth,
            height: buttonHeight,
            text: "END",
            action: function (coordinate) {
                end.x = coordinate.x;
                end.y = coordinate.y;
            },
        },
        {
            x: 3 * baseX + 2 * buttonWidth,
            y: baseY,
            width: buttonWidth,
            height: buttonHeight,
            text: "WALL",
            action: function (coordinate) {
                map[coordinate.y][coordinate.x] =
                    map[coordinate.y][coordinate.x] === EMPTY ? WALL : EMPTY;
            },
        },
        {
            x: 4 * baseX + 3 * buttonWidth,
            y: baseY,
            width: buttonWidth,
            height: buttonHeight,
            text: "RESTART",
            action: function () {
                start.x = -1;
                start.y = -1;
                end.x = -1;
                end.y = -1;
                map.forEach((x) => x.fill(0));
            },
        },
    ];
};

const drawBoard = (board) => {
    const { width, height, cellSize, padding, map, palette, start, end } =
        board;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const rect = {
                x: x * (cellSize + 1) + padding,
                y: y * (cellSize + 1) + padding,
                width: cellSize,
                height: cellSize,
            };
            const color = palette[map[y][x]];

            r.DrawRectangleRec(rect, color);
        }
    }

    drawPoint(start, board, r.DARKGREEN);
    drawPoint(end, board, r.ORANGE);
};

const drawButtons = (buttons) => {
    const fontSize = 18;

    buttons.forEach((button) => {
        const text = button.text;
        const dimensions = r.MeasureTextEx(
            r.GetFontDefault(),
            text,
            fontSize,
            0,
        );
        const textX = button.x + (button.width - dimensions.x) / 2;
        const textY = button.y + (button.height - dimensions.y) / 2;

        r.DrawRectangleRec(button, r.RED);
        r.DrawText(text, textX, textY, fontSize, r.WHITE);
    });
};

const draw = function (world) {
    r.BeginDrawing();
    r.ClearBackground(r.BLUE);

    drawBoard(world.board);
    drawButtons(world.board.buttons);

    r.EndDrawing();
};

const isEmpty = (object) => {
    return Object.keys(object).length === 0;
};

const update = function (world) {
    const { cellSize, padding, width, height, map, start, end } = world.board;
    if (r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT)) {
        const mouseX = r.GetMouseX();
        const mouseY = r.GetMouseY();
        const spacing = cellSize + 1;

        const x = Math.floor((mouseX - padding) / spacing);
        const y = Math.floor((mouseY - padding) / spacing);

        if (x < 0 || x >= width || y < 0 || y >= height) return;

        if (isEmpty(start)) {
            start.x = x;
            start.y = y;
            return;
        }

        if (isEmpty(end)) {
            end.x = x;
            end.y = y;
            world.board.shouldFindPath = true;
            return;
        }

        map[y][x] = map[y][x] ? 0 : 1;
        world.board.shouldFindPath = true;
    }

    if (!isEmpty(start) && !isEmpty(end) && world.board.shouldFindPath) {
        map.map((x) => x.fill(1));
        AStar(world.board);
        world.board.shouldFindPath = false;
    }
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
