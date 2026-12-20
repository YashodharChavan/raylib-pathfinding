const { areEqual, isInvalid, createMap, isOutOfBounds } = require("./utils");

const WALL = 0;
const EMPTY = 1;
const OPEN = 2;
const CLOSED = 3;
const PATH = 4;

const DIRECTIONS = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: -1 },
    { x: 0, y: 1 },
];
const manhattanDistance = (end) => {
    return function (point) {
        return Math.abs(point.x - end.x) + Math.abs(point.y - end.y);
    };
};

const isPresent = (list, neighbor) => {
    return list.some((item) => item.x === neighbor.x && item.y === neighbor.y);
};

const initNeighbors = (width, height) => {
    return function (currentNode, parentIdx, g) {
        const neighbors = [];
        for (const direction of DIRECTIONS) {
            const nextCoords = {
                x: currentNode.x + direction.x,
                y: currentNode.y + direction.y,
            };

            if (isOutOfBounds(width, height, nextCoords)) continue;

            neighbors.push({
                ...nextCoords,
                parent: parentIdx,
                g: g + 1,
            });
        }
        return neighbors;
    };
};

const AStar = (board) => {
    const { map, start, end, width, height } = board;
    const openList = [];
    const closedList = [];
    const hFn = manhattanDistance(end);
    const findNeighbors = initNeighbors(width, height);

    if (isInvalid(start) || isInvalid(end)) return;

    openList.push({ ...start, f: hFn(start), g: 0 });

    while (openList.length > 0) {
        openList.sort((a, b) => a.f - b.f);
        const currentNode = openList.shift();

        closedList.push(currentNode);
        map[currentNode.y][currentNode.x] = CLOSED;

        if (areEqual(currentNode, end)) {
            let current = currentNode;

            while (!areEqual(current, start)) {
                map[current.y][current.x] = PATH;
                current = closedList[current.parent];
            }
            return;
        }

        const currIdx = closedList.findIndex((x) => areEqual(x, currentNode));
        const neighbors = findNeighbors(currentNode, currIdx, currentNode.g);

        for (const neighbor of neighbors) {
            if (
                isPresent(closedList, neighbor) ||
                map[neighbor.y][neighbor.x] === 0
            )
                continue;

            neighbor.f = neighbor.g + hFn(neighbor);

            if (!isPresent(openList, neighbor)) {
                openList.push(neighbor);
                map[neighbor.y][neighbor.x] = OPEN;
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

const DFS = (board, point = board.start, visited = createMap(board, false)) => {
    const { map, start, end, width, height } = board;

    if (isInvalid(start) || isInvalid(end)) return;
    if (isOutOfBounds(width, height, point)) return false;
    if (visited[point.y][point.x] || map[point.y][point.x] === WALL)
        return false;
    if (areEqual(point, end)) return true;

    map[point.y][point.x] = PATH;
    visited[point.y][point.x] = true;

    for (const direction of DIRECTIONS) {
        const nextPoint = {
            x: point.x + direction.x,
            y: point.y + direction.y,
        };

        const next = DFS(board, nextPoint, visited);
        if (next) return true;
    }
    map[point.y][point.x] = EMPTY;
    return false;
};

const BFS = (board, visited = createMap(board, false)) => {
    const { map, start, end, width, height } = board;

    if (isInvalid(start) || isInvalid(end)) return;
    const queue = [start];
    let queueIdx = 0;

    while (queue.length > 0) {
        let point = queue[queueIdx++];
        if (isOutOfBounds(width, height, point)) continue;
        if (visited[point.y][point.x] || map[point.y][point.x] === WALL)
            continue;

        if (areEqual(point, end)) {
            while (!areEqual(point, start)) {
                map[point.y][point.x] = PATH;
                if (point.parent === 0) break;
                point = queue[point.parent];
            }

            return;
        }
        map[point.y][point.x] = CLOSED;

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

const Dijkstras = (board) => {
    const { map, start, end, width, height } = board;
    const openList = [];
    const closedList = [];
    const findNeighbors = initNeighbors(width, height);

    if (isInvalid(start) || isInvalid(end)) return;

    openList.push({ ...start, g: 0 });

    while (openList.length > 0) {
        openList.sort((a, b) => a.g - b.g);
        const currentNode = openList.shift();

        closedList.push(currentNode);
        map[currentNode.y][currentNode.x] = CLOSED;

        if (areEqual(currentNode, end)) {
            let current = currentNode;

            while (!areEqual(current, start)) {
                map[current.y][current.x] = PATH;
                current = closedList[current.parent];
            }
            return;
        }

        const currIdx = closedList.findIndex((x) => areEqual(x, currentNode));
        const neighbors = findNeighbors(currentNode, currIdx, currentNode.g);

        for (const neighbor of neighbors) {
            if (
                isPresent(closedList, neighbor) ||
                map[neighbor.y][neighbor.x] === 0
            )
                continue;

            neighbor.f = neighbor.g;

            if (!isPresent(openList, neighbor)) {
                openList.push(neighbor);
                map[neighbor.y][neighbor.x] = OPEN;
                continue;
            }

            if (isPresent(openList, neighbor)) {
                const itemIdx = openList.findIndex(
                    (x) => x.y === neighbor.y && x.x === neighbor.x,
                );

                if (neighbor.g < openList[itemIdx].g) {
                    openList[itemIdx].g = neighbor.g;
                    openList[itemIdx].parent = neighbor.parent;
                }
            }
        }
    }

    return null;
};

module.exports = {
    AStar,
    DFS,
    BFS,
    Dijkstras,
};
