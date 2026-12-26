
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";

import DashboardLayout from "./layouts/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import ModulePage from "./pages/ModulePage";
import NotesPage from "./pages/NotesPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AssignmentsPage from "./pages/AssignmentsPage";
import SubmissionPage from "./pages/SubmissionPage";
import CommunityPage from "./pages/CommunityPage";
import EventsPage from "./pages/EventsPage";
import HelpdeskPage from "./pages/HelpdeskPage";
import AdminDashboard from "./pages/AdminDashboard";
import { NotificationProvider } from "./context/NotificationContext";
// Protect dashboard pages
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();

  return isAuthenticated
    ? children
    : <Navigate to="/login" replace />;
}

// Redirect logged-in users away from auth pages
function GuestRoute({ children }) {
  const { isAuthenticated } = useAuth();

  return isAuthenticated
    ? <Navigate to="/" replace />
    : children;
}
function DashboardHome() {
  const { user } = useAuth();

  return user?.role === "admin"
    ? <AdminDashboard />
    : <Dashboard />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Authentication pages */}
      <Route
        path="/login"
        element={
          <GuestRoute>
            <Login />
          </GuestRoute>
        }
      />

      <Route
        path="/register"
        element={
          <GuestRoute>
            <Register />
          </GuestRoute>
        }
      />

      {/* Protected dashboard */}
      <Route
  path="/"
  element={
    <ProtectedRoute>
      <DashboardLayout>
        <DashboardHome />
      </DashboardLayout>
    </ProtectedRoute>
  }
/>

      <Route
        path="/notes"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <NotesPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

     <Route
  path="/assignments"
  element={
    <ProtectedRoute>
      <DashboardLayout>
        <AssignmentsPage />
      </DashboardLayout>
    </ProtectedRoute>
  }
/>
<Route
  path="/submissions"
  element={
    <ProtectedRoute>
      <DashboardLayout>
        <SubmissionPage />
      </DashboardLayout>
    </ProtectedRoute>
  }
/>

      <Route
        path="/community"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <CommunityPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route
  path="/events"
  element={
    <ProtectedRoute>
      <DashboardLayout>
        <EventsPage />
      </DashboardLayout>
    </ProtectedRoute>
  }
/>

      <Route
        path="/helpdesk"
        element={
          <ProtectedRoute>
            <DashboardLayout>
             <HelpdeskPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <ModulePage module="settings" />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <AppRoutes />
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
