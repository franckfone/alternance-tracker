import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';

export function notFound(req, _res, next) {
  next(new ApiError(404, `Route introuvable : ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof mongoose.Error.CastError) {
    err = new ApiError(400, 'Identifiant invalide');
  } else if (err instanceof mongoose.Error.ValidationError) {
    err = new ApiError(
      422,
      'Données invalides',
      Object.values(err.errors).map((e) => ({ field: e.path, message: e.message })),
    );
  } else if (err?.code === 11000) {
    err = new ApiError(409, 'Cette ressource existe déjà');
  }

  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({
    message: status === 500 ? 'Erreur interne du serveur' : err.message,
    ...(err.details && { details: err.details }),
  });
}
