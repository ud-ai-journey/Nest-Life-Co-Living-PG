import { Suspense, lazy } from 'react';
import { PROPERTY_LIST } from './data/nestlife';
import { HomePage } from './pages/HomePage';
import { PropertyPage } from './pages/PropertyPage';
import { GUIDES, GuidePage } from './pages/GuidePage';

// Owner tools are loaded only when opened, so they never slow down the public site.
const QrPage = lazy(() => import('./pages/QrPage').then((m) => ({ default: m.QrPage })));
const ResidentsPage = lazy(() => import('./pages/ResidentsPage').then((m) => ({ default: m.ResidentsPage })));
const InvoicePage = lazy(() => import('./pages/InvoicePage').then((m) => ({ default: m.InvoicePage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));

/** Tiny path router: "/" is home, "/<slug>" a property page, "/qr" and "/admin" owner tools. */
export default function App() {
  // Invoice links carry a case-sensitive private token, so read them before lowercasing.
  const inv = /^\/invoice\/([\w-]+)\/?$/.exec(window.location.pathname);
  if (inv) return <Suspense fallback={null}><InvoicePage token={inv[1]} /></Suspense>;
  const slug = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (slug === 'qr') return <Suspense fallback={null}><QrPage /></Suspense>;
  if (slug === 'residents') return <Suspense fallback={null}><ResidentsPage /></Suspense>;
  if (slug === 'admin') return <Suspense fallback={null}><AdminPage /></Suspense>;
  const guide = GUIDES.find((g) => g.slug === slug);
  if (guide) return <GuidePage key={guide.slug} guide={guide} />;
  const property = PROPERTY_LIST.find((p) => p.slug === slug);
  return property ? <PropertyPage key={property.id} property={property} /> : <HomePage />;
}
