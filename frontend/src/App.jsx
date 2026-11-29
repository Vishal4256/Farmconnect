import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ShieldAlert, ArrowRight } from 'lucide-react';
import { AuthProvider, useAuth, getDashboardPathByRole } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PriceComparisonModal from './components/PriceComparisonModal';

import HomePage from './pages/HomePage';
import MarketplacePage from './pages/MarketplacePage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartCheckoutPage from './pages/CartCheckoutPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';

import FarmerDashboard from './dashboards/FarmerDashboard';
import ConsumerDashboard from './dashboards/ConsumerDashboard';
import AdminDashboard from './dashboards/AdminDashboard';

function AuthLoadingScreen() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-white">
      <div className="w-9 h-9 border-[3px] border-[#176B45] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function UnauthorizedAccess({ role }) {
  const ownDashboard = getDashboardPathByRole(role);
  return (
    <div className="min-h-[70vh] bg-[#F8FAF9] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-2xl border border-[#E5E7EB] p-8 text-center space-y-4 shadow-xs">
        <div className="w-12 h-12 rounded-full bg-red-50 text-[#DC2626] flex items-center justify-center mx-auto border border-red-200">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-extrabold text-[#1F2937] font-['Plus_Jakarta_Sans']">
          Access Denied
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B]">
          Your account role (<span className="font-semibold capitalize text-[#1F2937]">{role}</span>) does not have permission to access this portal.
        </p>
        <div className="flex flex-col sm:flex-row gap-2.5 pt-2 justify-center">
          <Link
            to={ownDashboard}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-[10px] bg-[#176B45] hover:bg-[#125537] text-white text-xs font-semibold transition-colors"
          >
            <span>Go to My Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/marketplace"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-[10px] bg-white hover:bg-[#F8FAF9] border border-[#E5E7EB] text-[#1F2937] text-xs font-semibold transition-colors"
          >
            Browse Marketplace
          </Link>
        </div>
      </div>
    </div>
  );
}

function ProtectedRoute({ children, allowedRoles }) {
  const { role, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <AuthLoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <UnauthorizedAccess role={role} />;
  }

  return children;
}

function PublicOnlyRoute({ children }) {
  const { role, isAuthenticated, loading } = useAuth();

  if (loading) {
    return <AuthLoadingScreen />;
  }

  if (isAuthenticated) {
    return <Navigate to={getDashboardPathByRole(role)} replace />;
  }

  return children;
}

function MainApp() {
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const location = useLocation();
  const isDashboardRoute =
    location.pathname.startsWith('/farmer/dashboard') ||
    location.pathname.startsWith('/consumer/dashboard') ||
    location.pathname.startsWith('/admin/dashboard');

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1F2937]">
      <Navbar onOpenCalculator={() => setCalculatorOpen(true)} />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage onOpenCalculator={() => setCalculatorOpen(true)} />} />
          <Route path="/marketplace" element={<MarketplacePage onOpenCalculator={() => setCalculatorOpen(true)} />} />
          <Route path="/products/:id" element={<ProductDetailPage onOpenCalculator={() => setCalculatorOpen(true)} />} />
          <Route path="/cart" element={<CartCheckoutPage />} />
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicOnlyRoute>
                <RegisterPage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Role-Based Dashboards */}
          <Route
            path="/farmer/dashboard"
            element={
              <ProtectedRoute allowedRoles={['farmer']}>
                <FarmerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/consumer/dashboard"
            element={
              <ProtectedRoute allowedRoles={['consumer']}>
                <ConsumerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {!isDashboardRoute && <Footer onOpenCalculator={() => setCalculatorOpen(true)} />}

      <PriceComparisonModal
        isOpen={calculatorOpen}
        onClose={() => setCalculatorOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: '#FFFFFF',
                color: '#1F2937',
                border: '1px solid #E5E7EB',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: '500',
                boxShadow: '0 8px 20px -4px rgba(15, 23, 42, 0.12)',
              },
              success: {
                iconTheme: {
                  primary: '#16A34A',
                  secondary: '#FFFFFF',
                },
              },
              error: {
                iconTheme: {
                  primary: '#DC2626',
                  secondary: '#FFFFFF',
                },
              },
            }}
          />
          <MainApp />
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}
