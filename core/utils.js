const create = (width, height) =>
    Array.from({ length: height }, () => Array.from({ length: width }).fill(1));

const createMap = (board) => {
    const { width, height } = board;
    const map = create(width, height);

    return map;
};

const areEqual = (object1, object2) => {
    return object1.x === object2.x && object1.y === object2.y;
};

const calcScreenDimensions = (config) => {
    const { width, height, cellSize, padding } = config;

    return {
        width: width * (cellSize + 1) + 2 * padding,
        height: height * (cellSize + 5) + padding,
    };
};

const isEmpty = (object) => {
    return Object.keys(object).length === 0;
};

const isInvalid = (point) => {
    return point.x < 0 || point.y < 0;
};

module.exports = {
    createMap,
    areEqual,
    calcScreenDimensions,
    isEmpty,
    isInvalid,
};
