import { Activity, ArrowLeft, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { lazy, Suspense } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorState, Loading, PageHeader } from './components/UI';
import { AuthProvider, useAuth } from './context/AuthContext';
import AppLayout from './layouts/AppLayout';
import AuthPage from './pages/AuthPages';
const Dashboard = lazy(() => import('./pages/Dashboard'));
const IncidentList = lazy(() => import('./pages/Incidents').then((module) => ({ default: module.IncidentList })));
const IncidentForm = lazy(() => import('./pages/Incidents').then((module) => ({ default: module.IncidentForm })));
const IncidentDetail = lazy(() => import('./pages/Incidents').then((module) => ({ default: module.IncidentDetail })));
import { date } from './utils/format';

function Protected() { const { user, loading, sessionError, retrySession } = useAuth(); if (loading) return <Loading/>; if (sessionError) return <ErrorState message={sessionError} retry={retrySession}/>; return user ? <AppLayout/> : <Navigate to="/login" replace/>; }
function Profile() { const { user } = useAuth(); return <><PageHeader eyebrow="ACCOUNT" title="Your profile" description="Your account information and workspace details."/><div className="card profile-card"><div className="profile-intro"><span className="profile-avatar">{user.name.charAt(0).toUpperCase()}</span><div><h2>{user.name}</h2><p>Workspace member</p></div></div><div className="profile-fields"><div><UserRound size={18}/><span>Full name<strong>{user.name}</strong></span></div><div><Mail size={18}/><span>Email address<strong>{user.email}</strong></span></div><div><ShieldCheck size={18}/><span>Member since<strong>{date(user.createdAt)}</strong></span></div></div></div></>; }
function NotFound() { return <div className="not-found"><span className="brand-mark"><Activity size={22}/></span><div className="eyebrow">404 ERROR</div><h1>Page not found</h1><p>The page you’re looking for doesn’t exist or has moved.</p><Link className="button primary" to="/"><ArrowLeft size={16}/> Back to overview</Link></div>; }
export default function App() { return <BrowserRouter><AuthProvider><Suspense fallback={<Loading/>}><Routes><Route path="/login" element={<AuthPage/>}/><Route path="/register" element={<AuthPage register/>}/><Route element={<Protected/>}><Route index element={<Dashboard/>}/><Route path="incidents" element={<IncidentList/>}/><Route path="incidents/new" element={<IncidentForm/>}/><Route path="incidents/:id" element={<IncidentDetail/>}/><Route path="incidents/:id/edit" element={<IncidentForm edit/>}/><Route path="profile" element={<Profile/>}/></Route><Route path="*" element={<NotFound/>}/></Routes></Suspense></AuthProvider></BrowserRouter>; }
