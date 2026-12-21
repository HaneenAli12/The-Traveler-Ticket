import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { LanguageProvider } from './i18n/LanguageContext';
import LogoIntro from './components/LogoIntro';
import MainLayout from './components/layout/MainLayout';
import HomePage from './pages/Home/HomePage';
import CategoryPage from './pages/Destinations/CategoryPage';
import CountryPage from './pages/Country/CountryPage';
import ProgramDetailsPage from './pages/ProgramDetails/ProgramDetailsPage';
import NotFoundPage from './pages/NotFound/NotFoundPage';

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
            <Route path="/destinations/:categoryId" element={<CategoryPage />} />
            <Route path="/destinations/:categoryId/:countryId" element={<CountryPage />} />
            <Route path="/destinations/:categoryId/:countryId/:programId" element={<ProgramDetailsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}
