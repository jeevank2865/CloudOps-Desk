import { body, param, query } from 'express-validator';
import { ENVIRONMENTS, SEVERITIES, STATUSES } from '../models/Incident.js';

const objectId = param('id').isMongoId().withMessage('Invalid incident identifier');
const optionalText = (field, max) => body(field).optional().isString().trim().isLength({ min: 1, max });

const incidentFields = [
  body('title').trim().isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),
  body('description').trim().isLength({ min: 3, max: 5000 }).withMessage('Description must be between 3 and 5000 characters'),
  body('service').trim().isLength({ min: 1, max: 100 }).withMessage('Service is required and must be at most 100 characters'),
  body('environment').isIn(ENVIRONMENTS).withMessage('Invalid environment'),
  body('severity').isIn(SEVERITIES).withMessage('Invalid severity'),
];

export const createIncidentValidation = incidentFields;

export const updateIncidentValidation = [
  objectId,
  optionalText('title', 200).withMessage('Title must be between 1 and 200 characters'),
  optionalText('description', 5000).withMessage('Description must be between 1 and 5000 characters'),
  optionalText('service', 100).withMessage('Service must be between 1 and 100 characters'),
  body('environment').optional().isIn(ENVIRONMENTS).withMessage('Invalid environment'),
  body('severity').optional().isIn(SEVERITIES).withMessage('Invalid severity'),
  body('status').optional().isIn(STATUSES).withMessage('Invalid status'),
  body('resolutionNotes').optional().isString().trim().isLength({ max: 5000 }).withMessage('Resolution notes must be at most 5000 characters'),
];

export const incidentIdValidation = [objectId];

export const incidentListValidation = [
  query('search').optional().isString().trim().isLength({ max: 100 }).withMessage('Search must be at most 100 characters'),
  query('severity').optional().isIn(SEVERITIES).withMessage('Invalid severity'),
  query('status').optional().isIn(STATUSES).withMessage('Invalid status'),
  query('sort').optional().isIn(['asc', 'desc']).withMessage('Sort must be asc or desc'),
];
