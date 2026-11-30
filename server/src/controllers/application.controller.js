import mongoose from 'mongoose';
import { Application, STATUSES } from '../models/Application.js';
import { ApiError } from '../utils/ApiError.js';

const EDITABLE_FIELDS = [
  'company',
  'position',
  'location',
  'status',
  'offerUrl',
  'contactName',
  'contactEmail',
  'appliedAt',
  'followUpAt',
  'notes',
];

const SORTS = {
  recent: { createdAt: -1 },
  oldest: { createdAt: 1 },
  company: { company: 1 },
  followUp: { followUpAt: 1 },
};

function pick(body) {
  return Object.fromEntries(EDITABLE_FIELDS.filter((k) => k in body).map((k) => [k, body[k]]));
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function list(req, res) {
  const { status, search, sort = 'recent' } = req.query;
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);

  const filter = { user: req.userId };
  if (status) filter.status = status;
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ company: rx }, { position: rx }, { location: rx }];
  }

  const [items, total] = await Promise.all([
    Application.find(filter)
      .sort(SORTS[sort] || SORTS.recent)
      .skip((page - 1) * limit)
      .limit(limit),
    Application.countDocuments(filter),
  ]);

  res.json({ items, total, page, limit, pages: Math.ceil(total / limit) || 1 });
}

export async function stats(req, res) {
  const rows = await Application.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(req.userId) } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  rows.forEach((r) => (byStatus[r._id] = r.count));
  const total = rows.reduce((sum, r) => sum + r.count, 0);

  const now = new Date();
  const followUpsDue = await Application.countDocuments({
    user: req.userId,
    followUpAt: { $lte: now },
    status: { $in: ['postulee', 'relance'] },
  });

  const sent = total - byStatus.a_postuler;
  const responses = byStatus.entretien + byStatus.offre + byStatus.refusee;
  res.json({
    total,
    byStatus,
    followUpsDue,
    responseRate: sent ? Math.round((responses / sent) * 100) : 0,
  });
}

async function findOwned(req) {
  const app = await Application.findOne({ _id: req.params.id, user: req.userId });
  if (!app) throw new ApiError(404, 'Candidature introuvable');
  return app;
}

export async function getOne(req, res) {
  res.json(await findOwned(req));
}

export async function create(req, res) {
  const app = await Application.create({ ...pick(req.body), user: req.userId });
  res.status(201).json(app);
}

export async function update(req, res) {
  const app = await findOwned(req);
  app.set(pick(req.body));
  await app.save();
  res.json(app);
}

export async function remove(req, res) {
  const app = await findOwned(req);
  await app.deleteOne();
  res.status(204).end();
}
