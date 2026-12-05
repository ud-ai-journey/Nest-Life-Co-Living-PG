import { Suspense, lazy } from 'react';
import { PROPERTY_LIST } from './data/nestlife';
import { HomePage } from './pages/HomePage';
import { PropertyPage } from './pages/PropertyPage';
import { GUIDES, GuidePage } from './pages/GuidePage';

// Owner tools are loaded only when opened, so they never slow down the public site.
const QrPage = lazy(() => import('./pages/QrPage').then((m) => ({ default: m.QrPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));

/** Tiny path router: "/" is home, "/<slug>" a property page, "/qr" and "/admin" owner tools. */
export default function App() {
  const slug = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (slug === 'qr') return <Suspense fallback={null}><QrPage /></Suspense>;
  if (slug === 'admin') return <Suspense fallback={null}><AdminPage /></Suspense>;
  const guide = GUIDES.find((g) => g.slug === slug);
  if (guide) return <GuidePage key={guide.slug} guide={guide} />;
  const property = PROPERTY_LIST.find((p) => p.slug === slug);
  return property ? <PropertyPage key={property.id} property={property} /> : <HomePage />;
}
