import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Login } from './pages/Login';

// Parent Pages
import { ParentDashboard } from './pages/parent/ParentDashboard';
import { ScreenTime } from './pages/parent/ScreenTime';
import { GamingInsights } from './pages/parent/GamingInsights';
import { SmartSchedule } from './pages/parent/SmartSchedule';
import { GameControl } from './pages/parent/GameControl';
import { Alerts } from './pages/parent/Alerts';
import { HealthyGuardian } from './pages/parent/HealthyGuardian';
import { Settings } from './pages/parent/Settings';

// Child Pages
import { ChildDashboard } from './pages/child/ChildDashboard';
import { MyGames } from './pages/child/MyGames';
import { GamingTime } from './pages/child/GamingTime';
import { MyRequests } from './pages/child/MyRequests';
import { MyInsights } from './pages/child/MyInsights';
import { ChildSettings } from './pages/child/ChildSettings';

// Route Guards
const ProtectedParentRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isParent, loading } = useAuth();
  if (loading) return null;
  if (!user || !isParent) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const ProtectedChildRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isChild, loading } = useAuth();
  if (loading) return null;
  if (!user || !isChild) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

export const App: React.FC = () => {
  const { user, isParent, isChild } = useAuth();

  return (
    <Routes>
      <Route
        path="/"
        element={
          user ? (
            isParent ? (
              <Navigate to="/parent/dashboard" replace />
            ) : (
              <Navigate to="/child/dashboard" replace />
            )
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route path="/login" element={<Login />} />

      {/* Parent Routes */}
      <Route
        path="/parent/dashboard"
        element={
          <ProtectedParentRoute>
            <ParentDashboard />
          </ProtectedParentRoute>
        }
      />
      <Route
        path="/parent/screentime"
        element={
          <ProtectedParentRoute>
            <ScreenTime />
          </ProtectedParentRoute>
        }
      />
      <Route
        path="/parent/insights"
        element={
          <ProtectedParentRoute>
            <GamingInsights />
          </ProtectedParentRoute>
        }
      />
      <Route
        path="/parent/schedule"
        element={
          <ProtectedParentRoute>
            <SmartSchedule />
          </ProtectedParentRoute>
        }
      />
      <Route
        path="/parent/game-control"
        element={
          <ProtectedParentRoute>
            <GameControl />
          </ProtectedParentRoute>
        }
      />
      <Route
        path="/parent/alerts"
        element={
          <ProtectedParentRoute>
            <Alerts />
          </ProtectedParentRoute>
        }
      />
      <Route
        path="/parent/guardian"
        element={
          <ProtectedParentRoute>
            <HealthyGuardian />
          </ProtectedParentRoute>
        }
      />
      <Route
        path="/parent/settings"
        element={
          <ProtectedParentRoute>
            <Settings />
          </ProtectedParentRoute>
        }
      />

      {/* Child Routes */}
      <Route
        path="/child/dashboard"
        element={
          <ProtectedChildRoute>
            <ChildDashboard />
          </ProtectedChildRoute>
        }
      />
      <Route
        path="/child/games"
        element={
          <ProtectedChildRoute>
            <MyGames />
          </ProtectedChildRoute>
        }
      />
      <Route
        path="/child/screentime"
        element={
          <ProtectedChildRoute>
            <GamingTime />
          </ProtectedChildRoute>
        }
      />
      <Route
        path="/child/requests"
        element={
          <ProtectedChildRoute>
            <MyRequests />
          </ProtectedChildRoute>
        }
      />
      <Route
        path="/child/insights"
        element={
          <ProtectedChildRoute>
            <MyInsights />
          </ProtectedChildRoute>
        }
      />
      <Route
        path="/child/settings"
        element={
          <ProtectedChildRoute>
            <ChildSettings />
          </ProtectedChildRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
