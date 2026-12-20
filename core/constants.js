const r = require("raylib");

const { AStar, DFS, BFS, Dijkstras } = require("../core/algorithms");

const WALL = 0;
const EMPTY = 1;
const OPEN = 2;
const CLOSED = 3;
const PATH = 4;

const DIRECTIONS = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: -1 },
    { x: 0, y: 1 },
];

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
    [BUTTON_MODES.ALGORITHM.DFS]: DFS,
    [BUTTON_MODES.ALGORITHM.BFS]: BFS,
    [BUTTON_MODES.ALGORITHM.A_STAR]: AStar,
    [BUTTON_MODES.ALGORITHM.DIJKSTRAS]: Dijkstras,
};

const COLORS = {
    BGCOLOR: { r: 15, g: 23, b: 42, a: 255 },
    [BUTTON_TYPES.ALGORITHM]: {
        CURRENT: r.PURPLE,
        OTHER: r.DARKGRAY,
    },
    [BUTTON_TYPES.OPTION]: {
        CURRENT: r.GOLD,
        OTHER: r.GRAY,
    },
};

const CELL_TYPES = {
    0: { square: r.BLACK, info: "Wall" },
    1: { square: r.WHITE, info: "Empty" },
    2: { square: r.GREEN, info: "Open" },
    3: { square: r.RED, info: "Closed" },
    4: { square: r.PURPLE, info: "Path" },
    START: { square: r.DARKGREEN, info: "Start" },
    END: { square: r.GOLD, info: "End" },
};

module.exports = {
    WALL,
    EMPTY,
    OPEN,
    CLOSED,
    PATH,
    DIRECTIONS,
    BUTTON_TYPES,
    BUTTON_MODES,
    ALGORITHMS,
    COLORS,
    CELL_TYPES,
};
