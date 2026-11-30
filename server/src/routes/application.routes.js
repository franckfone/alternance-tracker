import { Router } from 'express';
import { body, param, query } from 'express-validator';
import * as ctrl from '../controllers/application.controller.js';
import { STATUSES } from '../models/Application.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth);

const idRule = param('id').isMongoId().withMessage('Identifiant invalide');

const bodyRules = (isUpdate = false) => {
  const req = (field, msg) =>
    isUpdate ? body(field).optional().trim().notEmpty().withMessage(msg) : body(field).trim().notEmpty().withMessage(msg);
  return [
    req('company', "L'entreprise est requise"),
    req('position', 'Le poste est requis'),
    body('status').optional().isIn(STATUSES).withMessage('Statut invalide'),
    body('offerUrl').optional({ values: 'falsy' }).isURL().withMessage('URL invalide'),
    body('contactEmail').optional({ values: 'falsy' }).isEmail().withMessage('Email invalide'),
    body('appliedAt').optional({ values: 'null' }).isISO8601().withMessage('Date invalide'),
    body('followUpAt').optional({ values: 'null' }).isISO8601().withMessage('Date invalide'),
    body('notes').optional().isLength({ max: 2000 }),
  ];
};

router.get(
  '/',
  query('status').optional().isIn(STATUSES).withMessage('Statut invalide'),
  validate,
  ctrl.list,
);
router.get('/stats', ctrl.stats);
router.get('/:id', idRule, validate, ctrl.getOne);
router.post('/', bodyRules(), validate, ctrl.create);
router.put('/:id', idRule, bodyRules(true), validate, ctrl.update);
router.delete('/:id', idRule, validate, ctrl.remove);

export default router;
