
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import Icon from "./Icon";

const AdminLayout = ({ children, title = "Admin Dashboard" }) => {
  const location = useLocation();

  const navItems = [
    { name: "Dashboard", path: "/admin/dashboard", icon: "dashboard" },
    { name: "Elections", path: "/admin/election-list", icon: "how_to_vote" },
    { name: "Candidates", path: "/admin/candidate-requests", icon: "person_search" },
    { name: "Voters", path: "/admin/voter-list", icon: "group" },
    { name: "Results", path: "/admin/results", icon: "bar_chart" },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary/30 relative overflow-hidden">
      {/* Background Decor */}
      <div className="noise-overlay" />
      <div className="fixed top-1/4 right-0 w-96 h-96 bg-primary/5 blur-[120px] -z-10 pointer-events-none" />
      <div className="fixed bottom-0 left-64 w-[500px] h-[500px] bg-secondary/5 blur-[150px] -z-10 pointer-events-none" />

      {/* Sidebar */}
      <aside className="h-screen w-64 fixed left-0 top-0 border-r border-white/10 bg-slate-900/50 backdrop-blur-xl flex flex-col p-6 z-50 transition-transform duration-300 md:translate-x-0 -translate-x-full">
        <div className="mb-10">
          <Link to="/admin/dashboard">
            <h1 className="text-2xl font-black tracking-tighter text-primary font-headline italic">E-VOTE</h1>
            <p className="font-label text-[10px] uppercase tracking-[0.2em] text-on-surface-variant/60 mt-1">Management Suite</p>
          </Link>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 active:scale-95 group relative ${
                isActive(item.path)
                  ? "bg-white/5 text-primary font-bold specular-top shadow-lg shadow-black/20"
                  : "text-on-surface-variant hover:text-white hover:bg-white/10"
              }`}
            >
              {isActive(item.path) && (
                <div className="absolute left-[-24px] top-1/2 -translate-y-1/2 w-[3px] h-6 bg-primary rounded-r-md shadow-[0_0_8px_var(--color-primary)]" />
              )}
              <Icon 
                name={item.icon} 
                className={`transition-transform group-hover:scale-110 ${isActive(item.path) ? "fill-primary" : ""}`} 
              />
              <span className="font-label uppercase text-sm tracking-wider">{item.name}</span>
            </Link>
          ))}
        </nav>

        <div className="mt-auto pt-6 border-t border-white/5">
          <Link to="/admin/create-election">
            <button className="w-full py-4 rounded-xl bg-primary text-on-primary font-headline font-extrabold uppercase tracking-tight specular-top shadow-lg shadow-primary/10 hover:brightness-110 transition-all active:scale-95">
              Create Election
            </button>
          </Link>
          
          <div className="mt-6 flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5 overflow-hidden">
            <div className="w-10 h-10 rounded-full overflow-hidden bg-surface-container-highest shrink-0 shadow-inner">
              <Icon name="account_circle" className="text-3xl m-auto h-full w-full flex items-center justify-center opacity-40" />
            </div>
            <div className="min-w-0">
              <p className="font-label text-xs font-bold text-white uppercase truncate">Admin Profile</p>
              <p className="font-label text-[10px] text-on-surface-variant uppercase truncate">Super User</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Top Header */}
      <header className="fixed top-0 right-0 w-full md:w-[calc(100%-16rem)] h-16 z-40 bg-background/80 backdrop-blur-md flex items-center justify-between px-8 specular-top border-b border-white/5">
        <div className="flex items-center gap-4">
          <h2 className="font-headline font-extrabold text-xl tracking-tight text-white">{title}</h2>
          <div className="h-4 w-[1px] bg-white/10 mx-2 hidden sm:block" />
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container-low text-[10px] font-label uppercase text-on-surface-variant border border-white/5 shadow-inner">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse shadow-[0_0_8px_var(--color-primary)]" />
            Network: Mainnet-V3
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="relative group cursor-pointer">
            <Icon name="notifications" className="text-on-surface-variant hover:text-primary transition-colors duration-300" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-secondary rounded-full border-2 border-background shadow-sm" />
          </div>
          <Icon name="settings" className="text-on-surface-variant hover:text-primary cursor-pointer transition-colors duration-300" />
          <div className="flex items-center gap-2 pl-4 border-l border-white/10 cursor-pointer group">
            <Icon name="account_circle" className="text-on-surface-variant group-hover:text-primary transition-colors duration-300" />
            <span className="font-label uppercase text-[10px] font-bold text-on-surface-variant hidden md:block">Admin_0x71...</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="md:ml-64 pt-24 p-6 md:p-8 lg:p-10 min-h-screen relative z-10 transition-all duration-300">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
};

export default AdminLayout;
