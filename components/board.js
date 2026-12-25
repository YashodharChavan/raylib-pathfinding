const r = require("raylib");
const {
    createMap,
    reassignEndpoints,
    initializeBoundsCheck,
} = require("../core/utils");
const { initializeBoardButtons, drawButtons } = require("./buttons");
const { AStar, DFS, BFS, Dijkstras } = require("../core/algorithms");
const {
    PALETTE,
    BUTTON_TYPES,
    ALGORITHMS,
    COLORS,
    OPTIONS,
    STATE_BY_LABEL,
    LEGEND_SELECTIONS,
} = require("../core/constants");

const PATHFINDING_ALGORITHMS = {
    [ALGORITHMS.DFS]: DFS,
    [ALGORITHMS.BFS]: BFS,
    [ALGORITHMS.A_STAR]: AStar,
    [ALGORITHMS.DIJKSTRAS]: Dijkstras,
};

const createLegend = (board) => {
    const legends = [];

    const { padding, cellSize, height } = board;
    const squareSize = 14;
    const fontSize = 14;
    const gap = 12;

    let x = padding;
    const y = height * (cellSize + 5) + 2 * padding - 22;

    Object.values(PALETTE).forEach(({ color, info }) => {
        const textWidth = r.MeasureText(info, fontSize);
        legends.push({
            container: {
                x,
                y,
                width: squareSize + textWidth + gap,
                height: squareSize,
            },
            indicator: {
                x,
                y,
                width: squareSize,
                height: squareSize,
                color,
            },
            label: {
                x: x + squareSize + 5,
                y,
                state: STATE_BY_LABEL[info],
                legend: info,
                fontSize,
            },
        });

        x += squareSize + 5 + textWidth + gap;
    });

    return legends;
};

const drawLegends = ({ legends }) => {
    legends.forEach(({ indicator, label }) => {
        const color = LEGEND_SELECTIONS[label.state] ? r.RED : r.WHITE;

        r.DrawRectangleRec(indicator, indicator.color);
        r.DrawText(label.legend, label.x, label.y, label.fontSize, color);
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
            const color = LEGEND_SELECTIONS[map[y][x]]
                ? r.WHITE
                : PALETTE[map[y][x]].color;

            r.DrawRectangleRec(rect, color);
        }
    }
};

const handleLegendToggle = ({ legends }) => {
    const mousePos = r.GetMousePosition();
    const clickedLegend = legends.find(({ container }) =>
        r.CheckCollisionPointRec(mousePos, container),
    );
    if (!clickedLegend) return;
    const { state } = clickedLegend.label;

    LEGEND_SELECTIONS[state] = !LEGEND_SELECTIONS[state];
};

const handleButtonClick = ({ buttonManager }) => {
    const { buttons, select } = buttonManager;
    const mousePos = r.GetMousePosition();

    const selectedKey = Object.keys(buttons).find((key) =>
        r.CheckCollisionPointRec(mousePos, buttons[key]),
    );

    if (!selectedKey) return;
    const selectedButton = buttons[selectedKey];

    if (selectedButton.text === OPTIONS.RESTART) {
        selectedButton.action();
        return;
    }

    select(selectedButton);

    if (selectedButton.type === BUTTON_TYPES.ALGORITHMS) {
        selectedButton.action();
    }
};

const handleMapClick = (board) => {
    const { cellSize, padding, start, end, map, buttonManager } = board;
    const { getSelected } = buttonManager;

    const mouseX = r.GetMouseX();
    const mouseY = r.GetMouseY();
    const spacing = cellSize + 1;

    const x = Math.floor((mouseX - padding) / spacing);
    const y = Math.floor((mouseY - padding) / spacing);

    if (board.isOutOfBounds({ x, y })) return;

    getSelected(BUTTON_TYPES.OPTIONS)?.action(x, y);
    getSelected(BUTTON_TYPES.ALGORITHMS)?.action(board);

    reassignEndpoints(map, start, end);
};

const draw = function (board) {
    r.BeginDrawing();
    r.ClearBackground(COLORS.BGCOLOR);

    drawMap(board);
    drawButtons(board);
    drawLegends(board);

    r.EndDrawing();
};

const update = function (board) {
    if (!r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT)) return;
    handleButtonClick(board);
    handleMapClick(board);
    handleLegendToggle(board);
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
    board.buttonManager = initializeBoardButtons(board, PATHFINDING_ALGORITHMS);
    board.isOutOfBounds = initializeBoundsCheck(board);

    return {
        ...board,
        draw,
        update,
    };
};

module.exports = {
    create,
    createLegend,
};
