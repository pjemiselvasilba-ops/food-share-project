import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import Navbar      from "./components/Navbar";
import ExpiryAlert from "./components/ExpiryAlert";

// ── Auth pages
import Home       from "./pages/Home";
import DonorLogin from "./pages/DonorLogin";
import NGOLogin   from "./pages/NGOLogin";
import AdminLogin from "./pages/AdminLogin";
import Signup     from "./pages/Signup";

// ── Donor pages
import AddFood          from "./pages/donor/AddFood";
import MyDonations      from "./pages/donor/MyDonations";
import IncomingRequests from "./pages/donor/IncomingRequests";

// ── NGO pages
import AvailableFood from "./pages/ngo/AvailableFood";
import MyRequests    from "./pages/ngo/MyRequests";
import FoodMap       from "./pages/ngo/FoodMap";
import FoodGallery   from "./pages/ngo/FoodGallery";

// ── Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import DownloadReport from "./pages/admin/DownloadReport";

// ── Chat page
import ChatBox from "./pages/chat/ChatBox";

// ─────────────────────────────────────────
// Protected Route
// ─────────────────────────────────────────
const ProtectedRoute = ({ children, allowedRole }) => {
  const { user, loading } = useAuth();

  if (loading) return (
    <div style={{
      display: "flex", alignItems: "center",
      justifyContent: "center", height: "80vh",
      color: "#6B7280", fontSize: "15px",
    }}>
      Loading...
    </div>
  );

  if (!user) return <Navigate to="/" replace />;

  if (allowedRole && user.role !== allowedRole) {
    if (user.role === "Donor") return <Navigate to="/donor/my-donations" replace />;
    if (user.role === "NGO")   return <Navigate to="/ngo/available-food" replace />;
    if (user.role === "Admin") return <Navigate to="/admin/dashboard" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
};

// ── Any logged-in user (for chat)
const AuthRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/" replace />;
  return children;
};

// ─────────────────────────────────────────
// App Routes
// ─────────────────────────────────────────
const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <>
      <Navbar />
      <ExpiryAlert />

      <Routes>

        {/* ── Public routes ── */}
        <Route
          path="/"
          element={
            user
              ? user.role === "Donor"
                ? <Navigate to="/donor/my-donations" replace />
                : user.role === "NGO"
                ? <Navigate to="/ngo/available-food" replace />
                : <Navigate to="/admin/dashboard" replace />
              : <Home />
          }
        />
        <Route path="/login/donor" element={<DonorLogin />} />
        <Route path="/login/ngo"   element={<NGOLogin />} />
        <Route path="/login/admin" element={<AdminLogin />} />
        <Route path="/signup"      element={<Signup />} />

        {/* ── Donor routes ── */}
        <Route
          path="/donor/add-food"
          element={
            <ProtectedRoute allowedRole="Donor">
              <AddFood />
            </ProtectedRoute>
          }
        />
        <Route
          path="/donor/my-donations"
          element={
            <ProtectedRoute allowedRole="Donor">
              <MyDonations />
            </ProtectedRoute>
          }
        />
        <Route
          path="/donor/incoming-requests"
          element={
            <ProtectedRoute allowedRole="Donor">
              <IncomingRequests />
            </ProtectedRoute>
          }
        />

        {/* ── NGO routes ── */}
        <Route
          path="/ngo/available-food"
          element={
            <ProtectedRoute allowedRole="NGO">
              <AvailableFood />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ngo/my-requests"
          element={
            <ProtectedRoute allowedRole="NGO">
              <MyRequests />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ngo/food-map"
          element={
            <ProtectedRoute allowedRole="NGO">
              <FoodMap />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ngo/gallery"
          element={
            <ProtectedRoute allowedRole="NGO">
              <FoodGallery />
            </ProtectedRoute>
          }
        />

        {/* ── Admin routes ── */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRole="Admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/download-report"
          element={
            <ProtectedRoute allowedRole="Admin">
              <DownloadReport />
            </ProtectedRoute>
          }
        />

        {/* ── Chat route (any logged-in user) ── */}
        <Route
          path="/chat"
          element={
            <AuthRoute>
              <ChatBox />
            </AuthRoute>
          }
        />

        {/* ── Catch all ── */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </>
  );
};

// ─────────────────────────────────────────
// Root App
// ─────────────────────────────────────────
const App = () => (
  <BrowserRouter>
    <ThemeProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </ThemeProvider>
  </BrowserRouter>
);

export default App;