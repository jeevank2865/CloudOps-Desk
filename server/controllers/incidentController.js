import Incident, { SEVERITIES } from '../models/Incident.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const allowedUpdateFields = ['title', 'description', 'service', 'environment', 'severity', 'status', 'resolutionNotes'];

const buildQuery = (userId, { search, severity, status }) => {
  const filter = { reportedBy: userId };
  if (severity) filter.severity = severity;
  if (status) filter.status = status;
  if (search) {
    const expression = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ title: expression }, { service: expression }];
  }
  return filter;
};

export const listIncidents = async (req, res, next) => {
  try {
    const filter = buildQuery(req.user._id, req.query);
    const sortDirection = req.query.sort === 'asc' ? 1 : -1;
    const incidents = await Incident.find(filter).sort({ createdAt: sortDirection });
    return res.status(200).json({ incidents, count: incidents.length });
  } catch (error) {
    return next(error);
  }
};

export const createIncident = async (req, res, next) => {
  try {
    const { title, description, service, environment, severity } = req.body;
    const incident = await Incident.create({ title, description, service, environment, severity, reportedBy: req.user._id });
    return res.status(201).json({ incident });
  } catch (error) {
    return next(error);
  }
};

export const getIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findOne({ _id: req.params.id, reportedBy: req.user._id });
    if (!incident) return res.status(404).json({ message: 'Incident not found' });
    return res.status(200).json({ incident });
  } catch (error) {
    return next(error);
  }
};

export const updateIncident = async (req, res, next) => {
  try {
    const updates = Object.fromEntries(
      Object.entries(req.body).filter(([field]) => allowedUpdateFields.includes(field)),
    );
    if (!Object.keys(updates).length) {
      return res.status(400).json({ message: 'No permitted update fields provided' });
    }

    const incident = await Incident.findOne({ _id: req.params.id, reportedBy: req.user._id });
    if (!incident) return res.status(404).json({ message: 'Incident not found' });

    Object.assign(incident, updates);
    if (updates.status === 'Resolved' && !incident.resolvedAt) incident.resolvedAt = new Date();
    if (updates.status && updates.status !== 'Resolved') incident.resolvedAt = null;

    await incident.save();
    return res.status(200).json({ incident });
  } catch (error) {
    return next(error);
  }
};

export const deleteIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findOneAndDelete({ _id: req.params.id, reportedBy: req.user._id });
    if (!incident) return res.status(404).json({ message: 'Incident not found' });
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};

export const getIncidentStats = async (req, res, next) => {
  try {
    const [summary] = await Incident.aggregate([
      { $match: { reportedBy: req.user._id } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          open: { $sum: { $cond: [{ $eq: ['$status', 'Open'] }, 1, 0] } },
          inProgress: { $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] } },
          resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } },
          criticalUnresolved: {
            $sum: { $cond: [{ $and: [{ $eq: ['$severity', 'Critical'] }, { $ne: ['$status', 'Resolved'] }] }, 1, 0] },
          },
          severityBuckets: { $push: '$severity' },
        },
      },
    ]);

    const severityDistribution = Object.fromEntries(SEVERITIES.map((severity) => [severity, 0]));
    for (const severity of summary?.severityBuckets || []) severityDistribution[severity] += 1;

    return res.status(200).json({
      totalIncidents: summary?.total || 0,
      openIncidents: summary?.open || 0,
      inProgressIncidents: summary?.inProgress || 0,
      resolvedIncidents: summary?.resolved || 0,
      criticalUnresolvedIncidents: summary?.criticalUnresolved || 0,
      severityDistribution,
    });
  } catch (error) {
    return next(error);
  }
};
