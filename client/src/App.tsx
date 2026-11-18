
import { Routes, Route, Link } from "react-router-dom";

import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";

import Home from "./pages/Home";
import TemplateDetails from "./pages/TemplateDetails";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ProtectedAdminRoute from "./components/ProtectedAdminRoute";
import AdminTemplateUpload from "./pages/admin/AdminTemplateUpload";

import UserRegister from "./pages/auth/UserRegister";
import UserLogin from "./pages/auth/UserLogin";

function App() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">

      {/* Dynamic Navbar */}
      <Navbar />

      {/* Page Routes */}
      <Routes>

        {/* Homepage */}
        <Route
          path="/"
          element={
            <>
              {/* New Animated Hero Section */}
              <HeroSection />

              {/* Existing Templates Section */}
              <section id="templates">
                <Home />
              </section>
            </>
          }
        />

        {/* Template Details */}
        <Route
          path="/templates/:id"
          element={<TemplateDetails />}
        />

        {/* User Authentication */}
        <Route
          path="/login"
          element={<UserLogin />}
        />

        <Route
          path="/register"
          element={<UserRegister />}
        />

        {/* Public Admin Login */}
        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        {/* Protected Admin Routes */}
        <Route element={<ProtectedAdminRoute />}>
          <Route
            path="/admin"
            element={<AdminDashboard />}
          />

          <Route
            path="/admin/templates/new"
            element={<AdminTemplateUpload />}
          />
        </Route>

        {/* 404 Page */}
        <Route
          path="*"
          element={
            <div className="py-32 text-center">
              <h1 className="text-4xl font-bold">
                404 - Page Not Found
              </h1>

              <Link
                to="/"
                className="mt-6 inline-block text-violet-400"
              >
                Return Home
              </Link>
            </div>
          }
        />

      </Routes>
    </div>
  );
}

export default App;
