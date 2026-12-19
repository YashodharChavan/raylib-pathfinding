const r = require("raylib");
const { AStar } = require("./core/astar");
const { createMap, areEqual, isEmpty } = require("./core/utils");

const WALL = 0;
const EMPTY = 1;

const MODES = {
    CURRENT_MODE: "START",
    START: "START",
    END: "END",
    WALL: "WALL",
    RESTART: "RESTART",
};

const handleOptionSelection = (board) => {
    if (!r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT)) return;

    const { buttons } = board;
    const mousePos = r.GetMousePosition();

    const selectedKey = Object.keys(buttons).find((key) =>
        r.CheckCollisionPointRec(mousePos, buttons[key]),
    );

    if (!selectedKey) return;
    const selectedButton = buttons[selectedKey];

    if (selectedButton.text === MODES.RESTART) {
        selectedButton.action();
        return;
    }

    MODES.CURRENT_MODE = selectedButton.text;
};

const drawPoint = (point, board, color) => {
    if (isEmpty(point) || point.x < 0 || point.y < 0) return;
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

const clearBoardExceptWalls = (map) => {
    for (let y = 0; y < map.length; y++) {
        for (let x = 0; x < map.length; x++) {
            if (map[y][x] === WALL) continue;
            map[y][x] = EMPTY;
        }
    }
};

const createButtons = (board) => {
    const { padding, start, end, map, height, width, cellSize } = board;

    const buttonWidth = (width * (cellSize + 1) - 3 * padding) / 4;
    const buttonHeight = cellSize * 2;
    const baseX = padding;
    const baseY = height * (cellSize + 1) + 2 * padding;

    return {
        [MODES.START]: {
            x: baseX,
            y: baseY,
            width: buttonWidth,
            height: buttonHeight,
            text: MODES.START,
            action: function (x, y) {
                if (map[y][x] === WALL || areEqual({ x, y }, end)) return;
                clearBoardExceptWalls(map);
                start.x = x;
                start.y = y;
            },
        },
        [MODES.END]: {
            x: 2 * baseX + buttonWidth,
            y: baseY,
            width: buttonWidth,
            height: buttonHeight,
            text: MODES.END,
            action: function (x, y) {
                if (map[y][x] === WALL || areEqual({ x, y }, start)) return;
                clearBoardExceptWalls(map);
                end.x = x;
                end.y = y;
            },
        },
        [MODES.WALL]: {
            x: 3 * baseX + 2 * buttonWidth,
            y: baseY,
            width: buttonWidth,
            height: buttonHeight,
            text: MODES.WALL,
            action: function (x, y) {
                if (areEqual(start, { x, y }) || areEqual(end, { x, y }))
                    return;
                clearBoardExceptWalls(map);
                map[y][x] = map[y][x] !== WALL ? WALL : EMPTY;
            },
        },
        [MODES.RESTART]: {
            x: 4 * baseX + 3 * buttonWidth,
            y: baseY,
            width: buttonWidth,
            height: buttonHeight,
            text: MODES.RESTART,
            action: function (x, y) {
                start.x = -1;
                start.y = -1;
                end.x = -1;
                end.y = -1;
                map.forEach((x) => x.fill(EMPTY));
            },
        },
    };
};

const drawButtons = (buttons) => {
    const fontSize = 18;

    Object.keys(buttons).forEach((key) => {
        const button = buttons[key];
        const text = button.text;
        const dimensions = r.MeasureTextEx(
            r.GetFontDefault(),
            text,
            fontSize,
            0,
        );
        const textX = button.x + (button.width - dimensions.x) / 2;
        const textY = button.y + (button.height - dimensions.y) / 2;

        r.DrawRectangleRec(button, r.BLUE);
        r.DrawText(text, textX, textY, fontSize, r.WHITE);
    });
};

const drawCurrentMode = (board) => {
    const { padding, height, cellSize } = board;
    const text = `CURRENT MODE: ${MODES.CURRENT_MODE}`;
    const fontSize = 18;
    const textX = padding;
    const textY = height * (cellSize + 4) + padding;

    r.DrawText(text, textX, textY, fontSize, r.WHITE);
};

const drawBoard = (board) => {
    const { cellSize, padding, map, palette, start, end } = board;

    for (let y = 0; y < board.height; y++) {
        for (let x = 0; x < board.width; x++) {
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

    drawPoint(start, board, palette.START);
    drawPoint(end, board, palette.END);
};

const handleBoardClick = (board) => {
    const { cellSize, padding, width, buttons } = board;

    if (!r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT)) return;
    const mouseX = r.GetMouseX();
    const mouseY = r.GetMouseY();
    const spacing = cellSize + 1;

    const x = Math.floor((mouseX - padding) / spacing);
    const y = Math.floor((mouseY - padding) / spacing);

    if (x < 0 || x >= width || y < 0 || y >= width) return;

    buttons[MODES.CURRENT_MODE].action(x, y);
    AStar(board);
};
const create = function () {
    const board = {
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
            START: r.DARKGREEN,
            END: r.GOLD,
        },

        start: { x: -1, y: -1 },
        end: { x: -1, y: -1 },

        map: null,
        buttons: null,
    };

    board.map = createMap(board);
    board.buttons = createButtons(board);

    return {
        ...board,

        draw: function (board) {
            r.BeginDrawing();
            r.ClearBackground(r.GRAY);

            drawBoard(board);
            drawButtons(board.buttons);
            drawCurrentMode(board);

            r.EndDrawing();
        },

        update: function (board) {
            handleOptionSelection(board);
            handleBoardClick(board);
        },
    };
};

module.exports = {
    create,
};
