const r = require("raylib");
const { STATE_BY_LABEL, PALETTE } = require("../core/constants");

const initializeLegends = (board) => {
    const legends = [];

    const { padding, cellSize, height } = board;
    const squareSize = 14;
    const fontSize = 14;
    const gap = 12;

    let x = padding;
    const y = height * (cellSize + 5) + 2 * padding - 22;

    Object.values(PALETTE).forEach(({ color, info }) => {
        const textWidth = r.MeasureText(info, fontSize);
        legends.push({
            container: {
                x,
                y,
                width: squareSize + textWidth + gap,
                height: squareSize,
            },
            indicator: {
                x,
                y,
                width: squareSize,
                height: squareSize,
                color,
            },
            label: {
                x: x + squareSize + 5,
                y,
                state: STATE_BY_LABEL[info],
                legend: info,
                fontSize,
            },
        });

        x += squareSize + 5 + textWidth + gap;
    });

    return legends;
};

module.exports = {
    initializeLegends,
};
