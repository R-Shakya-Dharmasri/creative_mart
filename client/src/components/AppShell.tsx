import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Home, LayoutGrid, Users, Store, Gift, ScanText, CircleHelp, LogOut, UserRound, ChevronRight, ShieldCheck, Upload, LayoutDashboard, X } from "lucide-react";
import Navbar from "./Navbar";
import { useUserAuth } from "../context/UserAuthContext";
import { member } from "../pages/marketplace/shared";
import { logoutAdmin } from "../services/authService";
export default function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation(); const navigate = useNavigate();
  const { user, logout } = useUserAuth();
  const [open, setOpen] = useState(false); const [seller, setSeller] = useState<{ id: string; hasSeller: boolean } | null>(null);
  const sidebar = useRef<HTMLElement>(null);
  const admin = location.pathname === "/admin" || location.pathname.startsWith("/admin/");
  const adminLogin = location.pathname === "/admin/login";
  const userId = user?.id;
  useEffect(() => { if (!userId) return; const c = new AbortController(); const refresh = () => { member.get("/seller-status", { signal: c.signal }).then(({ data }) => { if (!c.signal.aborted) setSeller({ id: userId, hasSeller: Boolean(data.hasSeller) }); }).catch(() => {}); }; refresh(); window.addEventListener("srivora-seller-changed", refresh); return () => { c.abort(); window.removeEventListener("srivora-seller-changed", refresh); }; }, [userId, location.pathname]);
  useEffect(() => { if (!open) return; const handler = (event: KeyboardEvent) => {
      if (!window.matchMedia("(max-width:900px)").matches) return;
      if (event.key === "Escape") { setOpen(false); document.querySelector<HTMLButtonElement>(".sv-menu-button")?.focus(); }
      if (event.key === "Tab") {
        const links = sidebar.current?.querySelectorAll<HTMLElement>("a[href],button:not([disabled])");
        if (!links?.length) return;
        const first = links[0], last = links[links.length-1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    }; window.addEventListener("keydown", handler); return () => window.removeEventListener("keydown", handler); }, [open]);
  useEffect(() => { if (open) sidebar.current?.querySelector<HTMLButtonElement>("button")?.focus(); }, [open]);
  const close = () => setOpen(false);
  const publicItems = [{ to: "/", label: "Overview", icon: Home }, { to: "/templates", label: "Templates", icon: LayoutGrid }, { to: "/creators", label: "Find creators", icon: Users }, { to: "/seller", label: seller?.id === userId && seller?.hasSeller ? "Seller workspace" : "Become a seller", icon: Store }];
  const navItems = admin ? (adminLogin ? [{ to: "/admin/login", label: "Admin sign in", icon: ShieldCheck }] : [{ to: "/admin", label: "Dashboard", icon: LayoutDashboard }, { to: "/admin/templates/new", label: "Upload assets", icon: Upload }, { to: "/admin/marketplace", label: "Manage creators", icon: Users }]) : publicItems;
  const navLink = (item: typeof publicItems[number]) => <NavLink key={item.to} to={item.to} end={item.to === "/" || item.to === "/admin"} onClick={close} className={({ isActive }) => `sv-nav-link${isActive ? " active" : ""}`}><item.icon size={19}/><span>{item.label}</span><ChevronRight className="sv-nav-arrow" size={15}/></NavLink>;
  return <div className="sv-app"><a href="#sv-main" className="sv-skip">Skip to content</a><Navbar open={open} onToggle={() => setOpen(v => !v)} admin={admin}/><div className="sv-layout">
    {open && <button type="button" className="sv-backdrop" aria-label="Close navigation" onClick={close}/>}
    <aside ref={sidebar} id="sv-navigation" className={`sv-sidebar${open ? " is-open" : ""}`} aria-label={admin ? "Admin navigation" : "Main navigation"}><div className="sv-mobile-side-heading"><strong>Navigation</strong><button className="sv-icon-button" type="button" aria-label="Close navigation" onClick={close}><X size={20}/></button></div><nav className="sv-side-nav"><p className="sv-nav-label">{admin ? "Management" : "Discover"}</p>{navItems.map(navLink)}
      {!admin && <><p className="sv-nav-label">Tools</p>{[{to:"/ats-checker", label:"ATS checker", icon:ScanText},{to:"/gifts",label:"Digital gifts",icon:Gift}].map(item=><NavLink key={item.to} to={item.to} onClick={close} className={({isActive})=>`sv-nav-link${isActive ? " active" : ""}`}><item.icon size={19}/><span>{item.label}</span><span className="sv-soon">Soon</span></NavLink>)}<p className="sv-nav-label">Account</p>{user && navLink({to:"/profile",label:"My profile",icon:UserRound})}{navLink({to:"/help",label:"Help & support",icon:CircleHelp})}</>}
    </nav><div className="sv-side-bottom">{(admin ? !adminLogin : !!user) && <button className="sv-nav-link sv-logout" type="button" onClick={()=>{close(); if(admin){logoutAdmin();navigate("/admin/login",{replace:true});}else{logout();navigate("/",{replace:true});}}}><LogOut size={19}/><span>Log out</span></button>}{admin ? <Link className="sv-nav-link" to="/" onClick={close}><Home size={19}/><span>Public site</span></Link> : <div className="sv-side-note"><span className="sv-status-dot"/> Create beyond boundaries.</div>}</div></aside>
    <div id="sv-main" className="sv-content" tabIndex={-1}><RouteScroll/>{children}<footer className="sv-footer"><span>© {new Date().getFullYear()} SriVora</span><span>Creative resources · Independent creators</span><Link to="/help">Help & support</Link></footer></div></div></div>;
}
function RouteScroll(){ const {pathname,hash}=useLocation(); useEffect(()=>{ if(hash){ const id=hash.slice(1); requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView()); } else window.scrollTo({top:0,behavior:"auto"}); },[pathname,hash]);return null; }
