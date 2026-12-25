const r = require("raylib");

const STATE = {
    WALL: 0,
    EMPTY: 1,
    OPEN: 2,
    CLOSED: 3,
    PATH: 4,
    START: 5,
    END: 6,
};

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

const OPTIONS = {
    START: "START",
    END: "END",
    WALL: "WALL",
    RESTART: "RESTART",
};

const ALGORITHMS = {
    A_STAR: "A_STAR",
    DFS: "DFS",
    BFS: "BFS",
    DIJKSTRAS: "DIJKSTRAS",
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

const STATE_BY_LABEL = {
    Wall: STATE.WALL,
    Empty: STATE.EMPTY,
    Open: STATE.OPEN,
    Closed: STATE.CLOSED,
    Path: STATE.PATH,
    Start: STATE.START,
    End: STATE.END,
};

const LEGEND_SELECTIONS = {
    [STATE.WALL]: false,
    [STATE.EMPTY]: false,
    [STATE.OPEN]: false,
    [STATE.CLOSED]: false,
    [STATE.PATH]: false,
    [STATE.START]: false,
    [STATE.END]: false,
};

const PALETTE = {
    [STATE.WALL]: { color: r.BLACK, info: "Wall" },
    [STATE.EMPTY]: { color: r.WHITE, info: "Empty" },
    [STATE.OPEN]: { color: r.GREEN, info: "Open" },
    [STATE.CLOSED]: { color: r.RED, info: "Closed" },
    [STATE.PATH]: { color: r.PURPLE, info: "Path" },
    [STATE.START]: { color: r.DARKGREEN, info: "Start" },
    [STATE.END]: { color: r.GOLD, info: "End" },
};

module.exports = {
    STATE,
    DIRECTIONS,
    BUTTON_TYPES,
    OPTIONS,
    ALGORITHMS,
    COLORS,
    PALETTE,
    STATE_BY_LABEL,
    LEGEND_SELECTIONS,
};
