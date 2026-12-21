const { WALL, EMPTY } = require("./constants");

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

const isInvalid = (point) => {
    return point.x < 0 || point.y < 0;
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

module.exports = {
    createMap,
    areEqual,
    calcScreenDimensions,
    isEmpty,
    isInvalid,
    isOutOfBounds,
    clearBoardExceptWalls,
    isPresent,
};
