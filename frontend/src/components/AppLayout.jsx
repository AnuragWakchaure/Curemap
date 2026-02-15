import React, { useState, useEffect } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { FaDna } from "react-icons/fa";

// --- FIX: Removed all react-icon imports ---
// Replaced with inline SVGs to prevent build errors.

// --- INLINE SVG ICON COMPONENTS ---
const IconHome = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
);
const IconUpload = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
);
const IconActivity = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
);
const IconUser = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
);
const IconLogOut = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
);
const IconMenu = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
);
const IconSearch = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400 mr-2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
);
const IconDatabase = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>
);
const IconDna = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 10c3.3 0 3.3 4 6.6 4s3.3-4 6.6-4"></path><path d="M4.5 14c3.3 0 3.3-4 6.6-4s3.3 4 6.6 4"></path><path d="M17.7 7.7c.7-.7 1.2-1.6.2-2.6-.9-1-1.8-.5-2.6.2l-1.4 1.4c-.7.7-1.2 1.6-.2 2.6.9 1 1.8.5 2.6-.2l1.4-1.4Z"></path><path d="m14.2 17.8 1.4-1.4c.7-.7 1.6-1.2 2.6-.2 1 .9.5 1.8-.2 2.6l-1.4 1.4c-.7.7-1.6 1.2-2.6.2-1-.9-.5-1.8.2-2.6Z"></path><path d="M6.3 7.7c-.7-.7-1.6-1.2-2.6-.2-1 .9-.5 1.8.2 2.6l1.4 1.4c.7.7 1.6 1.2 2.6.2 1-.9.5-1.8-.2-2.6L6.3 7.7Z"></path></svg>
);
// ----------------------------------------

// Standard "Grey Person" Placeholder
const DEFAULT_IMG = "https://cdn-icons-png.flaticon.com/512/149/149071.png";

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const nav = useNavigate();

  // 1. Load User safely
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  });

  // 2. Sync user data if changed elsewhere
  useEffect(() => {
    const handler = () => {
      try {
        setUser(JSON.parse(localStorage.getItem("user") || "{}"));
      } catch {
        setUser({});
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  // 3. DEFINE THE LOGOUT FUNCTION
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    nav("/login");
  };

  return (
    // ROOT CONTAINER: Locked to screen height (h-screen) to prevent body scroll
    <div className="flex h-screen w-full bg-slate-50 overflow-hidden">
      
      {/* --- SIDEBAR --- */}
      <aside 
        className={`
          flex-shrink-0 h-full bg-white border-r border-slate-200 flex flex-col transition-all duration-300 ease-in-out z-20
          ${collapsed ? "w-20" : "w-72"}
        `}
      >
        {/* Logo Area */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100">
          <div className={`flex items-center gap-3 ${collapsed ? "justify-center w-full" : ""}`}>
            {/* --- COLOR CHANGE: Switched to Indigo Gradient --- */}
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-600 shadow-md flex items-center justify-center text-white font-bold">
              <FaDna />
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="font-bold text-lg text-slate-800 leading-none">CureMap</span>
                <span className="text-[10px] text-slate-500 font-medium tracking-wide uppercase">Oncology AI</span>
              </div>
            )}
          </div>
          
          {!collapsed && (
            <button 
              onClick={() => setCollapsed(true)}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
            >
              <IconMenu />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1 custom-scrollbar">
            {/* Helper function for links */}
            <NavItem to="dashboard" icon={<IconHome />} label="Dashboard" collapsed={collapsed} />
            <NavItem to="upload" icon={<IconUpload />} label="Data Upload" collapsed={collapsed} />
            <NavItem to="prediction" icon={<IconActivity />} label="Prediction" collapsed={collapsed} />
            <NavItem to="explain" icon={<IconDatabase />} label="Explainable AI" collapsed={collapsed} />
            
            <div className="pt-6 pb-2">
                {!collapsed && <p className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Settings</p>}
                <NavItem to="profile" icon={<IconUser />} label="Profile" collapsed={collapsed} />
            </div>
        </nav>

        {/* User Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <div className={`flex items-center gap-3 ${collapsed ? "justify-center" : ""}`}>
            <img 
              src={user?.avatar || DEFAULT_IMG} 
              className="w-9 h-9 rounded-full object-cover border border-slate-200"
              alt="User"
              onError={(e) => e.target.src = DEFAULT_IMG}
            />
            
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-700 truncate">{user?.name || "Clinician"}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
              </div>
            )}

            {!collapsed && (
              <button 
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                title="Logout"
              >
                <IconLogOut />
              </button>
            )}
          </div>
          {/* Collapsed Logout Button (Only icon) */}
          {collapsed && (
             <button 
                onClick={handleLogout}
                className="mt-3 w-full p-2 flex justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                title="Logout"
              >
                <IconLogOut />
              </button>
          )}
          {collapsed && (
             <button 
                onClick={() => setCollapsed(false)}
                className="mt-2 w-full flex justify-center text-slate-400 hover:text-indigo-600" // --- COLOR CHANGE ---
             >
                <IconMenu />
             </button>
          )}
        </div>
      </aside>


      {/* --- CONTENT AREA --- */}
      <div className="flex-1 flex flex-col min-w-0 h-full">
        
        {/* Header - Fixed at top of content area */}
        <header className="h-16 flex-shrink-0 bg-white border-b border-slate-200 shadow-sm z-10 px-6 flex items-center justify-between">
           {/* Search Bar */}
           {/* --- COLOR CHANGE: Switched focus ring to Indigo --- */}
           <div className="flex items-center bg-slate-100 px-3 py-1 rounded-lg w-96 border border-transparent focus-within:border-indigo-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
              <IconSearch />
              <input 
                type="text" 
                placeholder="Search patients, genes, or cohorts..." 
                className="bg-transparent border-none outline-none text-sm w-full text-slate-700 placeholder:text-slate-400"
              />
            </div>

           {/* Right Header Elements */}
            <div className="text-sm text-slate-600  sm:block">
              Welcome,{" "}
              <span className="font-medium text-slate-800">
                {user?.name || user?.email || "User"}
              </span>
            </div>
        </header>

        {/* Main Scrollable Content */}
        {/* flex-1 and overflow-y-auto makes ONLY this div scroll */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-50 scroll-smooth">
          <div className="max-w-7xl mx-auto">
             <Outlet />
          </div>
        </main>

      </div>

    </div>
  );
}

// Helper Component for Links (Updated for Indigo)
function NavItem({ to, icon, label, collapsed }) {
  return (
    <NavLink 
      to={to} 
      className={({ isActive }) => `
        flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group mb-1
        ${isActive 
          ? "bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-200/50" // --- COLOR CHANGE ---
          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
        }
        ${collapsed ? "justify-center" : ""}
      `}
    >
      <span className="text-xl">{icon}</span>
      {!collapsed && <span className="font-medium text-sm">{label}</span>}
      
      {/* Tooltip for collapsed state */}
      {collapsed && (
        <div className="fixed left-16 ml-2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 whitespace-nowrap">
          {label}
        </div>
      )}
    </NavLink>
  );
}