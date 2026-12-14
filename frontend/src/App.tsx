import React, { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useApp } from "./context/AppContext";
import { AppShell } from "./components/layout/AppShell";
import { FullPageSpinner } from "./components/ui";

// Route-level code splitting keeps the landing page light and loads charts only where needed
const LandingPage = lazy(() => import("./pages/LandingPage"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const ChatPage = lazy(() => import("./pages/ChatPage"));
const MoodPage = lazy(() => import("./pages/MoodPage"));
const InsightsPage = lazy(() => import("./pages/InsightsPage"));
const CalmPage = lazy(() => import("./pages/CalmPage"));
const CampusPage = lazy(() => import("./pages/CampusPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const AdminPanel = lazy(() => import("./pages/AdminPanel"));
const LoginPage = lazy(() => import("./pages/AuthPages").then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import("./pages/AuthPages").then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() => import("./pages/AuthPages").then((m) => ({ default: m.ForgotPasswordPage })));

const BootScreen = () => (
  <div className="flex min-h-dvh items-center justify-center bg-canvas">
    <FullPageSpinner />
  </div>
);

// Private Route wrapper
const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, loading } = useApp();
  if (loading) return <BootScreen />;
  return token ? <>{children}</> : <Navigate to="/login" replace />;
};

// Admin Route wrapper
const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, token, loading } = useApp();
  if (loading) return <FullPageSpinner />;
  if (!token) return <Navigate to="/login" replace />;
  return user?.role === "admin" ? <>{children}</> : <Navigate to="/dashboard" replace />;
};

function App() {
  return (
    <Suspense fallback={<BootScreen />}>
      <Routes>
        {/* Public Views */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* Protected Views share the application shell */}
        <Route
          element={
            <PrivateRoute>
              <AppShell />
            </PrivateRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/mood" element={<MoodPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/calm" element={<CalmPage />} />
          <Route path="/campus" element={<CampusPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminPanel />
              </AdminRoute>
            }
          />
        </Route>

        {/* Catch-all Redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
