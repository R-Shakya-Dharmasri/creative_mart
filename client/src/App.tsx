
import { Routes, Route, Link } from "react-router-dom";

import AppShell from "./components/AppShell";
import { ComingSoon, Help } from "./pages/PlatformInfo";
import HeroSection from "./components/HeroSection";

import Home from "./pages/Home";
import TemplateDetails from "./pages/TemplateDetails";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ProtectedAdminRoute from "./components/ProtectedAdminRoute";
import AdminTemplateUpload from "./pages/admin/AdminTemplateUpload";

import UserRegister from "./pages/auth/UserRegister";
import UserLogin from "./pages/auth/UserLogin";

import { Creators, CreatorDetails } from "./pages/marketplace/Creators";
import { Workspace, Profile } from "./pages/marketplace/Workspace";
import { UserGate } from "./pages/marketplace/shared";
import AdminMarketplace from "./pages/marketplace/AdminMarketplace";

function App() {
  return (
    <AppShell>

      {/* Dynamic Navbar */}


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

        <Route path="/templates" element={<Home />} />
        <Route path="/ats-checker" element={<ComingSoon kind="ats" />} />
        <Route path="/gifts" element={<ComingSoon kind="gifts" />} />
        <Route path="/help" element={<Help />} />
        {/* Template Details */}
        <Route
          path="/templates/:id"
          element={<TemplateDetails />}
        />

        <Route path="/creators" element={<Creators />} />
        <Route path="/creators/:id" element={<CreatorDetails />} />
        <Route path="/profile" element={<UserGate><Profile /></UserGate>} />
        <Route path="/seller" element={<UserGate><Workspace /></UserGate>} />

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
          <Route path="/admin/marketplace" element={<AdminMarketplace />} />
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
    </AppShell>
  );
}

export default App;
