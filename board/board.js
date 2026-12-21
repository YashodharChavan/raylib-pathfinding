const r = require("raylib");
const {
    createMap,
    isOutOfBounds,
    reassignEndpoints,
} = require("../core/utils");
const { createButtons, drawButtons } = require("./buttons");
const { AStar, DFS, BFS, Dijkstras } = require("../core/algorithms");

const {
    EMPTY,
    PALETTE,
    BUTTON_TYPES,
    BUTTONS,
    COLORS,
    CELL_TYPES,
    BUTTON_SELECTION,
} = require("../core/constants");

const ALGORITHMS = {
    [BUTTONS.ALGORITHMS.DFS]: DFS,
    [BUTTONS.ALGORITHMS.BFS]: BFS,
    [BUTTONS.ALGORITHMS.A_STAR]: AStar,
    [BUTTONS.ALGORITHMS.DIJKSTRAS]: Dijkstras,
};

const handleOptionClick = (board) => {
    if (!r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT)) return;

    const { buttons } = board;
    const mousePos = r.GetMousePosition();

    const selectedKey = Object.keys(buttons).find((key) =>
        r.CheckCollisionPointRec(mousePos, buttons[key]),
    );

    if (!selectedKey) return;
    const selectedButton = buttons[selectedKey];

    if (selectedButton.text === BUTTONS.OPTIONS.RESTART) {
        selectedButton.action();
        return;
    }
    BUTTONS[selectedButton.type].CURRENT = selectedButton.text;

    buttons[BUTTON_SELECTION.CURRENT]?.selected = false;
    BUTTON_SELECTION.CURRENT = selectedButton.text;
    buttons[BUTTON_SELECTION.CURRENT]?.selected = true;

    if (selectedButton.type === BUTTON_TYPES.ALGORITHMS) {
        buttons[BUTTONS.ALGORITHMS.CURRENT].action();
    }
};

const drawLegend = (board) => {
    const { padding, cellSize, height } = board;

    const squareSize = 14;
    const fontSize = 14;
    const gap = 12;

    let x = padding;
    const y = height * (cellSize + 5) + 2 * padding - 22;

    Object.values(CELL_TYPES).forEach(({ square, info }) => {
        const textWidth = r.MeasureText(info, fontSize);

        r.DrawRectangle(x, y, squareSize, squareSize, square);
        r.DrawText(info, x + squareSize + 5, y, fontSize, r.WHITE);

        x += squareSize + 5 + textWidth + gap;
    });
};

const drawMap = (board) => {
    const { cellSize, padding, map } = board;

    for (let y = 0; y < board.height; y++) {
        for (let x = 0; x < board.width; x++) {
            const rect = {
                x: x * (cellSize + 1) + padding,
                y: y * (cellSize + 1) + padding,
                width: cellSize,
                height: cellSize,
            };
            const color = PALETTE[map[y]?.[x] ?? EMPTY];

            r.DrawRectangleRec(rect, color);
        }
    }
};

const handleMapClick = (board) => {
    const { cellSize, padding, width, height, buttons, start, end, map } =
        board;

    if (!r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT)) return;
    const mouseX = r.GetMouseX();
    const mouseY = r.GetMouseY();
    const spacing = cellSize + 1;

    const x = Math.floor((mouseX - padding) / spacing);
    const y = Math.floor((mouseY - padding) / spacing);

    if (isOutOfBounds(width, height, { x, y })) return;

    buttons[BUTTONS.OPTIONS.CURRENT].action(x, y);
    ALGORITHMS[BUTTONS.ALGORITHMS.CURRENT]?.(board);
    reassignEndpoints(map, start, end);
};

const draw = function (board) {
    r.BeginDrawing();
    r.ClearBackground(COLORS.BGCOLOR);

    drawMap(board);
    drawButtons(board.buttons);
    drawLegend(board);

    r.EndDrawing();
};

const update = function (board) {
    handleOptionClick(board);
    handleMapClick(board);
};

const create = function () {
    const board = {
        height: 30,
        width: 30,
        cellSize: 20,
        padding: 10,

        start: { isSet: false },
        end: { isSet: false },
    };

    board.map = createMap(board);
    board.buttons = createButtons(board, ALGORITHMS);

    return {
        ...board,
        draw,
        update,
    };
};

module.exports = {
    create,
};
