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
        CURRENT: "START",
        START: "START",
        END: "END",
        WALL: "WALL",
        RESTART: "RESTART",
    },
    [BUTTON_TYPES.ALGORITHMS]: {
        CURRENT: "NONE",
        A_STAR: "A_STAR",
        DFS: "DFS",
        BFS: "BFS",
        DIJKSTRAS: "DIJKSTRAS",
    },
};

const COLORS = {
    BGCOLOR: { r: 15, g: 23, b: 42, a: 255 },
    [BUTTON_TYPES.ALGORITHMS]: {
        CURRENT: r.PURPLE,
        OTHER: r.DARKGRAY,
    },
    [BUTTON_TYPES.OPTIONS]: {
        CURRENT: r.GOLD,
        OTHER: r.GRAY,
    },
};

const CELL_TYPES = {
    [WALL]: { square: r.BLACK, info: "Wall" },
    [EMPTY]: { square: r.WHITE, info: "Empty" },
    [OPEN]: { square: r.GREEN, info: "Open" },
    [CLOSED]: { square: r.RED, info: "Closed" },
    [PATH]: { square: r.PURPLE, info: "Path" },
    [START]: { square: r.DARKGREEN, info: "Start" },
    [END]: { square: r.GOLD, info: "End" },
};

const PALETTE = {
    [WALL]: r.BLACK,
    [EMPTY]: r.WHITE,
    [OPEN]: r.GREEN,
    [CLOSED]: r.RED,
    [PATH]: r.PURPLE,
    [START]: r.DARKGREEN,
    [END]: r.GOLD,
};

const BUTTON_SELECTION = {
    [BUTTON_TYPES.OPTIONS]: "NONE",
    [BUTTON_TYPES.ALGORITHMS]: "NONE",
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
    CELL_TYPES,
    PALETTE,
    BUTTON_SELECTION,
};
