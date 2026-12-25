const r = require("raylib");

const { STATE, OPTIONS, BUTTON_TYPES, COLORS } = require("../core/constants");

const {
    clearBoardExceptWalls,
    areEqual,
    reassignEndpoints,
    setEndpoint,
    resetLegendSelections,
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
                type,
                action,
            };
        },

        select: function (button) {
            selected[button.type] = button.text;
        },

        getSelected: function (type) {
            return buttons[selected[type]];
        },

        reset: function (type) {
            selected[type] = null;
        },

        isSelected: function (button) {
            return button.text === selected[button.type];
        },
    };
};

const createOptionsButton = (board, create, reset) => {
    const { start, end, map } = board;

    const OPTION_ACTIONS = {
        [OPTIONS.START]: function (x, y) {
            setEndpoint(map, x, y, start, end, STATE.START);
        },
        [OPTIONS.END]: function (x, y) {
            setEndpoint(map, x, y, end, start, STATE.END);
        },
        [OPTIONS.WALL]: function (x, y) {
            if (areEqual(start, { x, y }) || areEqual(end, { x, y })) return;
            clearBoardExceptWalls(map);
            map[y][x] = map[y][x] !== STATE.WALL ? STATE.WALL : STATE.EMPTY;
        },
        [OPTIONS.RESTART]: function () {
            start.isSet = false;
            end.isSet = false;
            map.forEach((row) => row.fill(STATE.EMPTY));
            reset(BUTTON_TYPES.OPTIONS);
            reset(BUTTON_TYPES.ALGORITHMS);
            resetLegendSelections();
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
            clearBoardExceptWalls(map);
            algorithm(board);
            reassignEndpoints(map, start, end);
        });
    });
};

const initializeBoardButtons = (board, algorithms) => {
    const { buttons, create, select, getSelected, reset, isSelected } =
        buttonManager(board);

    createOptionsButton(board, create, reset);
    createAlgorithmsButton(board, create, algorithms);
    return { buttons, select, getSelected, isSelected };
};

const drawButtons = ({ buttonManager }) => {
    const { buttons, isSelected } = buttonManager;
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

        const color = isSelected(button)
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
