import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./components/PrivateRoute";
import Navbar from "./components/Navbar";

import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import BranchAnalytics from "./pages/BranchAnalytics";
import CompanyAnalytics from "./pages/CompanyAnalytics";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
          <Navbar />
          <div className="flex-grow pt-16">
            <Routes>
              <Route path="/" element={<Login />} />
              <Route path="/register" element={<Register />} />

              <Route
                path="/admin"
                element={
                  <PrivateRoute role="ADMIN">
                    <AdminDashboard />
                  </PrivateRoute>
                }
              />

              <Route
                path="/student"
                element={
                  <PrivateRoute role="STUDENT">
                    <StudentDashboard />
                  </PrivateRoute>
                }
              />

              <Route
                path="/admin/branch-analytics"
                element={<BranchAnalytics />}
              />

              <Route
                path="/admin/company-analytics"
                element={<CompanyAnalytics />}
              />
            </Routes>
          </div>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;