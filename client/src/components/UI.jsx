import { AlertCircle, ArrowRight, Inbox, LoaderCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { date, incidentCode } from '../utils/format';

export function Badge({ value }) { return <span className={`badge badge-${value.toLowerCase().replaceAll(' ', '-')}`}><span className="badge-dot" />{value}</span>; }
export function Loading() { return <div className="state"><LoaderCircle className="spin" size={24}/><p>Loading...</p></div>; }
export function ErrorState({ message, retry }) { return <div className="state error-state"><AlertCircle size={24}/><p>{message}</p>{retry && <button className="button secondary" onClick={retry}>Try again</button>}</div>; }
export function Empty({ title = 'No incidents found', text = 'There are no incidents to show right now.', action }) { return <div className="state"><div className="empty-icon"><Inbox size={23}/></div><h3>{title}</h3><p>{text}</p>{action}</div>; }
export function IncidentTable({ incidents }) { return <div className="table-wrap"><table><thead><tr><th>Incident</th><th>Service</th><th>Severity</th><th>Status</th><th>Created</th><th></th></tr></thead><tbody>{incidents.map((item) => <tr key={item._id}><td><Link className="incident-link" to={`/incidents/${item._id}`}>{item.title}</Link><span className="incident-id">{incidentCode(item._id)}</span></td><td>{item.service}</td><td><Badge value={item.severity}/></td><td><Badge value={item.status}/></td><td>{date(item.createdAt)}</td><td><Link className="row-arrow" aria-label={`View ${item.title}`} to={`/incidents/${item._id}`}><ArrowRight size={16}/></Link></td></tr>)}</tbody></table></div>; }
export function PageHeader({ eyebrow, title, description, action }) { return <div className="page-header"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1><p>{description}</p></div>{action}</div>; }
