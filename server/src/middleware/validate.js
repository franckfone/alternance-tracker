import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

export function validate(req, _res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(
      new ApiError(
        422,
        'Données invalides',
        errors.array().map((e) => ({ field: e.path, message: e.msg })),
      ),
    );
  }
  next();
}
