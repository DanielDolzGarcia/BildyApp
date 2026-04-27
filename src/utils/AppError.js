// 4xx con info opcional. el middleware de errores la formatea
export class AppError extends Error {
  constructor(status, msg, info) {
    super(msg);
    this.status = status;
    this.info = info;
  }
}

export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
