const { areEqual, isPointNotSet, createMap, isPresent } = require("./utils");
const { STATE, DIRECTIONS } = require("./constants");

const manhattanDistance = (end) => {
  return function (point) {
    return Math.abs(point.x - end.x) + Math.abs(point.y - end.y);
  };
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
          map[frame.point.y][frame.point.x] = STATE.PATH;
        }
        completed = true;
        return completed;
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
      if (!areEqual(nextPoint, start) || !areEqual(nextPoint, end))
        map[nextPoint.y][nextPoint.x] = STATE.CLOSED;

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

      if (queue.length <= 0) return;
      let point = queue[queueIdx++];

      if (board.isOutOfBounds(point)) return;
      if (visited[point.y][point.x] || map[point.y][point.x] === STATE.WALL)
        return;

      if (areEqual(point, end)) {
        while (!areEqual(point, start)) {
          map[point.y][point.x] = STATE.PATH;
          if (point.parent === 0) break;
          point = queue[point.parent];
        }
        completed = true;
        return completed;
      }

      if (!areEqual(point, start)) map[point.y][point.x] = STATE.CLOSED;
      visited[point.y][point.x] = true;

      for (const direction of DIRECTIONS) {
        const nextPoint = {
          x: point.x + direction.x,
          y: point.y + direction.y,
          parent: queueIdx - 1,
        };

        queue.push(nextPoint);
      }
    },
  };
};

const AStar = (board) => {
  const { map, start, end } = board;
  const openList = [];
  const closedList = [];
  const findNeighbors = initNeighbors(board);
  const heuristic = manhattanDistance(board.end);
  let completed = false;

  openList.push({ ...start, f: heuristic(start), g: 0 });

  return {
    next: function () {
      if (isPointNotSet(start) || isPointNotSet(end) || completed) return;

      if (openList.length <= 0) return;
      openList.sort((a, b) => a.f - b.f);
      let current = openList.shift();

      closedList.push(current);
      if (!areEqual(current, start)) map[current.y][current.x] = STATE.CLOSED;

      if (areEqual(current, end)) {
        while (!areEqual(current, start)) {
          map[current.y][current.x] = STATE.PATH;
          current = closedList[current.parent];
        }
        completed = true;
        return completed;
      }

      const currIdx = closedList.findIndex((x) => areEqual(x, current));
      const neighbors = findNeighbors(current, currIdx, current.g);

      for (const neighbor of neighbors) {
        if (
          isPresent(closedList, neighbor) ||
          map[neighbor.y][neighbor.x] === STATE.WALL
        )
          continue;

        neighbor.f = neighbor.g + heuristic(neighbor);

        if (!isPresent(openList, neighbor)) {
          openList.push(neighbor);
          map[neighbor.y][neighbor.x] = STATE.OPEN;
          continue;
        }

        if (isPresent(openList, neighbor)) {
          const itemIdx = openList.findIndex(
            (x) => x.y === neighbor.y && x.x === neighbor.x,
          );

          if (neighbor.g < openList[itemIdx].g) {
            openList[itemIdx].g = neighbor.g;
            openList[itemIdx].f = neighbor.f;
            openList[itemIdx].parent = neighbor.parent;
          }
        }
      }
    },
  };
};

const Dijkstras = (board) => {
  return shortestPath(board, () => 0);
};

module.exports = {
  AStar,
  DFS,
  BFS,
  Dijkstras,
};
