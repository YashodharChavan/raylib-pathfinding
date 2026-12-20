const r = require("raylib");
const {
    createMap,
    areEqual,
    isEmpty,
    isOutOfBounds,
    clearBoardExceptWalls,
} = require("../core/utils");

const {
    WALL,
    EMPTY,
    BUTTON_TYPES,
    BUTTON_MODES,
    ALGORITHMS,
    COLORS,
} = require("../core/constants");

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

const drawLegend = (board) => {
    const { cellTypes, padding, width, cellSize, height } = board;

    const squareSize = 14;
    const fontSize = 14;
    const gap = 12;

    let x = padding;
    const y = height * (cellSize + 1) + 2 * padding - 22;

    Object.values(cellTypes).forEach(({ square, info }) => {
        r.DrawRectangle(x, y, squareSize, squareSize, square);

        const textWidth = r.MeasureText(info, fontSize);

        r.DrawText(info, x + squareSize + 5, y, fontSize, r.WHITE);

        x += squareSize + 5 + textWidth + gap;
    });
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

const createButtons = (board) => {
    const { padding, start, end, map, height, width, cellSize } = board;

    const buttonWidth = (width * (cellSize + 1) - 3 * padding) / 4;
    const buttonHeight = cellSize * 2;
    const baseX = padding;
    const baseY = height * (cellSize + 1) + 2 * padding;

    const buttons = {};

    const createButton = (name, type, row, col, action) => {
        buttons[name] = {
            x: baseX + col * (buttonWidth + padding),
            y: baseY + row * (buttonHeight + padding),
            width: buttonWidth,
            height: buttonHeight,
            text: name,
            type,
            action,
        };
    };

    const OPTION_ACTIONS = {
        [BUTTON_MODES.OPTION.START]: function (x, y) {
            if (map[y][x] === WALL || areEqual({ x, y }, end)) return;
            clearBoardExceptWalls(map);
            start.x = x;
            start.y = y;
        },
        [BUTTON_MODES.OPTION.END]: function (x, y) {
            if (map[y][x] === WALL || areEqual({ x, y }, start)) return;
            clearBoardExceptWalls(map);
            end.x = x;
            end.y = y;
        },
        [BUTTON_MODES.OPTION.WALL]: function (x, y) {
            if (areEqual(start, { x, y }) || areEqual(end, { x, y })) return;
            clearBoardExceptWalls(map);
            map[y][x] = map[y][x] !== WALL ? WALL : EMPTY;
        },
        [BUTTON_MODES.OPTION.RESTART]: function () {
            start.x = -1;
            start.y = -1;
            end.x = -1;
            end.y = -1;
            map.forEach((x) => x.fill(EMPTY));
        },
    };

    Object.entries(OPTION_ACTIONS).forEach(([name, action], col) => {
        createButton(name, BUTTON_TYPES.OPTION, 0, col, action);
    });

    Object.entries(ALGORITHMS).forEach(([name, algorithm], col) => {
        createButton(name, BUTTON_TYPES.ALGORITHM, 1, col, () => {
            BUTTON_MODES.ALGORITHM.CURRENT = name;
            clearBoardExceptWalls(map);
            algorithm(board);
        });
    });

    return buttons;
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

        cellTypes: {
            0: { square: r.BLACK, info: "Wall" },
            1: { square: r.WHITE, info: "Empty" },
            2: { square: r.GREEN, info: "Open" },
            3: { square: r.RED, info: "Closed" },
            4: { square: r.PURPLE, info: "Path" },
            START: { square: r.DARKGREEN, info: "Start" },
            END: { square: r.GOLD, info: "End" },
        },
    };

    board.map = createMap(board);
    board.buttons = createButtons(board);

    return {
        ...board,
        draw: function () {
            r.BeginDrawing();
            r.ClearBackground(COLORS.BGCOLOR);

            drawBoard(this);
            drawButtons(this.buttons);
            drawLegend(this)

            r.EndDrawing();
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
