import { Suspense } from "react";
import { useRoutes, Routes, Route, Navigate } from "react-router-dom";
import Home from "./components/home";
import LandingPage from "./pages/landing";
import AuthPage from "./pages/auth";
import ProfilePage from "./pages/profile";
import SettingsPage from "./pages/settings";
import UsersPage from "./pages/users";
import { useAuth } from "./contexts/AuthContext";
import routes from "tempo-routes";

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <Suspense fallback={<p>Loading...</p>}>
      <>
        <Routes>
          <Route
            path="/"
            element={
              user ? (
                <Home
                  isAuthenticated={true}
                  user={{
                    name: user.user_metadata?.name || user.email || "User",
                    email: user.email || "",
                    avatar: user.user_metadata?.avatar_url,
                  }}
                />
              ) : (
                <LandingPage />
              )
            }
          />
          <Route path="/landing" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route
            path="/dashboard"
            element={
              user ? (
                <Home
                  isAuthenticated={true}
                  user={{
                    name: user.user_metadata?.name || user.email || "User",
                    email: user.email || "",
                    avatar: user.user_metadata?.avatar_url,
                  }}
                />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/profile"
            element={user ? <ProfilePage /> : <Navigate to="/auth" replace />}
          />
          <Route
            path="/settings"
            element={user ? <SettingsPage /> : <Navigate to="/auth" replace />}
          />
          <Route
            path="/users"
            element={user ? <UsersPage /> : <Navigate to="/auth" replace />}
          />
        </Routes>
        {import.meta.env.VITE_TEMPO === "true" && useRoutes(routes)}
      </>
    </Suspense>
  );
}

export default App;
