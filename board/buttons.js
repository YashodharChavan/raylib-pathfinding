const r = require("raylib");

const {
    WALL,
    EMPTY,
    START,
    END,
    BUTTON_MODES,
    BUTTON_TYPES,
    COLORS,
} = require("../core/constants");

const {
    clearBoardExceptWalls,
    areEqual,
    reassignEndpoints,
    setEndpoint,
} = require("../core/utils");

const buttonCreator = (board) => {
    const { padding, height, width, cellSize } = board;

    const buttonWidth = (width * (cellSize + 1) - 3 * padding) / 4;
    const buttonHeight = cellSize * 2;
    const baseX = padding;
    const baseY = height * (cellSize + 1) + 2 * padding;

    const buttons = {};
    return {
        buttons,
        create: function (name, type, row, col, action) {
            buttons[name] = {
                x: baseX + col * (buttonWidth + padding),
                y: baseY + row * (buttonHeight + padding),
                width: buttonWidth,
                height: buttonHeight,
                text: name,
                type,
                action,
            };
        },
    };
};

const createOptionsButton = (board, creator) => {
    const { start, end, map } = board;

    const OPTION_ACTIONS = {
        [BUTTON_MODES.OPTION.START]: function (x, y) {
            setEndpoint(map, x, y, start, end, START);
        },
        [BUTTON_MODES.OPTION.END]: function (x, y) {
            setEndpoint(map, x, y, end, start, END);
        },
        [BUTTON_MODES.OPTION.WALL]: function (x, y) {
            if (areEqual(start, { x, y }) || areEqual(end, { x, y })) return;
            clearBoardExceptWalls(map);
            map[y][x] = map[y][x] !== WALL ? WALL : EMPTY;
        },
        [BUTTON_MODES.OPTION.RESTART]: function () {
            start.isSet = false;
            end.isSet = false;
            map.forEach((row) => row.fill(EMPTY));
        },
    };

    Object.entries(OPTION_ACTIONS).forEach(([name, action], col) => {
        creator(name, BUTTON_TYPES.OPTION, 0, col, action);
    });
};

const createAlgorithmsButton = (board, creator, ALGORITHMS) => {
    const { map, start, end } = board;

    Object.entries(ALGORITHMS).forEach(([name, algorithm], col) => {
        creator(name, BUTTON_TYPES.ALGORITHM, 1, col, () => {
            BUTTON_MODES.ALGORITHM.CURRENT = name;
            clearBoardExceptWalls(map);
            algorithm(board);
            reassignEndpoints(map, start, end);
        });
    });
};

const createButtons = (board, ALGORITHMS) => {
    const { buttons, create } = buttonCreator(board);

    createOptionsButton(board, create);
    createAlgorithmsButton(board, create, ALGORITHMS);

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

module.exports = {
    createButtons,
    drawButtons,
};
