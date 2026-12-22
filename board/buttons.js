const r = require("raylib");

const {
    WALL,
    EMPTY,
    START,
    END,
    BUTTONS,
    BUTTON_TYPES,
    COLORS,
} = require("../core/constants");

const {
    clearBoardExceptWalls,
    areEqual,
    reassignEndpoints,
    setEndpoint,
} = require("../core/utils");

const buttonManager = (board) => {
    const { padding, height, width, cellSize } = board;

    const buttonWidth = (width * (cellSize + 1) - 3 * padding) / 4;
    const buttonHeight = cellSize * 2;
    const baseX = padding;
    const baseY = height * (cellSize + 1) + 2 * padding;

    const buttons = {};
    const selected = {
        [BUTTON_TYPES.OPTIONS]: null,
        [BUTTON_TYPES.ALGORITHMS]: null,
    };
    return {
        buttons,
        create: function (name, type, row, col, action) {
            buttons[name] = {
                x: baseX + col * (buttonWidth + padding),
                y: baseY + row * (buttonHeight + padding),
                width: buttonWidth,
                height: buttonHeight,
                text: name,
                selected: false,
                type,
                action,
            };
        },

        select: function (button) {
            if (selected[button.type]) {
                selected[button.type].selected = false;
            }
            selected[button.type] = button;
            button.selected = true;
        },

        getSelected: function (type) {
            return selected[type];
        },

        unselect: function (type) {
            if (!selected[type]) return;
            selected[type].selected = false;
            selected[type] = null;
        },
    };
};

const createOptionsButton = (board, create, unselect) => {
    const { start, end, map } = board;

    const OPTION_ACTIONS = {
        [BUTTONS.OPTIONS.START]: function (x, y) {
            setEndpoint(map, x, y, start, end, START);
        },
        [BUTTONS.OPTIONS.END]: function (x, y) {
            setEndpoint(map, x, y, end, start, END);
        },
        [BUTTONS.OPTIONS.WALL]: function (x, y) {
            if (areEqual(start, { x, y }) || areEqual(end, { x, y })) return;
            clearBoardExceptWalls(map);
            map[y][x] = map[y][x] !== WALL ? WALL : EMPTY;
        },
        [BUTTONS.OPTIONS.RESTART]: function () {
            start.isSet = false;
            end.isSet = false;
            map.forEach((row) => row.fill(EMPTY));
            unselect(BUTTON_TYPES.OPTIONS);
            unselect(BUTTON_TYPES.ALGORITHMS);
        },
    };

    Object.entries(OPTION_ACTIONS).forEach(([name, action], col) => {
        create(name, BUTTON_TYPES.OPTIONS, 0, col, action);
    });
};

const createAlgorithmsButton = (board, create, algorithms) => {
    const { map, start, end } = board;

    Object.entries(algorithms).forEach(([name, algorithm], col) => {
        create(name, BUTTON_TYPES.ALGORITHMS, 1, col, () => {
            BUTTONS.ALGORITHMS.CURRENT = name;
            clearBoardExceptWalls(map);
            algorithm(board);
            reassignEndpoints(map, start, end);
        });
    });
};

const initializeBoardButtons = (board, algorithms) => {
    const { buttons, create, select, getSelected, unselect } =
        buttonManager(board);

    createOptionsButton(board, create, unselect);
    createAlgorithmsButton(board, create, algorithms);

    return { buttons, select, getSelected };
};

const drawButtons = ({ buttons }) => {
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

        const color = button.selected
            ? COLORS[button.type].SELECTED
            : COLORS[button.type].OTHER;

        r.DrawRectangleRec(button, color);
        r.DrawText(text, textX, textY, fontSize, r.WHITE);
    });
};

module.exports = {
    initializeBoardButtons,
    drawButtons,
};
