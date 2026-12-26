const { STATE, LEGEND_SELECTIONS } = require("./constants");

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

const isPointNotSet = (point) => {
  return !point.isSet;
};

const initializeBoundsCheck = ({ width, height }) => {
  return function (point) {
    return point.x < 0 || point.x >= width || point.y < 0 || point.y >= height;
  };
};

const clearAlgorithmState = (map) => {
  const preserve = [STATE.START, STATE.END, STATE.WALL];

  for (let y = 0; y < map.length; y++) {
    for (let x = 0; x < map[y].length; x++) {
      if (preserve.includes(map[y][x])) continue;
      map[y][x] = STATE.EMPTY;
    }
  }
};

const isPresent = (list, neighbor) => {
  return list.some((item) => item.x === neighbor.x && item.y === neighbor.y);
};

const setEndpoint = (map, x, y, pointA, pointB, assign) => {
  if (map[y][x] === STATE.WALL || areEqual({ x, y }, pointB)) return;
  clearAlgorithmState(map);

  if (pointA.isSet) {
    map[pointA.y][pointA.x] = STATE.EMPTY;
  }

  Object.assign(pointA, { x, y, isSet: true });
  map[y][x] = assign;
};

const resetLegendSelections = () => {
  Object.entries(LEGEND_SELECTIONS).forEach(([key, _]) => {
    LEGEND_SELECTIONS[key] = false;
  });
};

module.exports = {
  createMap,
  areEqual,
  calcScreenDimensions,
  isPointNotSet,
  initializeBoundsCheck,
  isPresent,
  setEndpoint,
  resetLegendSelections,
  clearAlgorithmState,
};
