const square = function (x) {
    return x * x;
};

const cartesianDistance = function (x1, y1, x2, y2) {
    return (square(x2 - x1) + square(y2 - y1)) ** 0.5;
};

const getCenterOffset = function (parentDimension, childDimension) {
    return (parentDimension - childDimension) / 2;
};

const toRadians = function (degrees) {
    return (degrees * Math.PI) / 180;
};

const toDegrees = function (radians) {
    return (radians * 180) / Math.PI;
};

const getXOnCircle = function (originX, radius, theta) {
    return originX + radius * Math.cos(toRadians(theta));
};

const getYOnCircle = function (originY, radius, theta) {
    return originY + radius * Math.sin(toRadians(theta));
};

module.exports = {
    cartesianDistance,
    getCenterOffset,
    getXOnCircle,
    getYOnCircle,
    toRadians,
    toDegrees,
};