const sketch = require("./render");

const loop = function (world) {
    while (sketch.isRunning()) {
        sketch.update(world);
        sketch.draw(world);
    }
};

const main = function () {
    const world = sketch.setup();
    loop(world);
    sketch.tearDown();
};

main();
