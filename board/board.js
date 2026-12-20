const r = require("raylib");
const { AStar, DFS, BFS, Dijkstras } = require("../core/algorithms");
const {
    createMap,
    areEqual,
    isEmpty,
    isOutOfBounds,
} = require("../core/utils");

const WALL = 0;
const EMPTY = 1;

const BUTTON_TYPES = {
    OPTION: "OPTION",
    ALGORITHM: "ALGORITHM",
};

const BUTTON_MODES = {
    [BUTTON_TYPES.OPTION]: {
        CURRENT: "START",
        START: "START",
        END: "END",
        WALL: "WALL",
        RESTART: "RESTART",
    },
    [BUTTON_TYPES.ALGORITHM]: {
        CURRENT: "NONE",
        A_STAR: "A_STAR",
        DFS: "DFS",
        BFS: "BFS",
        DIJKSTRAS: "DIJKSTRAS",
    },
};

const ALGORITHMS = {
    [BUTTON_MODES.ALGORITHM.A_STAR]: AStar,
    [BUTTON_MODES.ALGORITHM.DFS]: DFS,
    [BUTTON_MODES.ALGORITHM.BFS]: BFS,
    [BUTTON_MODES.ALGORITHM.DIJKSTRAS]: Dijkstras,
};

const COLORS = {
    [BUTTON_TYPES.ALGORITHM]: {
        CURRENT: r.RED,
        OTHER: r.GREEN,
    },
    [BUTTON_TYPES.OPTION]: {
        CURRENT: r.ORANGE,
        OTHER: r.BLUE,
    },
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

    if (selectedButton.text === BUTTON_MODES.OPTION.RESTART) {
        selectedButton.action();
        return;
    }
    BUTTON_MODES[selectedButton.type].CURRENT = selectedButton.text;

    if (selectedButton.type === BUTTON_TYPES.ALGORITHM) {
        buttons[BUTTON_MODES.ALGORITHM.CURRENT].action();
    }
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
        for (let x = 0; x < map[y].length; x++) {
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
        [BUTTON_MODES.OPTION.START]: {
            x: baseX,
            y: baseY,
            width: buttonWidth,
            height: buttonHeight,
            text: BUTTON_MODES.OPTION.START,
            type: BUTTON_TYPES.OPTION,
            action: function (x, y) {
                if (map[y][x] === WALL || areEqual({ x, y }, end)) return;
                clearBoardExceptWalls(map);
                start.x = x;
                start.y = y;
            },
        },
        [BUTTON_MODES.OPTION.END]: {
            x: 2 * baseX + buttonWidth,
            y: baseY,
            width: buttonWidth,
            height: buttonHeight,
            text: BUTTON_MODES.OPTION.END,
            type: BUTTON_TYPES.OPTION,
            action: function (x, y) {
                if (map[y][x] === WALL || areEqual({ x, y }, start)) return;
                clearBoardExceptWalls(map);
                end.x = x;
                end.y = y;
            },
        },
        [BUTTON_MODES.OPTION.WALL]: {
            x: 3 * baseX + 2 * buttonWidth,
            y: baseY,
            width: buttonWidth,
            height: buttonHeight,
            text: BUTTON_MODES.OPTION.WALL,
            type: BUTTON_TYPES.OPTION,
            action: function (x, y) {
                if (areEqual(start, { x, y }) || areEqual(end, { x, y }))
                    return;
                clearBoardExceptWalls(map);
                map[y][x] = map[y][x] !== WALL ? WALL : EMPTY;
            },
        },
        [BUTTON_MODES.OPTION.RESTART]: {
            x: 4 * baseX + 3 * buttonWidth,
            y: baseY,
            width: buttonWidth,
            height: buttonHeight,
            text: BUTTON_MODES.OPTION.RESTART,
            type: BUTTON_TYPES.OPTION,
            action: function () {
                start.x = -1;
                start.y = -1;
                end.x = -1;
                end.y = -1;
                map.forEach((x) => x.fill(EMPTY));
            },
        },
        [BUTTON_MODES.ALGORITHM.DFS]: {
            x: baseX,
            y: baseY + buttonHeight + padding,
            width: buttonWidth,
            height: buttonHeight,
            text: BUTTON_MODES.ALGORITHM.DFS,
            type: BUTTON_TYPES.ALGORITHM,
            action: function () {
                BUTTON_MODES.ALGORITHM.CURRENT = BUTTON_MODES.ALGORITHM.DFS;
                clearBoardExceptWalls(map);
                ALGORITHMS[BUTTON_MODES.ALGORITHM.CURRENT](board);
            },
        },
        [BUTTON_MODES.ALGORITHM.A_STAR]: {
            x: 2 * baseX + buttonWidth,
            y: baseY + buttonHeight + padding,
            width: buttonWidth,
            height: buttonHeight,
            text: BUTTON_MODES.ALGORITHM.A_STAR,
            type: BUTTON_TYPES.ALGORITHM,
            action: function () {
                BUTTON_MODES.ALGORITHM.CURRENT = BUTTON_MODES.ALGORITHM.A_STAR;
                clearBoardExceptWalls(map);
                ALGORITHMS[BUTTON_MODES.ALGORITHM.CURRENT](board);
            },
        },
        [BUTTON_MODES.ALGORITHM.BFS]: {
            x: 2 * baseX + 2 * buttonWidth + padding,
            y: baseY + buttonHeight + padding,
            width: buttonWidth,
            height: buttonHeight,
            text: BUTTON_MODES.ALGORITHM.BFS,
            type: BUTTON_TYPES.ALGORITHM,
            action: function () {
                BUTTON_MODES.ALGORITHM.CURRENT = BUTTON_MODES.ALGORITHM.BFS;
                clearBoardExceptWalls(map);
                ALGORITHMS[BUTTON_MODES.ALGORITHM.CURRENT](board);
            },
        },
        [BUTTON_MODES.ALGORITHM.DIJKSTRAS]: {
            x: 2 * baseX + 3 * buttonWidth + 2 * padding,
            y: baseY + buttonHeight + padding,
            width: buttonWidth,
            height: buttonHeight,
            text: BUTTON_MODES.ALGORITHM.DIJKSTRAS,
            type: BUTTON_TYPES.ALGORITHM,
            action: function () {
                BUTTON_MODES.ALGORITHM.CURRENT =
                    BUTTON_MODES.ALGORITHM.DIJKSTRAS;
                clearBoardExceptWalls(map);
                ALGORITHMS[BUTTON_MODES.ALGORITHM.CURRENT](board);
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

        const color =
            BUTTON_MODES[button.type].CURRENT === button.text
                ? COLORS[button.type].CURRENT
                : COLORS[button.type].OTHER;

        r.DrawRectangleRec(button, color);
        r.DrawText(text, textX, textY, fontSize, r.WHITE);
    });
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
    const { cellSize, padding, width, height, buttons } = board;

    if (!r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT)) return;
    const mouseX = r.GetMouseX();
    const mouseY = r.GetMouseY();
    const spacing = cellSize + 1;

    const x = Math.floor((mouseX - padding) / spacing);
    const y = Math.floor((mouseY - padding) / spacing);

    if (isOutOfBounds(width, height, { x, y })) return;

    buttons[BUTTON_MODES.OPTION.CURRENT].action(x, y);
    ALGORITHMS[BUTTON_MODES.ALGORITHM.CURRENT]?.(board);
};

const create = function ({ width, height, cellSize, padding }) {
    const board = {
        width,
        height,
        cellSize,
        padding,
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
        draw: function () {
            drawBoard(this);
            drawButtons(this.buttons);
        },
        update: function () {
            handleOptionSelection(this);
            handleBoardClick(this);
        },
    };
};

module.exports = {
    create,
};
