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

// const DFS = (board, point = board.start, visited = createMap(board, false)) => {
//     const { map, start, end } = board;

//     if (isPointNotSet(start) || isPointNotSet(end)) return;
//     if (board.isOutOfBounds(point)) return false;
//     if (visited[point.y][point.x] || map[point.y][point.x] === STATE.WALL)
//         return false;
//     if (areEqual(point, end)) return true;

//     map[point.y][point.x] = STATE.PATH;
//     visited[point.y][point.x] = true;

//     for (const direction of DIRECTIONS) {
//         const nextPoint = {
//             x: point.x + direction.x,
//             y: point.y + direction.y,
//         };

//         const next = DFS(board, nextPoint, visited);
//         if (next) return true;
//     }
//     map[point.y][point.x] = STATE.EMPTY;
//     return false;
// };

const DFS = (board) => {
    const { map, start, end } = board;

    if (isPointNotSet(start) || isPointNotSet(end)) return;
    const stack = [
        {
            point: start,
            directionIdx: 0,
        },
    ];
    const visited = createMap(board, false);
    visited[start.y][start.x] = true;

    while (stack.length > 0) {
        const current = stack[stack.length - 1];
        const { point } = current;

        if (!point || board.isOutOfBounds(point)) continue;

        if (areEqual(point, end)) {
            for (const frame of stack) {
                map[frame.point.y][frame.point.x] = STATE.PATH;
            }

            return true;
        }

        if (current.directionIdx >= DIRECTIONS.length) {
            stack.pop();
            continue;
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
            continue;
        }
        visited[nextPoint.y][nextPoint.x] = true;
        map[nextPoint.y][nextPoint.x] = STATE.CLOSED;

        stack.push({
            point: nextPoint,
            directionIdx: 0,
        });
    }
};

const BFS = (board, visited = createMap(board, false)) => {
    const { map, start, end } = board;

    if (isPointNotSet(start) || isPointNotSet(end)) return;
    const queue = [start];
    let queueIdx = 0;

    while (queue.length > 0) {
        let point = queue[queueIdx++];
        if (!point) break;
        if (board.isOutOfBounds(point)) continue;
        if (visited[point.y][point.x] || map[point.y][point.x] === STATE.WALL)
            continue;

        if (areEqual(point, end)) {
            while (!areEqual(point, start)) {
                map[point.y][point.x] = STATE.PATH;
                if (point.parent === 0) break;
                point = queue[point.parent];
            }

            return;
        }
        map[point.y][point.x] = STATE.CLOSED;

        visited[point.y][point.x] = true;
        for (const direction of DIRECTIONS) {
            const nextPoint = {
                x: point.x + direction.x,
                y: point.y + direction.y,
                parent: queueIdx - 1,
            };

            queue.push(nextPoint);
        }
    }
};

const shortestPath = (board, heuristic) => {
    const { map, start, end, width, height } = board;
    const openList = [];
    const closedList = [];
    const findNeighbors = initNeighbors(board);

    if (isPointNotSet(start) || isPointNotSet(end)) return;

    openList.push({ ...start, f: heuristic(start), g: 0 });

    while (openList.length > 0) {
        openList.sort((a, b) => a.f - b.f);
        const currentNode = openList.shift();

        closedList.push(currentNode);
        map[currentNode.y][currentNode.x] = STATE.CLOSED;

        if (areEqual(currentNode, end)) {
            let current = currentNode;

            while (!areEqual(current, start)) {
                map[current.y][current.x] = STATE.PATH;
                current = closedList[current.parent];
            }
            return;
        }

        const currIdx = closedList.findIndex((x) => areEqual(x, currentNode));
        const neighbors = findNeighbors(currentNode, currIdx, currentNode.g);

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
    }

    return null;
};

const AStar = (board) => {
    const heuristic = manhattanDistance(board.end);
    return shortestPath(board, heuristic);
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
