
const r = require("raylib");
const { createMap, AStar } = require("./astar");

const WALL = 0;
const EMPTY = 1;

const MODES = {
    WALL: "wall",
    START: "start",
    END: "end",
};

const getScreen = (board) => {
    const { width, height, cellSize, padding } = board;

    return {
        width: width * (cellSize + 1) + 2 * padding,
        height: height * (cellSize + 1) + 2 * padding + 100,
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

            mode: MODES.WALL,
            status: "Ready",
            map: null,
        },
    };

    world.screen = getScreen(world.board);
    world.board.map = createMap(world.board);

    r.SetTraceLogLevel(r.LOG_NONE);
    r.InitWindow(world.screen.width, world.screen.height, "A* Pathfinding");
    r.SetTargetFPS(60);

    return world;
};

const isRunning = () => !r.WindowShouldClose();

const samePoint = (a, b) => {
    return a.x === b.x && a.y === b.y;
};

// ----------------------------------------
// MAP
// ----------------------------------------

const clearSearchResults = (board) => {
    const { map } = board;

    for (const row of map) {
        for (let x = 0; x < row.length; x++) {
            if (row[x] !== WALL) {
                row[x] = EMPTY;
            }
        }
    }
};

const resetBoard = (board) => {
    board.map = createMap(board);
    board.mode = MODES.WALL;
    board.status = "Board restarted";

    findPath(board);
};

const findPath = (board) => {
    const { start, end, map } = board;

    clearSearchResults(board);

    if (
        map[start.y][start.x] === WALL ||
        map[end.y][end.x] === WALL
    ) {
        board.status = "Start or end is blocked";
        return;
    }

    AStar(board);
    board.status = "Search complete";
};

// ----------------------------------------
// GRID COORDINATES
// ----------------------------------------

const getGridPosition = (board, mouseX, mouseY) => {
    const { cellSize, padding, width, height } = board;

    const spacing = cellSize + 1;

    const relativeX = mouseX - padding;
    const relativeY = mouseY - padding;

    const x = Math.floor(relativeX / spacing);
    const y = Math.floor(relativeY / spacing);

    if (
        x < 0 || x >= width ||
        y < 0 || y >= height ||
        relativeX % spacing >= cellSize ||
        relativeY % spacing >= cellSize
    ) {
        return null;
    }

    return { x, y };
};

// ----------------------------------------
// TOOLBAR
// ----------------------------------------

const getButtons = (board) => {
    const { padding, height, cellSize } = board;

    const buttonWidth = 96;
    const buttonHeight = 36;
    const gap = 6;

    const y = padding + height * (cellSize + 1) + 12;

    return [
        {
            label: "RESTART",
            mode: null,
            action: "restart",
            x: padding,
            y,
            width: buttonWidth,
            height: buttonHeight,
        },
        {
            label: "START",
            mode: MODES.START,
            action: "mode",
            x: padding + buttonWidth + gap,
            y,
            width: buttonWidth,
            height: buttonHeight,
        },
        {
            label: "END",
            mode: MODES.END,
            action: "mode",
            x: padding + (buttonWidth + gap) * 2,
            y,
            width: buttonWidth,
            height: buttonHeight,
        },
        {
            label: "WALL",
            mode: MODES.WALL,
            action: "mode",
            x: padding + (buttonWidth + gap) * 3,
            y,
            width: buttonWidth,
            height: buttonHeight,
        },
    ];
};

const isInside = (point, rect) => {
    return (
        point.x >= rect.x &&
        point.x <= rect.x + rect.width &&
        point.y >= rect.y &&
        point.y <= rect.y + rect.height
    );
};

const drawButton = (button, active) => {
    const background = active ? r.DARKBLUE : r.DARKGRAY;

    r.DrawRectangleRec(button, background);

    const textWidth = r.MeasureText(button.label, 14);

    r.DrawText(
        button.label,
        button.x + (button.width - textWidth) / 2,
        button.y + 11,
        14,
        r.RAYWHITE,
    );
};

const drawToolbar = (board) => {
    const buttons = getButtons(board);

    for (const button of buttons) {
        drawButton(
            button,
            button.mode !== null && board.mode === button.mode,
        );
    }

    r.DrawText(
        `MODE: ${board.mode.toUpperCase()}  |  ${board.status}`,
        board.padding,
        buttons[0].y + 48,
        14,
        r.RAYWHITE,
    );
};

const handleToolbarClick = (board, mouse) => {
    const buttons = getButtons(board);

    for (const button of buttons) {
        if (!isInside(mouse, button)) continue;

        if (button.action === "restart") {
            resetBoard(board);
            return true;
        }

        board.mode = button.mode;
        board.status = `Select ${button.mode.toUpperCase()}`;
        return true;
    }

    return false;
};

// ----------------------------------------
// DRAWING
// ----------------------------------------

const drawPoint = (point, board, color) => {
    const { cellSize, padding } = board;

    const position = {
        x: point.x * (cellSize + 1) + padding,
        y: point.y * (cellSize + 1) + padding,
    };

    r.DrawRectangleV(
        position,
        { x: cellSize, y: cellSize },
        color,
    );
};

const drawBoard = (board) => {
    const {
        width,
        height,
        cellSize,
        padding,
        map,
        palette,
        start,
        end,
    } = board;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const rect = {
                x: x * (cellSize + 1) + padding,
                y: y * (cellSize + 1) + padding,
                width: cellSize,
                height: cellSize,
            };

            r.DrawRectangleRec(rect, palette[map[y][x]]);
        }
    }

    drawPoint(start, board, r.DARKGREEN);
    drawPoint(end, board, r.ORANGE);
};

const draw = (world) => {
    r.BeginDrawing();
    r.ClearBackground(r.BLUE);

    drawBoard(world.board);
    drawToolbar(world.board);

    r.EndDrawing();
};

// ----------------------------------------
// INPUT
// ----------------------------------------

const handleGridClick = (board, point) => {
    if (!point) return;

    const { map, start, end, mode } = board;
    const { x, y } = point;

    if (map[y][x] === WALL) {
        if (mode !== MODES.WALL) {
            board.status = "Cannot place a point on a wall";
            return;
        }
    }

    clearSearchResults(board);

    if (mode === MODES.START) {
        if (samePoint(point, end)) {
            board.status = "Start and end cannot overlap";
            return;
        }

        board.start = point;
    }

    else if (mode === MODES.END) {
        if (samePoint(point, start)) {
            board.status = "Start and end cannot overlap";
            return;
        }

        board.end = point;
    }

    else if (mode === MODES.WALL) {
        if (samePoint(point, start) || samePoint(point, end)) {
            board.status = "Cannot place a wall on a point";
            return;
        }

        map[y][x] = map[y][x] === WALL ? EMPTY : WALL;
    }

    findPath(board);
};

const update = (world) => {
    const board = world.board;

    if (!r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT)) return;

    const mouse = {
        x: r.GetMouseX(),
        y: r.GetMouseY(),
    };

    if (handleToolbarClick(board, mouse)) return;

    const point = getGridPosition(board, mouse.x, mouse.y);

    handleGridClick(board, point);
};

const tearDown = () => {
    r.CloseWindow();
};

module.exports = {
    setup,
    isRunning,
    draw,
    update,
    tearDown,
};
