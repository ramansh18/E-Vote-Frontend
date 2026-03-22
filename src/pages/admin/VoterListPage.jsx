import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";

// UI Components
const Icon = ({ name, className = "" }) => <span className={`material-symbols-outlined ${className}`}>{name}</span>;

const Button = ({ children, onClick, variant = "primary", className = "", icon }) => {
  const baseStyles = "relative flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 overflow-hidden group active:scale-95";
  const variants = {
    primary: "polished-resin shadow-glow text-white hover:brightness-110",
    secondary: "ceramic-card text-[var(--color-on-surface)] hover:bg-[var(--color-surface-container-high)]",
    glass: "backdrop-blur-md bg-white/10 text-white hover:bg-white/20 border border-white/10",
    ghost: "text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container-low)]"
  };

  return (
    <button onClick={onClick} className={`${baseStyles} ${variants[variant]} ${className}`}>
      {icon && <Icon name={icon} className="text-xl group-hover:rotate-12 transition-transform" />}
      {children}
    </button>
  );
};

const StatCard = ({ label, value, icon, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="ceramic-card p-6 flex items-center gap-5 relative overflow-hidden group hover:scale-[1.02] transition-transform"
  >
    <div className={`p-4 rounded-2xl bg-gradient-to-br ${color} text-white shadow-glow group-hover:rotate-6 transition-transform`}>
      <Icon name={icon} className="text-2xl" />
    </div>
    <div>
      <span className="text-[var(--color-on-surface-variant)] text-xs font-label uppercase tracking-widest block opacity-70 mb-1">
        {label}
      </span>
      <h3 className="text-3xl font-headline tracking-tight text-[var(--color-on-surface)]">
        {value}
      </h3>
    </div>
    <div className="absolute top-0 right-0 p-2 opacity-5 scale-150 rotate-12 -translate-y-4 translate-x-4">
      <Icon name={icon} className="text-8xl" />
    </div>
  </motion.div>
);

const VoterListPage = () => {
  const [votersData, setVotersData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState("table");
  const [stats, setStats] = useState({ total: 0, verified: 0, recent: 0, active: 0 });
  const [notices, setNotices] = useState([]);

  const token = useSelector((state) => state.auth.token);
  const navigate = useNavigate();

  const addNotice = (message, type = "success") => {
    const id = Date.now();
    setNotices(prev => [...prev, { id, message, type }]);
    setTimeout(() => setNotices(prev => prev.filter(n => n.id !== id)), 5000);
  };

  const fetchVotersData = async () => {
    try {
      setLoading(true);
      const host = import.meta.env.VITE_API_BASE_URL;
      const response = await axios.get(`${host}/api/voter/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = response.data.votersData;
      setVotersData(data);

      setStats({
        total: data.length,
        verified: data.filter(v => v.email).length,
        recent: data.filter(v => {
          const createdAt = new Date(v.createdAt || Date.now());
          const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
          return createdAt > weekAgo;
        }).length,
        active: data.filter(v => v.walletAddress).length,
      });

      setLoading(false);
    } catch (err) {
      setError("Failed to retrieve registry data.");
      setLoading(false);
      addNotice("Registry sync failed", "error");
    }
  };

  useEffect(() => {
    if (token) fetchVotersData();
  }, [token]);

  if (loading) return (
    <div className="min-h-screen bg-[var(--color-surface)] flex flex-col items-center justify-center p-8 relative overflow-hidden">
      <div className="noise-overlay" />
      <div className="radial-orb-tl" />
      <div className="radial-orb-br" />
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        className="w-16 h-16 rounded-full border-4 border-t-[var(--color-primary)] border-r-transparent border-b-[var(--color-primary)] border-l-transparent mb-6 shadow-glow"
      />
      <h2 className="text-xl font-headline tracking-widest text-[var(--color-on-surface)] opacity-50 uppercase">Syncing Registry</h2>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-[var(--color-surface)] flex flex-col items-center justify-center p-8 relative overflow-hidden">
      <div className="noise-overlay" />
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="ceramic-card p-12 text-center max-w-md">
        <Icon name="gpp_bad" className="text-7xl text-red-500 mb-6 drop-shadow-lg" />
        <h2 className="text-3xl font-headline mb-4 text-[var(--color-on-surface)]">Registry Conflict</h2>
        <p className="text-[var(--color-on-surface-variant)] mb-8 opacity-70 leading-relaxed">{error}</p>
        <div className="flex gap-4 justify-center">
          <Button onClick={fetchVotersData} variant="primary" icon="refresh">Retry Sync</Button>
          <Button onClick={() => navigate("/admin/dashboard")} variant="secondary" icon="arrow_back">Go Home</Button>
        </div>
      </motion.div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--color-surface)] relative overflow-hidden font-body text-[var(--color-on-surface)]">
      <div className="noise-overlay pointer-events-none" />
      <div className="radial-orb-tl opacity-50" />
      <div className="radial-orb-br opacity-50" />
      <div className="particle-field h-screen" />

      {/* Notifications */}
      <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-3 items-center pointer-events-none">
        <AnimatePresence>
          {notices.map(notice => (
            <motion.div
              key={notice.id}
              initial={{ y: -20, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={`px-6 py-3 rounded-2xl glass shadow-2xl flex items-center gap-3 border ${notice.type === 'error' ? 'border-red-500/30' : 'border-emerald-500/30'}`}
            >
              <Icon name={notice.type === 'error' ? 'error' : 'shield_person'} className={notice.type === 'error' ? 'text-red-400' : 'text-emerald-400'} />
              <span className="font-medium">{notice.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10 flex flex-col min-h-screen">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div className="flex flex-col gap-2">
            <button 
              onClick={() => navigate("/admin/dashboard")}
              className="flex items-center gap-2 text-xs font-label uppercase tracking-widest text-[var(--color-on-surface-variant)] hover:text-[var(--color-primary)] transition-colors group mb-2"
            >
              <Icon name="arrow_back" className="text-sm group-hover:-translate-x-1 transition-transform" />
              Return to Nexus
            </button>
            <h1 className="text-5xl font-headline tracking-tighter text-[var(--color-on-surface)]">
              Voter <span className="text-[var(--color-primary)] font-medium">Registry</span>
            </h1>
            <p className="text-[var(--color-on-surface-variant)] opacity-60 font-body">Manage verified digital identities and protocol eligibility.</p>
          </div>

          <div className="flex items-center gap-3">
             <div className="flex bg-[var(--color-surface-container-low)] p-1 rounded-2xl ceramic-card">
              <button 
                onClick={() => setViewMode("table")}
                className={`p-2 rounded-xl transition-all duration-300 flex items-center gap-2 px-4 shadow-none border-none ${viewMode === 'table' ? 'bg-white/10 shadow-glow text-[var(--color-primary)]' : 'text-[var(--color-on-surface-variant)] opacity-50 hover:bg-white/5'}`}
              >
                <Icon name="reorder" className="text-xl" />
                <span className="text-xs font-label uppercase tracking-widest font-bold">List</span>
              </button>
              <button 
                onClick={() => setViewMode("cards")}
                className={`p-2 rounded-xl transition-all duration-300 flex items-center gap-2 px-4 shadow-none border-none ${viewMode === 'cards' ? 'bg-white/10 shadow-glow text-[var(--color-primary)]' : 'text-[var(--color-on-surface-variant)] opacity-50 hover:bg-white/5'}`}
              >
                <Icon name="grid_view" className="text-xl" />
                <span className="text-xs font-label uppercase tracking-widest font-bold">Grid</span>
              </button>
            </div>
            
            <Button onClick={fetchVotersData} variant="secondary" icon="refresh" className="p-3">Sync</Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <StatCard label="Total Identities" value={stats.total} icon="group" color="from-blue-500 to-indigo-600" delay={0.1} />
          <StatCard label="Verified Nodes" value={stats.verified} icon="verified" color="from-emerald-400 to-teal-500" delay={0.2} />
          <StatCard label="Recent Activity" value={stats.recent} icon="bolt" color="from-amber-400 to-orange-500" delay={0.3} />
          <StatCard label="Active Wallets" value={stats.active} icon="account_balance_wallet" color="from-purple-500 to-pink-600" delay={0.4} />
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col h-full">
          <AnimatePresence mode="wait">
            {votersData.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="ceramic-card flex flex-col items-center justify-center p-20 text-center flex-1"
              >
                <div className="w-24 h-24 rounded-full bg-[var(--color-surface-container-high)] flex items-center justify-center mb-6 opacity-30">
                  <Icon name="person_search" className="text-6xl" />
                </div>
                <h3 className="text-2xl font-headline mb-4 opacity-50">Empty Registry</h3>
                <p className="max-w-md mx-auto text-[var(--color-on-surface-variant)] opacity-40 leading-relaxed font-body">
                  No registered identities have been detected on the network. Awaiting initial voter registration broadcasts.
                </p>
              </motion.div>
            ) : viewMode === "table" ? (
              <motion.div
                key="table"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="ceramic-card overflow-hidden"
              >
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-[var(--color-surface-container-low)] text-left">
                        <th className="px-8 py-5 text-xs font-label uppercase tracking-widest text-[var(--color-on-surface-variant)] opacity-50">Identity</th>
                        <th className="px-8 py-5 text-xs font-label uppercase tracking-widest text-[var(--color-on-surface-variant)] opacity-50">Email Communication</th>
                        <th className="px-8 py-5 text-xs font-label uppercase tracking-widest text-[var(--color-on-surface-variant)] opacity-50">Wallet Address</th>
                        <th className="px-8 py-5 text-xs font-label uppercase tracking-widest text-[var(--color-on-surface-variant)] opacity-50 text-right">Verification Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {votersData.map((voter, idx) => (
                        <motion.tr 
                          key={voter._id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="group hover:bg-white/5 transition-colors"
                        >
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-xl polished-resin shadow-glow flex items-center justify-center text-white font-bold group-hover:scale-110 transition-transform">
                                {voter.name?.charAt(0) || <Icon name="person" />}
                              </div>
                              <span className="font-medium text-[var(--color-on-surface)]">{voter.name || "Anonymous Node"}</span>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-2 opacity-70 group-hover:opacity-100 transition-opacity">
                              <Icon name="mail" className="text-sm text-[var(--color-primary)]" />
                              <span className="text-sm font-body">{voter.email || "N/A"}</span>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-2 group/wallet">
                              <Icon name="key" className="text-sm text-amber-400 opacity-50" />
                              <span className="text-xs font-mono opacity-40 group-hover/wallet:opacity-100 transition-opacity truncate max-w-[150px]">
                                {voter.walletAddress || "Not Linked"}
                              </span>
                            </div>
                          </td>
                          <td className="px-8 py-6 text-right">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-label uppercase tracking-widest font-bold">
                              <Icon name="verified" className="text-xs" />
                              Registered
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="cards"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {votersData.map((voter, idx) => (
                  <motion.div
                    key={voter._id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.05 }}
                    className="ceramic-card group p-6 hover:scale-[1.02] transition-transform flex flex-col gap-6"
                  >
                    <div className="flex justify-between items-start">
                      <div className="w-12 h-12 rounded-2xl polished-resin shadow-glow flex items-center justify-center text-white text-xl font-bold">
                        {voter.name?.charAt(0) || <Icon name="person" />}
                      </div>
                      <div className="flex items-center gap-1.5 text-emerald-400">
                        <Icon name="check_circle" className="text-sm" />
                        <span className="text-[10px] font-label uppercase tracking-widest font-bold">Active Node</span>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-xl font-headline tracking-tight text-[var(--color-on-surface)] group-hover:text-[var(--color-primary)] transition-colors">
                        {voter.name || "Anonymous Node"}
                      </h3>
                      <p className="text-sm opacity-50 font-body mt-1">{voter.email || "No contact info"}</p>
                    </div>

                    <div className="pt-4 border-t border-white/5 flex flex-col gap-3">
                      <div className="flex items-center gap-2 opacity-50">
                        <Icon name="account_balance_wallet" className="text-sm" />
                        <span className="text-[10px] font-mono truncate">{voter.walletAddress || "Unlinked Cipher"}</span>
                      </div>
                      <div className="flex items-center gap-2 opacity-50">
                        <Icon name="calendar_today" className="text-sm" />
                        <span className="text-[10px] font-label uppercase tracking-widest uppercase">Member since {new Date(voter.createdAt || Date.now()).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer info */}
        <div className="mt-12 opacity-30 text-center">
          <p className="text-xs font-label uppercase tracking-[0.3em]">Identity Protocol v2.5.1 · Transparent Consensus</p>
        </div>
      </div>
    </div>
  );
};

export default VoterListPage;
