const { WALL, EMPTY, START, END } = require("./constants");

const createMap = ({ width, height }, initial = 1) =>
    Array.from({ length: height }, () =>
        Array.from({ length: width }).fill(initial),
    );

const areEqual = (object1, object2) => {
    return object1.x === object2.x && object1.y === object2.y;
};

const calcScreenDimensions = (config) => {
    const { width, height, cellSize, padding } = config;

    return {
        width: width * (cellSize + 1) + 2 * padding,
        height: height * (cellSize + 5) + 2 * padding,
    };
};

const isEmpty = (object) => {
    return Object.keys(object).length === 0;
};

const isPointNotSet = (point) => {
    return !point.isSet;
};

const isOutOfBounds = (width, height, point) => {
    return point.x < 0 || point.x >= width || point.y < 0 || point.y >= height;
};

const clearBoardExceptWalls = (map) => {
    for (let y = 0; y < map.length; y++) {
        for (let x = 0; x < map[y].length; x++) {
            if (map[y][x] === WALL) continue;
            map[y][x] = EMPTY;
        }
    }
};

const isPresent = (list, neighbor) => {
    return list.some((item) => item.x === neighbor.x && item.y === neighbor.y);
};

const reassignEndpoints = (map, start, end) => {
    if (isPointNotSet(start) || isPointNotSet(end)) return;
    map[start.y][start.x] = START;
    map[end.y][end.x] = END;
};

const setEndpoint = function (map, x, y, pointA, pointB, assign) {
    if (map[y][x] === WALL || areEqual({ x, y }, pointB)) return;
    clearBoardExceptWalls(map);

    Object.assign(pointA, { x, y, isSet: true });
    map[y][x] = assign;
};

module.exports = {
    createMap,
    areEqual,
    calcScreenDimensions,
    isEmpty,
    isPointNotSet,
    isOutOfBounds,
    clearBoardExceptWalls,
    isPresent,
    reassignEndpoints,
    setEndpoint,
};
