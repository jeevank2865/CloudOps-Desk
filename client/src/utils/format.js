export const date = (value) => value ? new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value)) : '—';
export const incidentCode = (id) => `INC-${id.slice(-6).toUpperCase()}`;
export const severities = ['Low', 'Medium', 'High', 'Critical'];
export const statuses = ['Open', 'In Progress', 'Resolved'];
export const environments = ['Production', 'Testing', 'Development'];
