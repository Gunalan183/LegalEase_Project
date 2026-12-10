import { BrowserRouter as Router, Navigate, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

import Home from './pages/public/Home';
import About from './pages/public/About';
import Contact from './pages/public/Contact';
import Articles from './pages/public/Articles';
import LawyerList from './pages/client/LawyerList';
import LawyerDetails from './pages/client/LawyerDetails';
import BookAppointment from './pages/client/BookAppointment';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Profile from './pages/shared/Profile';

import ClientDashboard from './pages/client/ClientDashboard';
import ClientAppointments from './pages/client/ClientAppointments';
import ClientCases from './pages/client/ClientCases';
import ClientDocuments from './pages/client/ClientDocuments';

import LawyerDashboard from './pages/lawyer/LawyerDashboard';
import EditProfile from './pages/lawyer/EditProfile';
import LawyerAppointments from './pages/lawyer/LawyerAppointments';
// Placeholder imports - these pages need to be created later
// import LawyerCases from './pages/lawyer/LawyerCases';
// import LawyerAvailability from './pages/lawyer/LawyerAvailability';
// import LawyerProfile from './pages/lawyer/LawyerProfile';

import AdminDashboard from './pages/admin/AdminDashboard';
import LawyerVerification from './pages/admin/LawyerVerification';
import AdminUsers from './pages/admin/AdminUsers';
import AdminLawyers from './pages/admin/AdminLawyers';
import AdminAppointments from './pages/admin/AdminAppointments';
import AdminArticles from './pages/admin/AdminArticles';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff'
            }
          }}
        />

        <Routes>
          {/* Auth Routes - No Layout */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Public Routes - With Navbar and Footer */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/articles" element={<Articles />} />
            <Route path="/lawyers" element={<LawyerList />} />
            <Route path="/lawyers/:id" element={<LawyerDetails />} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route
            path="/client"
            element={
              <ProtectedRoute allowedRoles={['client']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<ClientDashboard />} />
            <Route path="lawyers" element={<LawyerList />} />
            <Route path="lawyers/:id" element={<LawyerDetails />} />
            <Route path="appointments/book/:lawyerId" element={<BookAppointment />} />
            <Route path="appointments" element={<ClientAppointments />} />
            <Route path="cases" element={<ClientCases />} />
            <Route path="documents" element={<ClientDocuments />} />
            {/* Placeholder routes - pages to be created */}
            {/* <Route path="cases/:id" element={<CaseDetail basePath="/client/cases" />} /> */}
          </Route>

          <Route
            path="/lawyer"
            element={
              <ProtectedRoute allowedRoles={['lawyer']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<LawyerDashboard />} />
            <Route path="profile/edit" element={<EditProfile />} />
            <Route path="appointments" element={<LawyerAppointments />} />
            {/* Placeholder routes - pages to be created */}
            {/* <Route path="cases" element={<LawyerCases />} /> */}
            {/* <Route path="cases/:id" element={<CaseDetail basePath="/lawyer/cases" />} /> */}
            {/* <Route path="availability" element={<LawyerAvailability />} /> */}
            {/* <Route path="documents" element={<Documents />} /> */}
            {/* <Route path="profile" element={<LawyerProfile />} /> */}
          </Route>

          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="lawyers" element={<AdminLawyers />} />
            <Route path="lawyers/verify" element={<LawyerVerification />} />
            <Route path="appointments" element={<AdminAppointments />} />
            <Route path="articles" element={<AdminArticles />} />
            {/* Placeholder routes - pages to be created */}
            {/* <Route path="cases" element={<AdminCases />} /> */}
            {/* <Route path="cases/:id" element={<CaseDetail basePath="/admin/cases" />} /> */}
          </Route>

          <Route path="*" element={<div className="flex items-center justify-center min-h-screen"><div className="text-center"><h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1><p className="text-gray-600">Page not found</p></div></div>} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
