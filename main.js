const render = require("./render");

const loop = function (world) {
    while (render.isRunning()) {
        render.update(world);
        render.draw(world);
    }
};

const main = function () {
    const world = render.setup();
    loop(world);
    render.tearDown();
};

main();
