const { areEqual, isPointNotSet, createMap, isPresent } = require("./utils");
const { STATE, DIRECTIONS } = require("./constants");

const manhattanDistance = (end) => {
  return function (point) {
    return Math.abs(point.x - end.x) + Math.abs(point.y - end.y);
  };
};

const safeAssign = (point, board, state) => {
  const { map, start, end } = board;

  if (areEqual(point, start) || areEqual(point, end)) return;
  map[point.y][point.x] = state;
};

const initNeighbors = (board) => {
  return function (currentNode, parentIdx, g) {
    const neighbors = [];
    for (const direction of DIRECTIONS) {
      const nextCoords = {
        x: currentNode.x + direction.x,
        y: currentNode.y + direction.y,
      };

      if (board.isOutOfBounds(nextCoords)) continue;

      neighbors.push({
        ...nextCoords,
        parent: parentIdx,
        g: g + 1,
      });
    }
    return neighbors;
  };
};

const DFS = (board) => {
  const { map, start, end } = board;

  const stack = [
    {
      point: start,
      directionIdx: 0,
    },
  ];
  const visited = createMap(board, false);
  let completed = false;
  return {
    next: function () {
      if (isPointNotSet(start) || isPointNotSet(end) || completed) return;

      if (stack.length <= 0) return;
      const current = stack[stack.length - 1];
      const { point } = current;

      if (!point || board.isOutOfBounds(point)) return;

      if (areEqual(point, end)) {
        for (const frame of stack) {
          safeAssign(frame.point, board, STATE.PATH);
        }
        completed = true;
        return;
      }

      if (current.directionIdx >= DIRECTIONS.length) {
        stack.pop();
        return;
      }

      const direction = DIRECTIONS[current.directionIdx++];

      const nextPoint = {
        x: point.x + direction.x,
        y: point.y + direction.y,
      };

      if (
        board.isOutOfBounds(nextPoint) ||
        visited[nextPoint.y][nextPoint.x] ||
        map[nextPoint.y][nextPoint.x] === STATE.WALL
      ) {
        return;
      }

      visited[nextPoint.y][nextPoint.x] = true;
      safeAssign(nextPoint, board, STATE.CLOSED);

      stack.push({
        point: nextPoint,
        directionIdx: 0,
      });
    },
  };
};

const BFS = (board) => {
  const { map, start, end } = board;

  const queue = [start];
  let queueIdx = 0;
  const visited = createMap(board, false);
  let completed = false;

  return {
    next: function () {
      if (isPointNotSet(start) || isPointNotSet(end) || completed) return;

      if (queueIdx >= queue.length) return;
      let point = queue[queueIdx++];

      if (board.isOutOfBounds(point)) return;

      if (areEqual(point, end)) {
        while (!areEqual(point, start)) {
          safeAssign(point, board, STATE.PATH);
          if (point.parent === 0) break;
          point = queue[point.parent];
        }
        completed = true;
        return;
      }

      safeAssign(point, board, STATE.CLOSED);
      visited[point.y][point.x] = true;

      for (const direction of DIRECTIONS) {
        const nextPoint = {
          x: point.x + direction.x,
          y: point.y + direction.y,
          parent: queueIdx - 1,
        };

        if (
          !board.isOutOfBounds(nextPoint) &&
          !visited[nextPoint.y][nextPoint.x] &&
          map[nextPoint.y][nextPoint.x] !== STATE.WALL
        ) {
          visited[nextPoint.y][nextPoint.x] = true;
          queue.push(nextPoint);
        }
      }
    },
  };
};

const informedSearch = (board, heuristic) => {
  const { map, start, end } = board;

  const openList = [];
  const closedList = [];
  const findNeighbors = initNeighbors(board);

  let completed = false;

  openList.push({
    ...start,
    g: 0,
    f: heuristic(start),
  });

  return {
    next: function () {
      if (isPointNotSet(start) || isPointNotSet(end) || completed) return;

      if (openList.length === 0) return;

      openList.sort((a, b) => a.f - b.f);

      const current = openList.shift();
      const currentIdx = closedList.length;

      closedList.push(current);

      safeAssign(current, board, STATE.CLOSED);

      if (areEqual(current, end)) {
        let point = current;

        while (!areEqual(point, start)) {
          safeAssign(point, board, STATE.PATH);
          point = closedList[point.parent];
        }

        completed = true;
        return;
      }

      const neighbors = findNeighbors(current, currentIdx, current.g);

      for (const neighbor of neighbors) {
        if (
          isPresent(closedList, neighbor) ||
          map[neighbor.y][neighbor.x] === STATE.WALL
        )
          continue;

        neighbor.f = neighbor.g + heuristic(neighbor);

        const existing = openList.find((point) => areEqual(point, neighbor));

        if (!existing) {
          openList.push(neighbor);
          safeAssign(neighbor, board, STATE.OPEN);
          continue;
        }

        if (neighbor.g < existing.g) {
          existing.g = neighbor.g;
          existing.f = neighbor.f;
          existing.parent = neighbor.parent;
        }
      }
    },
  };
};

const AStar = (board) => {
  const heuristic = manhattanDistance(board.end);
  return informedSearch(board, heuristic);
};

const Dijkstras = (board) => {
  return informedSearch(board, () => 0);
};

module.exports = {
  AStar,
  DFS,
  BFS,
  Dijkstras,
};
