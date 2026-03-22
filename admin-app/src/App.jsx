import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Context
import { AuthProvider } from './context/AuthContext';

// Components
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import PendingProducts from './pages/PendingProducts';
import AllProducts from './pages/AllProducts';
import AllSellers from './pages/AllSellers';
import AllCustomers from './pages/AllCustomers';
import AllOrders from './pages/AllOrders';
import Negotiations from './pages/Negotiations';
import DeletedProducts from './pages/DeletedProducts';
import Profile from './pages/Profile';

const Layout = ({ children }) => {
  const location = useLocation();
  const [mobileSidebarOpen, setMobileSidebarOpen] = React.useState(false);
  const isAuthPage = location.pathname === '/login';

  if (isAuthPage) {
    return (
      <div className="font-outfit min-h-screen bg-[#1e293b] flex items-center justify-center p-4">
        {children}
      </div>
    );
  }

  return (
    <div className="font-outfit flex min-h-screen bg-slate-50/50 text-slate-900">
      <Sidebar isOpen={mobileSidebarOpen} onClose={() => setMobileSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar onMenuClick={() => setMobileSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1e293b',
              color: '#fff',
              borderRadius: '0.75rem',
              padding: '0.75rem 1rem',
              fontSize: '0.8rem',
              fontFamily: 'Outfit, sans-serif',
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            }
          }}
        />
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />

          {/* Protected Routes */}
          <Route path="/" element={
            <ProtectedRoute>
              <Layout><Navigate to="/dashboard" replace /></Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Layout><Dashboard /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/pending-products" element={
            <ProtectedRoute>
              <Layout><PendingProducts /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/all-products" element={
            <ProtectedRoute>
              <Layout><AllProducts /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/sellers" element={
            <ProtectedRoute>
              <Layout><AllSellers /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/customers" element={
            <ProtectedRoute>
              <Layout><AllCustomers /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/orders" element={
            <ProtectedRoute>
              <Layout><AllOrders /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/negotiations" element={
            <ProtectedRoute>
              <Layout><Negotiations /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/deleted-products" element={
            <ProtectedRoute>
              <Layout><DeletedProducts /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/profile" element={
            <ProtectedRoute>
              <Layout><Profile /></Layout>
            </ProtectedRoute>
          } />

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
