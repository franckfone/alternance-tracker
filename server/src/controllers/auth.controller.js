import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

function signToken(user) {
  return jwt.sign({ sub: user.id }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

export async function register(req, res) {
  const { name, email, password } = req.body;
  if (await User.exists({ email: email.toLowerCase() })) {
    throw new ApiError(409, 'Un compte existe déjà avec cet email');
  }
  const user = await User.create({ name, email, password });
  res.status(201).json({ token: signToken(user), user });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Email ou mot de passe incorrect');
  }
  res.json({ token: signToken(user), user });
}

export async function me(req, res) {
  const user = await User.findById(req.userId);
  if (!user) throw new ApiError(404, 'Utilisateur introuvable');
  res.json({ user });
}
