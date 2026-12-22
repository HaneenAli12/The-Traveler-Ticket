import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { LanguageProvider } from './i18n/LanguageContext';
import LogoIntro from './components/LogoIntro';
import MainLayout from './components/layout/MainLayout';
import RouteFallback from './components/common/RouteFallback';
import HomePage from './pages/Home/HomePage';

const CategoryPage = lazy(() => import('./pages/Destinations/CategoryPage'));
const CountryPage = lazy(() => import('./pages/Country/CountryPage'));
const ProgramDetailsPage = lazy(() => import('./pages/ProgramDetails/ProgramDetailsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFound/NotFoundPage'));

function withSuspense(element) {
  return <Suspense fallback={<RouteFallback />}>{element}</Suspense>;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <LanguageProvider>
      <LogoIntro />
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/destinations/:categoryId" element={withSuspense(<CategoryPage />)} />
            <Route path="/destinations/:categoryId/:countryId" element={withSuspense(<CountryPage />)} />
            <Route path="/destinations/:categoryId/:countryId/:programId" element={withSuspense(<ProgramDetailsPage />)} />
            <Route path="*" element={withSuspense(<NotFoundPage />)} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}
