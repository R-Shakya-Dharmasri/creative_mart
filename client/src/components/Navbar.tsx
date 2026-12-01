import { Link } from "react-router-dom";
import { Menu, Moon, Sun, UserRound, X } from "lucide-react";
import { useUserAuth } from "../context/UserAuthContext";
import { useTheme } from "../context/ThemeContext";
import Avatar from "./Avatar";
export default function Navbar({ open, onToggle, admin }: { open: boolean; onToggle: () => void; admin: boolean }) {
  const { theme, toggle } = useTheme();
  const { user, loading } = useUserAuth();
  return <header className="sv-topbar">
    <div className="sv-top-left"><button type="button" className="sv-icon-button sv-menu-button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="sv-navigation" onClick={onToggle}>{open ? <X size={22}/> : <Menu size={22}/>}</button><Link className="sv-brand" to="/" aria-label="SriVora home"><img src="/images/srivora-logo.png" alt="SriVora"/></Link><span className="sv-top-divider"/><span className="sv-top-caption">{admin ? "Administration" : "Creative workspace"}</span></div>
    <div className="sv-top-actions"><button type="button" className="sv-icon-button" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} onClick={toggle}>{theme === "dark" ? <Sun size={20}/> : <Moon size={20}/>}</button>
      {!admin && !loading && (user ? <Link to="/profile" className="sv-account-link" aria-label="My profile"><Avatar name={user.name} photo={user.photoUrl}/><span className="sv-account-name">{user.name}</span></Link> : <><Link className="sv-login" to="/login"><UserRound size={17}/> <span>Login</span></Link><Link className="sv-primary" to="/register">Sign up</Link></>)}
      {admin && <Link className="sv-login" to="/">Public site</Link>}
    </div>
  </header>;
}
