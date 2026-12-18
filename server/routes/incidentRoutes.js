import express from 'express';
import {
  createIncident,
  deleteIncident,
  getIncident,
  getIncidentStats,
  listIncidents,
  updateIncident,
} from '../controllers/incidentController.js';
import authenticate from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import {
  createIncidentValidation,
  incidentIdValidation,
  incidentListValidation,
  updateIncidentValidation,
} from '../validators/incidentValidator.js';

const router = express.Router();

router.use(authenticate);
router.get('/', incidentListValidation, validate, listIncidents);
router.post('/', createIncidentValidation, validate, createIncident);
router.get('/stats', getIncidentStats);
router.get('/:id', incidentIdValidation, validate, getIncident);
router.patch('/:id', updateIncidentValidation, validate, updateIncident);
router.delete('/:id', incidentIdValidation, validate, deleteIncident);

export default router;
