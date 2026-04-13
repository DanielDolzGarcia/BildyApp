export class HttpError extends Error {
  constructor(status, msg, info) {
    super(msg);
    this.status = status;
    this.info = info;
  }
}

export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
