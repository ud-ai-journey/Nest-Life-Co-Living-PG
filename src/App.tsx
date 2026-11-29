import { PROPERTY_LIST } from './data/nestlife';
import { HomePage } from './pages/HomePage';
import { PropertyPage } from './pages/PropertyPage';

/** Tiny path router: "/" is the home page, "/<slug>" is a property page. */
export default function App() {
  const slug = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  const property = PROPERTY_LIST.find((p) => p.slug === slug);
  return property ? <PropertyPage key={property.id} property={property} /> : <HomePage />;
}
