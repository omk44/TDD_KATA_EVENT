/**
 * Wraps async Express route handlers and forwards rejected promises to next().
 * @param {Function} fn Async route handler
 * @returns {Function}
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
