const create = (width, height) =>
    Array.from({ length: height }, () => Array.from({ length: width }).fill(1));

const manhattanDistance = (end) => {
    return function (point) {
        return Math.abs(point.x - end.x) + Math.abs(point.y - end.y);
    };
};

const areEqual = (object1, object2) => {
    return object1.x === object2.x && object1.y === object2.y;
};

const isPresent = (list, neighbor) => {
    return list.some((item) => item.x === neighbor.x && item.y === neighbor.y);
};

const isTraverasable = (map, neighbor) => {
    map[neighbor.y][neighbor.x] !== 0;
};

const initNeighbors = (width, height) => {
    const directions = [
        { x: 1, y: 0 },
        { x: -1, y: 0 },
        { x: 0, y: -1 },
        { x: 0, y: 1 },
    ];

    return function (currentNode, parentIdx, g) {
        const neighbors = [];
        for (const direction of directions) {
            const nextX = currentNode.x + direction.x;
            const nextY = currentNode.y + direction.y;

            if (nextX < 0 || nextX >= width || nextY < 0 || nextY >= height)
                continue;

            neighbors.push({
                x: nextX,
                y: nextY,
                parent: parentIdx,
                g: g + 1,
            });
        }
        return neighbors;
    };
};

const OPEN = 2;
const CLOSED = 3;
const PATH = 4;

const AStar = (board) => {
    const { map, start, end, width, height } = board;
    const openList = [];
    const closedList = [];
    const hFn = manhattanDistance(end);
    const findNeighbors = initNeighbors(width, height);

    if (start.x < 0 || end.x < 0) return;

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

const createMap = (board) => {
    const { width, height } = board;
    const map = create(width, height);

    return map;
};

module.exports = {
    createMap,
    AStar,
};
