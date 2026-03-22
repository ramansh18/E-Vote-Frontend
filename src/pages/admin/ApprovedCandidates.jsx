import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";

// UI Components
const Icon = ({ name, className = "" }) => <span className={`material-symbols-outlined ${className}`}>{name}</span>;

const Button = ({ children, onClick, variant = "primary", className = "", icon }) => {
  const baseStyles = "relative flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 overflow-hidden group active:scale-95";
  const variants = {
    primary: "polished-resin shadow-glow text-white hover:brightness-110",
    secondary: "ceramic-card text-[var(--color-on-surface)] hover:bg-[var(--color-surface-container-high)]",
    glass: "backdrop-blur-md bg-white/10 text-white hover:bg-white/20 border border-white/10",
    ghost: "text-[var(--color-on-surface-variant)] hover:bg-white/5"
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
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="ceramic-card p-6 flex items-center gap-5 relative overflow-hidden group hover:scale-[1.02] transition-transform"
  >
    <div className={`p-4 rounded-2xl bg-gradient-to-br ${color} text-white shadow-glow group-hover:rotate-6 transition-transform`}>
      <Icon name={icon} className="text-2xl" />
    </div>
    <div>
      <span className="text-[var(--color-on-surface-variant)] text-[10px] font-label uppercase tracking-widest block opacity-50 mb-1">
        {label}
      </span>
      <h3 className="text-3xl font-headline tracking-tighter text-[var(--color-on-surface)]">
        {value}
      </h3>
    </div>
    <Icon name={icon} className="absolute -bottom-4 -right-4 text-9xl opacity-5 rotate-12 pointer-events-none" />
  </motion.div>
);

const ApprovedCandidates = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState("table");
  const [stats, setStats] = useState({ total: 0, byElection: 0, byParty: 0 });
  const [notices, setNotices] = useState([]);

  const navigate = useNavigate();
  const token = useSelector((state) => state.auth.token);

  const addNotice = (message, type = "success") => {
    const id = Date.now();
    setNotices(prev => [...prev, { id, message, type }]);
    setTimeout(() => setNotices(prev => prev.filter(n => n.id !== id)), 5000);
  };

  const fetchApprovedCandidates = async () => {
    try {
      setLoading(true);
      const host = import.meta.env.VITE_API_BASE_URL;
      const { data } = await axios.get(`${host}/api/candidate/approved`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setCandidates(data.candidates);

      const parties = new Set();
      const elections = new Set();
      data.candidates.forEach(c => {
        if (c.party) parties.add(c.party);
        if (c.electionId?.title) elections.add(c.electionId.title);
      });

      setStats({
        total: data.candidates.length,
        byElection: elections.size,
        byParty: parties.size,
      });

      setLoading(false);
    } catch (err) {
      setError("Failed to sync authorized roster.");
      setLoading(false);
      addNotice("Sync failure", "error");
    }
  };

  useEffect(() => {
    if (token) fetchApprovedCandidates();
  }, [token]);

  if (loading) return (
    <div className="min-h-screen bg-[var(--color-surface)] flex flex-col items-center justify-center p-8 relative">
      <div className="noise-overlay" />
      <motion.div 
        animate={{ scale: [1, 1.1, 1] }} 
        transition={{ duration: 2, repeat: Infinity }}
        className="w-16 h-16 rounded-3xl polished-resin shadow-glow flex items-center justify-center text-white text-3xl mb-6"
      >
        <Icon name="verified" className="animate-pulse" />
      </motion.div>
      <span className="text-xs font-label uppercase tracking-[0.3em] opacity-30">Authenticating Roster</span>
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
              <Icon name={notice.type === 'error' ? 'lock' : 'verified'} className={notice.type === 'error' ? 'text-red-400' : 'text-emerald-400'} />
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
              className="flex items-center gap-2 text-xs font-label uppercase tracking-widest text-[var(--color-on-surface-variant)] hover:text-[var(--color-primary)] transition-colors group mb-2 w-fit"
            >
              <Icon name="arrow_back" className="text-sm group-hover:-translate-x-1 transition-transform" />
              Return to Nexus
            </button>
            <h1 className="text-5xl font-headline tracking-tighter">
              Authorized <span className="text-emerald-400 font-medium">Nodes</span>
            </h1>
            <p className="opacity-60 font-body">Directory of verified participants cleared for active consensus cycles.</p>
          </div>

          <div className="flex items-center gap-3">
             <div className="flex bg-[var(--color-surface-container-low)] p-1 rounded-2xl ceramic-card">
              <button 
                onClick={() => setViewMode("table")}
                className={`p-2 rounded-xl transition-all duration-300 flex items-center gap-2 px-4 shadow-none border-none ${viewMode === 'table' ? 'bg-white/10 shadow-glow text-emerald-400' : 'text-[var(--color-on-surface-variant)] opacity-50 hover:bg-white/5'}`}
              >
                <Icon name="list_alt" className="text-xl" />
                <span className="text-xs font-label uppercase tracking-widest font-bold">Registry</span>
              </button>
              <button 
                onClick={() => setViewMode("cards")}
                className={`p-2 rounded-xl transition-all duration-300 flex items-center gap-2 px-4 shadow-none border-none ${viewMode === 'cards' ? 'bg-white/10 shadow-glow text-emerald-400' : 'text-[var(--color-on-surface-variant)] opacity-50 hover:bg-white/5'}`}
              >
                <Icon name="grid_view" className="text-xl" />
                <span className="text-xs font-label uppercase tracking-widest font-bold">Matrix</span>
              </button>
            </div>
            <Button onClick={fetchApprovedCandidates} variant="secondary" icon="refresh" className="p-3">Sync</Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <StatCard label="Authorized Nodes" value={stats.total} icon="verified" color="from-emerald-400 to-teal-500" delay={0.1} />
          <StatCard label="Active Cycles" value={stats.byElection} icon="sync_alt" color="from-blue-500 to-indigo-600" delay={0.2} />
          <StatCard label="Represented Parties" value={stats.byParty} icon="account_tree" color="from-amber-400 to-orange-500" delay={0.3} />
          <StatCard label="Registry Sync" value="100%" icon="check_circle" color="from-purple-500 to-pink-600" delay={0.4} />
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col h-full">
          <AnimatePresence mode="wait">
            {candidates.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="ceramic-card flex flex-col items-center justify-center p-20 text-center flex-1"
              >
                <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-6 opacity-20">
                  <Icon name="person_off" className="text-6xl" />
                </div>
                <h3 className="text-2xl font-headline mb-4 opacity-40 uppercase tracking-tighter">Zero Nodes Detected</h3>
                <p className="max-w-sm mx-auto text-[var(--color-on-surface-variant)] opacity-30 leading-relaxed font-body italic">
                  No participants have achieved authorization status on the current consensus thread.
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
                      <tr className="bg-white/5 text-left border-b border-white/5">
                        <th className="px-8 py-5 text-[10px] font-label uppercase tracking-[0.2em] opacity-40">Authorized Node</th>
                        <th className="px-8 py-5 text-[10px] font-label uppercase tracking-[0.2em] opacity-40">Channel / Party</th>
                        <th className="px-8 py-5 text-[10px] font-label uppercase tracking-[0.2em] opacity-40">Consensus Cycle</th>
                        <th className="px-8 py-5 text-[10px] font-label uppercase tracking-[0.2em] opacity-40">Wallet Fragment</th>
                        <th className="px-8 py-5 text-[10px] font-label uppercase tracking-[0.2em] opacity-40 text-right">Verification</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 font-body">
                      {candidates.map((candidate, idx) => (
                        <motion.tr 
                          key={candidate._id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="group hover:bg-white/5 transition-colors"
                        >
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400/20 to-teal-500/20 text-emerald-400 flex items-center justify-center font-bold border border-emerald-400/10">
                                {candidate.userId?.name?.charAt(0) || <Icon name="person" />}
                              </div>
                              <div className="flex flex-col">
                                <span className="font-medium group-hover:text-emerald-400 transition-colors uppercase tracking-tight">{candidate.userId?.name || "Unknown"}</span>
                                <span className="text-[10px] opacity-30 font-mono italic lowercase">{candidate.userId?.email || "no-comms"}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-2 opacity-60">
                              <Icon name="account_tree" className="text-sm" />
                              <span className="text-sm font-label uppercase tracking-widest">{candidate.party || "Independent"}</span>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-2 opacity-60">
                              <Icon name="hub" className="text-sm text-blue-400" />
                              <span className="text-sm">{candidate.electionId?.title || "N/A"}</span>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <span className="text-[10px] font-mono opacity-30 group-hover:opacity-100 transition-opacity">
                              {candidate.walletAddress?.slice(0, 16) || "Cipher Error"}...
                            </span>
                          </td>
                          <td className="px-8 py-6 text-right">
                             <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] font-label uppercase tracking-[0.15em] font-bold shadow-glow-sm">
                              <Icon name="verified" className="text-xs" />
                              Authorized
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
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 font-body"
              >
                {candidates.map((candidate, idx) => (
                  <motion.div
                    key={candidate._id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.05 }}
                    className="ceramic-card group p-6 hover:scale-[1.02] transition-transform flex flex-col gap-6 relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-400/5 rounded-full blur-2xl -translate-y-12 translate-x-12" />
                    
                    <div className="flex justify-between items-start">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400/10 to-teal-500/10 border border-emerald-400/10 flex items-center justify-center text-emerald-400 text-2xl font-bold">
                        {candidate.userId?.name?.charAt(0) || "U"}
                      </div>
                      <div className="flex items-center gap-1.5 text-emerald-400 bg-emerald-400/10 px-3 py-1 rounded-full border border-emerald-400/20">
                        <Icon name="verified" className="text-xs" />
                        <span className="text-[9px] font-label uppercase tracking-widest font-bold">Authorized</span>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-2xl font-headline tracking-tighter group-hover:text-emerald-400 transition-colors uppercase">
                        {candidate.userId?.name || "Unknown Fragment"}
                      </h3>
                      <p className="text-xs opacity-40 mt-1 font-mono italic">{candidate.userId?.email || "anonymous-comms"}</p>
                    </div>

                    <div className="pt-5 border-t border-white/5 flex flex-col gap-4">
                       <div className="flex justify-between items-center text-[10px] font-label uppercase tracking-widest">
                        <span className="opacity-30">Channel</span>
                        <span className="opacity-70">{candidate.party || "Independent"}</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] font-label uppercase tracking-widest">
                        <span className="opacity-30">Consensus Cycle</span>
                        <span className="opacity-70 truncate max-w-[120px]">{candidate.electionId?.title || "N/A"}</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="opacity-20 uppercase font-label tracking-widest">Wallet Fragment</span>
                        <span className="opacity-40">{candidate.walletAddress?.slice(0, 12)}...</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer info */}
        <div className="mt-16 opacity-30 text-center flex flex-col items-center gap-2">
           <Icon name="security" className="text-2xl" />
           <p className="text-[10px] font-label uppercase tracking-[0.5em]">Roster Clearance Level 4 · Verified Democratic Nodes Only</p>
        </div>
      </div>
    </div>
  );
};

export default ApprovedCandidates;
