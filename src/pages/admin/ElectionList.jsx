import { useState, useEffect } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";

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

const StatusChip = ({ status }) => {
  const configs = {
    upcoming: { color: "from-amber-400 to-orange-500", text: "Upcoming", icon: "schedule" },
    active: { color: "from-emerald-400 to-teal-500", text: "Active", icon: "play_arrow" },
    completed: { color: "from-slate-400 to-slate-500", text: "Ended", icon: "check_circle" }
  };
  const config = configs[status] || configs.upcoming;

  return (
    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r ${config.color} text-white text-xs font-bold shadow-sm`}>
      <Icon name={config.icon} className="text-sm" />
      <span className="uppercase tracking-wider font-label">{config.text}</span>
    </div>
  );
};

const StatCard = ({ label, value, icon, color, subtitle, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="ceramic-card p-6 flex items-center gap-5 relative overflow-hidden group hover:scale-[1.02] transition-transform cursor-pointer"
  >
    <div className={`p-4 rounded-2xl bg-gradient-to-br ${color} text-white shadow-glow relative z-10 group-hover:rotate-6 transition-transform`}>
      <Icon name={icon} className="text-2xl" />
    </div>
    <div className="relative z-10 flex flex-col">
      <span className="text-[var(--color-on-surface-variant)] text-xs font-label uppercase tracking-widest leading-none mb-1 opacity-70">
        {label}
      </span>
      <h3 className="text-3xl font-headline tracking-tight text-[var(--color-on-surface)]">
        {value}
      </h3>
      {subtitle && <span className="text-xs text-[var(--color-on-surface-variant)] mt-1 opacity-60 italic">{subtitle}</span>}
    </div>
    <div className="absolute top-0 right-0 p-2 opacity-5 scale-150 rotate-12 -translate-y-4 translate-x-4">
      <Icon name={icon} className="text-8xl" />
    </div>
  </motion.div>
);

const ElectionListPage = () => {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState("table");
  const [stats, setStats] = useState({ total: 0, upcoming: 0, ongoing: 0, completed: 0 });
  const [notices, setNotices] = useState([]);

  const token = useSelector((state) => state.auth.token);
  const navigate = useNavigate();

  const addNotice = (message, type = "success") => {
    const id = Date.now();
    setNotices(prev => [...prev, { id, message, type }]);
    setTimeout(() => setNotices(prev => prev.filter(n => n.id !== id)), 5000);
  };

  const fetchElections = async () => {
    try {
      setLoading(true);
      const host = import.meta.env.VITE_API_BASE_URL;
      const response = await axios.get(`${host}/api/election`);
      const data = response.data;
      setElections(data);
      
      setStats({
        total: data.length,
        upcoming: data.filter(e => e.status === "upcoming").length,
        ongoing: data.filter(e => e.status === "active").length,
        completed: data.filter(e => e.status === "completed").length
      });
      setLoading(false);
    } catch (err) {
      setError("Failed to fetch elections. Please check your connection.");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchElections();
  }, []);

  const handleDelete = async (id) => {
    try {
      const host = import.meta.env.VITE_API_BASE_URL;
      await axios.delete(`${host}/api/election/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchElections();
      addNotice("Election removed permanently", "success");
    } catch (error) {
      addNotice("Failed to delete election", "error");
    }
  };

  const handleStart = async (id) => {
    try {
      const host = import.meta.env.VITE_API_BASE_URL;
      await axios.put(`${host}/api/election/${id}/start`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchElections();
      addNotice("Election is now LIVE", "success");
    } catch (error) {
      addNotice("Could not start election", "error");
    }
  };

  const handleEnd = async (id) => {
    try {
      const host = import.meta.env.VITE_API_BASE_URL;
      await axios.put(`${host}/api/election/${id}/end`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchElections();
      addNotice("Election concluded successfully", "success");
    } catch (error) {
      addNotice("Could not end election", "error");
    }
  };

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
      <h2 className="text-xl font-headline tracking-widest text-[var(--color-on-surface)] opacity-50 uppercase">Loading Data Grid</h2>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-[var(--color-surface)] flex flex-col items-center justify-center p-8 relative overflow-hidden">
      <div className="noise-overlay" />
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="ceramic-card p-12 text-center max-w-md">
        <Icon name="error" className="text-7xl text-red-500 mb-6 drop-shadow-lg" />
        <h2 className="text-3xl font-headline mb-4 text-[var(--color-on-surface)]">Connection Desync</h2>
        <p className="text-[var(--color-on-surface-variant)] mb-8 opacity-70 leading-relaxed font-body">{error}</p>
        <div className="flex gap-4 justify-center">
          <Button onClick={fetchElections} variant="primary" icon="refresh">Reconnect</Button>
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
              <Icon name={notice.type === 'error' ? 'error' : 'task_alt'} className={notice.type === 'error' ? 'text-red-400' : 'text-emerald-400'} />
              <span className="font-medium">{notice.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10 flex flex-col min-h-screen">
        {/* Breadcrumbs & Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div className="flex flex-col gap-2">
            <button 
              onClick={() => navigate("/admin/dashboard")}
              className="flex items-center gap-2 text-xs font-label uppercase tracking-widest text-[var(--color-on-surface-variant)] hover:text-[var(--color-primary)] transition-colors group mb-2"
            >
              <Icon name="arrow_back" className="text-sm group-hover:-translate-x-1 transition-transform" />
              Return to Nexus
            </button>
            <h1 className="text-5xl font-headline tracking-tight text-[var(--color-on-surface)]">
              Election <span className="text-[var(--color-primary)] font-medium">Lifecycle</span>
            </h1>
            <p className="text-[var(--color-on-surface-variant)] opacity-60 font-body">Supervise node-based voting cycles and consensus integrity.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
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
            
            <Button onClick={fetchElections} variant="secondary" icon="refresh" className="p-3">Sync</Button>
            <Button onClick={() => navigate("/admin/create-election")} variant="primary" icon="add">Deploy Cycle</Button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <StatCard label="Total Nodes" value={stats.total} icon="account_tree" color="from-indigo-500 to-blue-600" delay={0.1} subtitle="Registrations on-chain" />
          <StatCard label="Scheduled" value={stats.upcoming} icon="event" color="from-amber-400 to-orange-500" delay={0.2} subtitle="Pending activation" />
          <StatCard label="Live Broadcast" value={stats.ongoing} icon="rocket_launch" color="from-emerald-400 to-teal-500" delay={0.3} subtitle="Currently collecting" />
          <StatCard label="Archived" value={stats.completed} icon="auto_stories" color="from-slate-500 to-slate-700" delay={0.4} subtitle="Immutable records" />
        </div>

        {/* Content Area */}
        <div className="flex-1 flex flex-col h-full">
          <AnimatePresence mode="wait">
            {elections.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="ceramic-card flex flex-col items-center justify-center p-20 text-center flex-1"
              >
                <div className="w-24 h-24 rounded-full bg-[var(--color-surface-container-high)] flex items-center justify-center mb-6 opacity-30">
                  <Icon name="search_off" className="text-6xl" />
                </div>
                <h3 className="text-2xl font-headline mb-4 opacity-50 text-[var(--color-on-surface)]">No Active Nodes Detected</h3>
                <p className="max-w-md mx-auto text-[var(--color-on-surface-variant)] opacity-40 mb-10 leading-relaxed">
                  The network is currently idle. Initialize a new voting cycle to begin the consensus process.
                </p>
                <Button onClick={() => navigate("/admin/create-election")} variant="primary" icon="add" className="px-10">Deploy New Cycle</Button>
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
                        <th className="px-8 py-5 text-xs font-label uppercase tracking-widest text-[var(--color-on-surface-variant)] opacity-50">Node Title</th>
                        <th className="px-8 py-5 text-xs font-label uppercase tracking-widest text-[var(--color-on-surface-variant)] opacity-50 text-center">Protocol Status</th>
                        <th className="px-8 py-5 text-xs font-label uppercase tracking-widest text-[var(--color-on-surface-variant)] opacity-50">Temporal Range</th>
                        <th className="px-8 py-5 text-xs font-label uppercase tracking-widest text-[var(--color-on-surface-variant)] opacity-50 text-right">Operational Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 font-body">
                      {elections.map((election, idx) => (
                        <motion.tr 
                          key={election.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="group hover:bg-white/5 transition-colors cursor-pointer"
                        >
                          <td className="px-8 py-6" onClick={() => navigate(`/election/${election.id}`)}>
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-2xl bg-[var(--color-surface-container-high)] flex items-center justify-center text-[var(--color-primary)] group-hover:scale-110 transition-transform">
                                <Icon name="how_to_vote" />
                              </div>
                              <span className="font-medium text-lg text-[var(--color-on-surface)]">{election.title}</span>
                            </div>
                          </td>
                          <td className="px-8 py-6 text-center">
                            <div className="inline-flex">
                              <StatusChip status={election.status} />
                            </div>
                          </td>
                          <td className="px-8 py-6" onClick={() => navigate(`/election/${election.id}`)}>
                            <div className="flex flex-col gap-0.5">
                              <span className="text-sm font-medium text-[var(--color-on-surface)]">
                                {format(new Date(election.startTime), "MMM d, HH:mm")} — {format(new Date(election.endTime), "HH:mm")}
                              </span>
                              <span className="text-[10px] uppercase font-label tracking-tighter text-[var(--color-on-surface-variant)] opacity-40">UTC Calibration</span>
                            </div>
                          </td>
                          <td className="px-8 py-6 text-right">
                             <div className="flex items-center justify-end gap-2">
                                <Button 
                                  variant="ghost" 
                                  icon="visibility" 
                                  onClick={(e) => { e.stopPropagation(); navigate(`/election/${election.id}`); }}
                                  className="p-2 h-10 w-10 min-w-10 rounded-xl"
                                />
                                
                                {election.status === "upcoming" && (
                                  <Button 
                                    variant="glass" 
                                    icon="play_arrow" 
                                    onClick={(e) => { e.stopPropagation(); handleStart(election.id); }}
                                    className="p-2 h-10 w-10 min-w-10 rounded-xl text-emerald-400"
                                  />
                                )}

                                {election.status === "active" && (
                                  <Button 
                                    variant="glass" 
                                    icon="stop" 
                                    onClick={(e) => { e.stopPropagation(); handleEnd(election.id); }}
                                    className="p-2 h-10 w-10 min-w-10 rounded-xl text-amber-400"
                                  />
                                )}

                                <Button 
                                  variant="ghost" 
                                  icon="delete" 
                                  onClick={(e) => { e.stopPropagation(); handleDelete(election.id); }}
                                  className="p-2 h-10 w-10 min-w-10 rounded-xl text-red-500/50 hover:text-red-500 hover:bg-red-500/10"
                                />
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
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
              >
                {elections.map((election, idx) => (
                  <motion.div
                    key={election.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    className="ceramic-card group p-1 flex flex-col h-full hover:scale-[1.02] transition-transform"
                    onClick={() => navigate(`/election/${election.id}`)}
                  >
                    <div className="p-6 pb-4 flex-1">
                      <div className="flex items-start justify-between mb-6">
                         <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--color-primary)]/20 to-transparent flex items-center justify-center text-[var(--color-primary)]">
                            <Icon name="verified_user" className="text-3xl" />
                         </div>
                         <StatusChip status={election.status} />
                      </div>
                      <h3 className="text-2xl font-headline tracking-tight text-[var(--color-on-surface)] mb-2 group-hover:text-[var(--color-primary)] transition-colors line-clamp-2">
                        {election.title}
                      </h3>
                      <div className="space-y-4 pt-4 border-t border-white/5">
                        <div className="flex items-center gap-3">
                          <Icon name="event_available" className="text-emerald-400/70" />
                          <div className="flex flex-col">
                            <span className="text-[10px] font-label uppercase text-[var(--color-on-surface-variant)] opacity-40 tracking-widest">Start Time</span>
                            <span className="text-sm font-medium">{format(new Date(election.startTime), "PPP · HH:mm")}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Icon name="event_busy" className="text-amber-400/70" />
                          <div className="flex flex-col">
                            <span className="text-[10px] font-label uppercase text-[var(--color-on-surface-variant)] opacity-40 tracking-widest">End Time</span>
                            <span className="text-sm font-medium">{format(new Date(election.endTime), "PPP · HH:mm")}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-4 bg-[var(--color-surface-container-low)] rounded-b-[20px] flex items-center gap-2">
                        <Button 
                          variant="secondary" 
                          icon="visibility" 
                          onClick={(e) => { e.stopPropagation(); navigate(`/election/${election.id}`); }}
                          className="flex-1 py-2 text-xs"
                        >
                          Inspect
                        </Button>
                        
                        {election.status === "upcoming" && (
                          <Button 
                            variant="glass" 
                            icon="play_arrow" 
                            onClick={(e) => { e.stopPropagation(); handleStart(election.id); }}
                            className="py-2 text-xs text-emerald-400 flex-1"
                          >
                            Launch
                          </Button>
                        )}

                        {election.status === "active" && (
                          <Button 
                            variant="glass" 
                            icon="stop" 
                            onClick={(e) => { e.stopPropagation(); handleEnd(election.id); }}
                            className="py-2 text-xs text-amber-400 flex-1"
                          >
                            Terminate
                          </Button>
                        )}

                        <Button 
                          variant="ghost" 
                          icon="delete" 
                          onClick={(e) => { e.stopPropagation(); handleDelete(election.id); }}
                          className="p-2 h-10 w-10 min-w-10 rounded-xl text-red-500/50 hover:bg-red-500/10"
                        />
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        {/* Footer info */}
        <div className="mt-12 opacity-30 text-center">
          <p className="text-xs font-label uppercase tracking-[0.3em]">Consensus Verification Protocol v4.0.2</p>
        </div>
      </div>
    </div>
  );
};

export default ElectionListPage;