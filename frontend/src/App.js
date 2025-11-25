import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from './components/ui/sonner';
import './i18n';
import Header from './components/Layout/Header';
import Footer from './components/Layout/Footer';
import CookieBanner from './components/Layout/CookieBanner';
import Home from './pages/Home';
import Solutions from './pages/Solutions';
import Sectors from './pages/Sectors';
import Technologies from './pages/Technologies';
import About from './pages/About';
import Career from './pages/Career';
import Contact from './pages/Contact';
import AdminLogin from './pages/Admin/AdminLogin';
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminContacts from './pages/Admin/AdminContacts';
import './App.css';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/admin" replace />;
};

function App() {
  useEffect(() => {
    const savedLang = localStorage.getItem('language');
    if (savedLang) {
      // Language will be loaded by i18n
    }
  }, []);

  return (
    <HelmetProvider>
      <BrowserRouter>
        <div className="App">
          <Routes>
            {/* Public Routes */}
            <Route
              path="/*"
              element={
                <>
                  <Header />
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/cozumler" element={<Solutions />} />
                    <Route path="/sektorler" element={<Sectors />} />
                    <Route path="/teknolojiler" element={<Technologies />} />
                    <Route path="/hakkimizda" element={<About />} />
                    <Route path="/kariyer" element={<Career />} />
                    <Route path="/iletisim" element={<Contact />} />
                  </Routes>
                  <Footer />
                  <CookieBanner />
                </>
              }
            />

            {/* Admin Routes */}
            <Route path="/admin" element={<AdminLogin />} />
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/contacts"
              element={
                <ProtectedRoute>
                  <AdminContacts />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/solutions"
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/sectors"
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/careers"
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/references"
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
          </Routes>

          <Toaster position="top-right" richColors />
        </div>
      </BrowserRouter>
    </HelmetProvider>
  );
}

export default App;
