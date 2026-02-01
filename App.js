import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import LandingPage from "@/pages/LandingPage";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import BookingPage from "@/pages/BookingPage";
import ClientDashboard from "@/pages/ClientDashboard";
import AdminDashboard from "@/pages/AdminDashboard";
import AdminServices from "@/pages/AdminServices";

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-leather border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (adminOnly && user.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

function App() {
  return (
    <AuthProvider>
      <div className=\"App min-h-screen bg-background\">
        <div className=\"noise-overlay\"></div>
        <BrowserRouter>
          <Routes>
            <Route path=\"/\" element={<LandingPage />} />
            <Route path=\"/login\" element={<LoginPage />} />
            <Route path=\"/register\" element={<RegisterPage />} />
            <Route path=\"/book\" element={
              <ProtectedRoute>
                <BookingPage />
              </ProtectedRoute>
            } />
            <Route path=\"/dashboard\" element={
              <ProtectedRoute>
                <ClientDashboard />
              </ProtectedRoute>
            } />
            <Route path=\"/admin\" element={
              <ProtectedRoute adminOnly>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path=\"/admin/services\" element={
              <ProtectedRoute adminOnly>
                <AdminServices />
              </ProtectedRoute>
            } />
          </Routes>
        </BrowserRouter>
        <Toaster position=\"top-right\" richColors />
      </div>
    </AuthProvider>
  );
}

export default App;