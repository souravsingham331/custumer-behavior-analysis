import React, { useState } from 'react';
import { Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { Sparkles, Bot, Github, ShieldAlert } from 'lucide-react';
import { useAuth } from './context/AuthContext';

// Components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import CartDrawer from './components/CartDrawer';
import AIChatModal from './components/AIChatModal';

// Customer Pages
import HomePage from './pages/customer/HomePage';
import ProductsPage from './pages/customer/ProductsPage';
import ProductDetailsPage from './pages/customer/ProductDetailsPage';
import RecommendationsPage from './pages/customer/RecommendationsPage';
import OrdersPage from './pages/customer/OrdersPage';
import PurchaseAnalyticsPage from './pages/customer/PurchaseAnalyticsPage';
import ProfilePage from './pages/customer/ProfilePage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import CustomerSegmentationPage from './pages/admin/CustomerSegmentationPage';
import ProductManagementPage from './pages/admin/ProductManagementPage';
import OrderManagementPage from './pages/admin/OrderManagementPage';
import ModelEvaluationPage from './pages/admin/ModelEvaluationPage';
import DatasetUploadPage from './pages/admin/DatasetUploadPage';
import AIInsightsPage from './pages/admin/AIInsightsPage';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4 text-center">
        <div className="glass-card p-8 rounded-3xl border border-rose-500/30 max-w-md space-y-4">
          <ShieldAlert className="w-12 h-12 text-rose-400 mx-auto" />
          <h2 className="text-xl font-bold text-white">Administrator Access Required</h2>
          <p className="text-xs text-slate-400">
            Please log in with an administrator account (e.g. <span className="font-mono text-purple-300">admin@demo.com</span>) to view this console.
          </p>
          <Link
            to="/login"
            className="inline-block px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all shadow-sm"
          >
            Switch to Admin Login &rarr;
          </Link>
        </div>
      </div>
    );
  }
  return children;
};

export const App = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-sky-500 selection:text-white">

      {/* Admin Portal Layout */}
      {isAdminRoute ? (
        <div className="flex flex-1 min-h-screen">
          <Sidebar />
          <main className="flex-1 bg-slate-900/60 overflow-y-auto p-4 sm:p-8">
            <Routes>
              <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
              <Route path="/admin/customers" element={<AdminRoute><CustomerSegmentationPage /></AdminRoute>} />
              <Route path="/admin/products" element={<AdminRoute><ProductManagementPage /></AdminRoute>} />
              <Route path="/admin/orders" element={<AdminRoute><OrderManagementPage /></AdminRoute>} />
              <Route path="/admin/evaluation" element={<AdminRoute><ModelEvaluationPage /></AdminRoute>} />
              <Route path="/admin/dataset" element={<AdminRoute><DatasetUploadPage /></AdminRoute>} />
              <Route path="/admin/ai-insights" element={<AdminRoute><AIInsightsPage /></AdminRoute>} />
            </Routes>
          </main>
        </div>
      ) : (
        /* Customer Storefront Layout */
        <div className="flex flex-col min-h-screen">
          <Navbar onOpenAIChat={() => setIsAIChatOpen(true)} />

          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
            <Routes>
              <Route path="/" element={<HomePage onOpenAIChat={() => setIsAIChatOpen(true)} />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/products/:id" element={<ProductDetailsPage />} />
              <Route path="/recommendations" element={<RecommendationsPage />} />
              <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
              <Route path="/my-analytics" element={<ProtectedRoute><PurchaseAnalyticsPage /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Routes>
          </main>

          {/* Floating AI Shopping Assistant Bubble */}
          <button
            onClick={() => setIsAIChatOpen(true)}
            className="fixed bottom-6 right-6 z-40 p-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-sky-500 text-white shadow-2xl shadow-indigo-500/40 hover:scale-110 transition-transform flex items-center gap-2 group"
            title="Ask NexusAI Assistant"
          >
            <Bot className="w-6 h-6 text-white" />
            <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 text-xs font-bold whitespace-nowrap pl-1">
              Ask AI Assistant
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 border border-slate-900 absolute top-1 right-1 animate-pulse"></span>
          </button>

          {/* Slide-over Cart Drawer */}
          <CartDrawer />

          {/* AI Chat Modal */}
          <AIChatModal isOpen={isAIChatOpen} onClose={() => setIsAIChatOpen(false)} />

          {/* Footer */}
          <footer className="border-t border-slate-800/80 bg-slate-950/80 py-8 mt-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-400" />
                <span className="text-slate-300 font-semibold">NexusAI</span>
                <span>• AI-Powered Customer Purchase Analytics & Recommendation System</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-slate-400">Collaborative • Content-Based • Association • RFM</span>
              </div>
            </div>
          </footer>
        </div>
      )}

    </div>
  );
};

export default App;
