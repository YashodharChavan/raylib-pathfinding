const split = (rect, isVertical) => {
    const rect1 = {
        x: rect.x,
        y: rect.y,
        width: isVertical ? rect.width / 2 : rect.width,
        height: isVertical ? rect.height : rect.height / 2,
    };

    const rect2 = {
        x: isVertical ? rect.x + rect.width / 2 : rect.x,
        y: isVertical ? rect.y : rect.y + rect.height / 2,
        width: isVertical ? rect.width / 2 : rect.width,
        height: isVertical ? rect.height : rect.height / 2,
    };

    return { rect1, rect2 };
};

const getOperation = () => {
    const random = Math.random();

    if (random < 0.5) return "HORIZONTAL";
    return "VERTICAL";
};

const getRandomBrightness = () => {
    return Math.floor(Math.random() * 255);
};

const getRandomColor = () => {
    return {
        r: getRandomBrightness(),
        g: getRandomBrightness(),
        b: getRandomBrightness(),
        a: 255,
    };
};

const monderianDrawing = (rect, depth, array) => {
    const operation = getOperation();
    if (operation === "HALT" || depth <= 0) {
        array.push({ ...rect, color: getRandomColor() });
        return;
    }

    const isVertical = operation === "VERTICAL";
    const rectSplit = split(rect, isVertical);

    monderianDrawing(rectSplit.rect1, depth - 1, array);
    monderianDrawing(rectSplit.rect2, depth - 1, array);
};

const initializeCityGrid = (width, height) =>
    Array.from({ length: height }, () => Array(width).fill(1));

const updateCityGrid = (cityGrid, rectsArray) => {
    const padding = 1;
    rectsArray.forEach((rect) => {
        for (
            let y = Math.floor(rect.y) + padding;
            y < Math.floor(rect.y + rect.height);
            y++
        ) {
            for (
                let x = Math.floor(rect.x) + padding;
                x < Math.floor(rect.x + rect.width);
                x++
            ) {
                cityGrid[y][x] = 0;
            }
        }
    });
};

const generateCityGrid = (screen, { depth }) => {
    const rect = {
        x: 0,
        y: 0,
        width: screen.width / 6,
        height: screen.height / 6,
    };
    const rectsArray = [];

    monderianDrawing(rect, depth, rectsArray);

    const cityGrid = initializeCityGrid(screen.width / 6, screen.height / 6);
    updateCityGrid(cityGrid, rectsArray);

    return cityGrid;
};

const getDirections = () => {
    return [
        { x: 1, y: 0 },
        { x: -1, y: 0 },
        { x: 0, y: -1 },
        { x: 0, y: 1 },
    ];
};

const isOutOfBounds = (grid, point) => {
    return (
        point.y < 0 ||
        point.y >= grid.length ||
        point.x < 0 ||
        point.x >= grid[0].length
    );
};

const areEqual = (object1, object2) => {
    return object1.x === object2.x && object1.y === object2.y;
};

const findPath = (cityGrid, src, dest, path, visited) => {
    if (isOutOfBounds(cityGrid, src)) return false;
    if (visited[src.y][src.x]) return false;
    if (areEqual(src, dest)) return true;

    const directions = getDirections();
    path.push(src);
    visited[src.y][src.x] = true;

    for (const direction of directions) {
        const nextSrc = { ...src };
        nextSrc.x += direction.x;
        nextSrc.y += direction.y;

        if (
            isOutOfBounds(cityGrid, nextSrc) ||
            cityGrid[nextSrc.y][nextSrc.x] === 0
        )
            continue;

        const next = findPath(cityGrid, nextSrc, dest, path, visited);
        if (next) return true;
    }

    path.pop();
    return false;
};

const getPath = (cityGrid, selectedCells) => {
    const path = [];
    const visited = Array.from({ length: cityGrid.length }, () =>
        Array(cityGrid[0].length).fill(false),
    );

    findPath(cityGrid, selectedCells.src, selectedCells.dest, path, visited);

    return path;
};

module.exports = {
    generateCityGrid,
    getPath,
};
