const r = require("raylib");

const WALL = 0;
const EMPTY = 1;
const OPEN = 2;
const CLOSED = 3;
const PATH = 4;
const START = 5;
const END = 6;

const DIRECTIONS = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: -1 },
    { x: 0, y: 1 },
];

const BUTTON_TYPES = {
    OPTIONS: "OPTIONS",
    ALGORITHMS: "ALGORITHMS",
};

const BUTTONS = {
    [BUTTON_TYPES.OPTIONS]: {
        START: "START",
        END: "END",
        WALL: "WALL",
        RESTART: "RESTART",
    },
    [BUTTON_TYPES.ALGORITHMS]: {
        A_STAR: "A_STAR",
        DFS: "DFS",
        BFS: "BFS",
        DIJKSTRAS: "DIJKSTRAS",
    },
};

const COLORS = {
    BGCOLOR: { r: 15, g: 23, b: 42, a: 255 },
    [BUTTON_TYPES.ALGORITHMS]: {
        SELECTED: r.PURPLE,
        OTHER: r.DARKGRAY,
    },
    [BUTTON_TYPES.OPTIONS]: {
        SELECTED: r.GOLD,
        OTHER: r.GRAY,
    },
};

const PALETTE = {
    [WALL]: { color: r.BLACK, info: "Wall" },
    [EMPTY]: { color: r.WHITE, info: "Empty" },
    [OPEN]: { color: r.GREEN, info: "Open" },
    [CLOSED]: { color: r.RED, info: "Closed" },
    [PATH]: { color: r.PURPLE, info: "Path" },
    [START]: { color: r.DARKGREEN, info: "Start" },
    [END]: { color: r.GOLD, info: "End" },
};

module.exports = {
    WALL,
    EMPTY,
    OPEN,
    CLOSED,
    PATH,
    START,
    END,
    DIRECTIONS,
    BUTTON_TYPES,
    BUTTONS,
    COLORS,
    PALETTE,
};
