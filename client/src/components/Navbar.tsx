import { useEffect, useState } from "react";
import { member } from "../pages/marketplace/shared";

import { Link, useLocation, useNavigate } from "react-router-dom";
import { useUserAuth } from "../context/UserAuthContext";
import { LogOut, UserRound } from "lucide-react";
import FilmStripLogo from "./FilmStripLogo";

export default function Navbar() {
  const { user, loading, logout } = useUserAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [hasSeller, setHasSeller] = useState(false);
  useEffect(() => {
    if (!user) { setHasSeller(false); return; }
    const controller = new AbortController();
    member.get("/seller-status", { signal: controller.signal }).then(({data}) => {
      if (!controller.signal.aborted) setHasSeller(Boolean(data.hasSeller));
    }).catch(() => {});
    const refresh = () => {
      member.get("/seller-status", { signal: controller.signal }).then(({data}) => {
        if (!controller.signal.aborted) setHasSeller(Boolean(data.hasSeller));
      }).catch(() => {});
    };
    window.addEventListener("srivora-seller-changed", refresh);
    return () => { controller.abort(); window.removeEventListener("srivora-seller-changed", refresh); };
  }, [user?.id, location.pathname]);

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  function scrollToTemplates() {
    if (location.pathname === "/") {
      document.getElementById("templates")?.scrollIntoView({
        behavior: "smooth",
      });
    } else {
      navigate("/#templates");

      setTimeout(() => {
        document.getElementById("templates")?.scrollIntoView({
          behavior: "smooth",
        });
      }, 100);
    }
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/90 px-4 py-2 backdrop-blur-xl sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">

        {/* SriVora Animated Logo */}
        <Link
          to="/"
          className="flex shrink-0 items-center"
          aria-label="SriVora Home"
        >
          <FilmStripLogo />
        </Link>

        {/* Navigation Actions */}
        <div className="flex flex-wrap items-center gap-3">

          <Link to="/creators" className="rounded-lg px-3 py-2 font-medium text-violet-300 hover:text-white">Find Creators</Link>
          <Link to="/seller" className="rounded-lg border border-violet-500/40 px-3 py-2 text-sm font-medium text-violet-300 hover:bg-violet-500/10">{user && hasSeller ? "Seller Workspace" : "Become a Seller"}</Link>

          {!loading &&
            (user ? (
              <>
                <Link
                  to="/profile"
                  className="flex items-center gap-2 rounded-lg px-4 py-2 font-medium text-zinc-300 transition hover:text-white"
                >
                  <UserRound size={18} />
                  My Profile
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-lg border border-zinc-700 px-4 py-2 font-medium text-zinc-300 transition hover:border-red-500/50 hover:text-red-400"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-4 py-2 font-medium text-zinc-300 transition hover:text-white"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="rounded-lg border border-violet-500/40 px-4 py-2 font-medium text-violet-300 transition hover:bg-violet-500/10"
                >
                  Sign Up
                </Link>
              </>
            ))}

          <button
            type="button"
            onClick={scrollToTemplates}
            className="hidden rounded-lg bg-violet-600 px-5 py-2 font-medium text-white transition hover:bg-violet-700 sm:inline-block"
          >
            Explore Templates
          </button>

        </div>
      </div>
    </nav>
  );
}
