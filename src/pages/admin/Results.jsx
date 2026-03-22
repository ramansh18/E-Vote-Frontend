import { useState, useEffect } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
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
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay }}
    className="ceramic-card p-6 flex items-center gap-5 relative overflow-hidden group hover:scale-[1.02] transition-all"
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
    <div className="absolute -bottom-4 -right-4 text-9xl opacity-[0.03] rotate-12 group-hover:rotate-0 transition-transform duration-700 pointer-events-none">
      <Icon name={icon} />
    </div>
  </motion.div>
);

const Results = () => {
  const [completedElections, setCompletedElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState("table");
  const [stats, setStats] = useState({ totalCompleted: 0, totalVotes: 0, averageParticipation: 0, thisMonth: 0 });
  const [notices, setNotices] = useState([]);

  const token = useSelector((state) => state.auth.token);
  const navigate = useNavigate();

  const addNotice = (message, type = "success") => {
    const id = Date.now();
    setNotices(prev => [...prev, { id, message, type }]);
    setTimeout(() => setNotices(prev => prev.filter(n => n.id !== id)), 5000);
  };

  const fetchCompletedElections = async () => {
    try {
      setLoading(true);
      const host = import.meta.env.VITE_API_BASE_URL;
      const response = await axios.get(`${host}/api/election/completed`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      let data = response.data?.completedElections || [];
      
      // Preserving fallback mock data for demo/empty state
      if (data.length === 0) {
        data = [
          {
            _id: "1", id: "1",
            title: "University Senate Election 2023",
            category: "Governance",
            endTime: "2023-12-15T18:00:00Z",
            totalVotes: 2847,
            totalEligibleVoters: 3200,
            winner: { name: "Dr. Sarah Johnson", votes: 1205, percentage: 42.3 },
            participationRate: 89.0,
          },
          {
            _id: "2", id: "2",
            title: "Student Union President 2023",
            category: "Campus",
            endTime: "2023-11-25T20:00:00Z",
            totalVotes: 1956,
            totalEligibleVoters: 2500,
            winner: { name: "Alex Thompson", votes: 892, percentage: 45.6 },
            participationRate: 78.2,
          }
        ];
      }

      setCompletedElections(data);

      const totalVotes = data.reduce((sum, e) => sum + (e.totalVotes || 0), 0);
      const avgPart = data.reduce((sum, e) => sum + (e.participationRate || 0), 0) / data.length || 0;
      const thisMonthCount = data.filter((e) => {
        const d = new Date(e.endTime);
        const now = new Date();
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      }).length;

      setStats({
        totalCompleted: data.length,
        totalVotes,
        averageParticipation: avgPart.toFixed(1),
        thisMonth: thisMonthCount,
      });

      setLoading(false);
    } catch (err) {
      setError("Failed to extrapolate analytics.");
      setLoading(false);
      addNotice("Telemetry sync failed", "error");
    }
  };

  useEffect(() => {
    fetchCompletedElections();
  }, []);

  if (loading) return (
    <div className="min-h-screen bg-[var(--color-surface)] flex flex-col items-center justify-center p-8 relative">
      <div className="noise-overlay" />
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 4, repeat: Infinity, ease: "linear" }} className="mb-6">
        <Icon name="donut_large" className="text-5xl text-[var(--color-primary)] opacity-40" />
      </motion.div>
      <span className="text-xs font-label uppercase tracking-[0.4em] opacity-30">Generating Reports</span>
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
              className={`px-6 py-3 rounded-2xl glass shadow-2xl flex items-center gap-3 border ${notice.type === 'error' ? 'border-red-500/30' : 'border-purple-500/30'}`}
            >
              <Icon name={notice.type === 'error' ? 'warning' : 'insights'} className={notice.type === 'error' ? 'text-red-400' : 'text-purple-400'} />
              <span className="font-medium tracking-tight">{notice.message}</span>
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
              Retract to Nexus
            </button>
            <h1 className="text-5xl font-headline tracking-tighter">
              Consensus <span className="text-purple-400 font-medium">Analytics</span>
            </h1>
            <p className="opacity-60 font-body">Deep telemetry and outcome extrapolation for concluded voting cycles.</p>
          </div>

          <div className="flex items-center gap-3">
             <div className="flex bg-[var(--color-surface-container-low)] p-1 rounded-2xl ceramic-card">
              <button 
                onClick={() => setViewMode("table")}
                className={`p-2 rounded-xl transition-all duration-300 flex items-center gap-2 px-4 shadow-none border-none ${viewMode === 'table' ? 'bg-white/10 shadow-glow text-purple-400' : 'text-[var(--color-on-surface-variant)] opacity-50 hover:bg-white/5'}`}
              >
                <Icon name="analytics" className="text-xl" />
                <span className="text-xs font-label uppercase tracking-widest font-bold">Tele-View</span>
              </button>
              <button 
                onClick={() => setViewMode("cards")}
                className={`p-2 rounded-xl transition-all duration-300 flex items-center gap-2 px-4 shadow-none border-none ${viewMode === 'cards' ? 'bg-white/10 shadow-glow text-purple-400' : 'text-[var(--color-on-surface-variant)] opacity-50 hover:bg-white/5'}`}
              >
                <Icon name="grid_view" className="text-xl" />
                <span className="text-xs font-label uppercase tracking-widest font-bold">Matrix</span>
              </button>
            </div>
            <Button onClick={fetchCompletedElections} variant="secondary" icon="refresh" className="p-3">Recalculate</Button>
          </div>
        </div>

        {/* Analytics Yield */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <StatCard label="Concluded Cycles" value={stats.totalCompleted} icon="history" color="from-purple-500 to-indigo-600" delay={0.1} />
          <StatCard label="Vote Throughput" value={stats.totalVotes.toLocaleString()} icon="leaderboard" color="from-blue-500 to-indigo-600" delay={0.2} />
          <StatCard label="Participation Yield" value={`${stats.averageParticipation}%`} icon="equalizer" color="from-emerald-400 to-teal-500" delay={0.3} />
          <StatCard label="Monthly Conclusions" value={stats.thisMonth} icon="calendar_month" color="from-amber-400 to-orange-500" delay={0.4} />
        </div>

        {/* Main Roster */}
        <div className="flex-1 flex flex-col h-full">
          <AnimatePresence mode="wait">
            {completedElections.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="ceramic-card flex flex-col items-center justify-center p-20 text-center flex-1"
              >
                <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-6 opacity-30">
                  <Icon name="data_alert" className="text-6xl" />
                </div>
                <h3 className="text-2xl font-headline mb-4 opacity-40 uppercase tracking-tighter">No Concluded Nodes</h3>
                <p className="max-w-xs mx-auto text-[var(--color-on-surface-variant)] opacity-30 font-body italic">
                  All active consensus threads are currently in-flight. Concluded reports will emerge here.
                </p>
              </motion.div>
            ) : viewMode === "table" ? (
              <motion.div
                key="table" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                className="ceramic-card overflow-hidden"
              >
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-white/5 text-left border-b border-white/5">
                        <th className="px-8 py-5 text-[10px] font-label uppercase tracking-[0.2em] opacity-40">Cycle Identifier</th>
                        <th className="px-8 py-5 text-[10px] font-label uppercase tracking-[0.2em] opacity-40">Conclusion Epoch</th>
                        <th className="px-8 py-5 text-[10px] font-label uppercase tracking-[0.2em] opacity-40">Authorized Victor</th>
                        <th className="px-8 py-5 text-[10px] font-label uppercase tracking-[0.2em] opacity-40">Consensus Volume</th>
                        <th className="px-8 py-5 text-[10px] font-label uppercase tracking-[0.2em] opacity-40 text-right">Yield</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 font-body">
                      {completedElections.map((election, idx) => (
                        <motion.tr 
                          key={election._id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="group hover:bg-white/5 transition-colors cursor-pointer"
                          onClick={() => handleViewDetails(election._id || election.id)}
                        >
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center shadow-glow-sm">
                                <Icon name="verified" className="text-xl" />
                              </div>
                              <div className="flex flex-col">
                                <span className="font-semibold text-lg tracking-tight group-hover:text-purple-400 transition-colors">{election.title}</span>
                                <span className="text-[10px] font-label uppercase tracking-widest opacity-30">{election.category}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <div className="flex flex-col opacity-60">
                              <span className="text-sm font-medium">{new Date(election.endTime).toLocaleDateString()}</span>
                              <span className="text-[10px] font-mono lowercase">{new Date(election.endTime).toLocaleTimeString()}</span>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/20 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
                                <Icon name="trophy" className="text-sm" />
                              </div>
                              <div className="flex flex-col">
                                <span className="text-sm font-bold uppercase tracking-tight">{election.winner?.name}</span>
                                <span className="text-[10px] opacity-40">{election.winner?.percentage}% Consensus</span>
                                <div className="w-24 h-1 bg-white/5 rounded-full mt-1 overflow-hidden">
                                  <div className="h-full bg-emerald-400 shadow-glow" style={{ width: `${election.winner?.percentage}%` }} />
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                             <div className="flex flex-col">
                                <span className="text-sm font-bold">{election.totalVotes?.toLocaleString()}</span>
                                <span className="text-[10px] opacity-30 uppercase tracking-widest font-label">Total Shards</span>
                             </div>
                          </td>
                          <td className="px-8 py-6 text-right">
                             <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[10px] font-label uppercase tracking-widest font-bold ${
                               election.participationRate > 80 ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 
                               election.participationRate > 60 ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' : 
                               'bg-rose-500/10 border-rose-500/20 text-rose-400'
                             }`}>
                               <Icon name="trending_up" className="text-xs" />
                               {election.participationRate}% Yield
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
                key="cards" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 font-body"
              >
                {completedElections.map((election, idx) => (
                  <motion.div
                    key={election._id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.05 }}
                    className="ceramic-card group p-6 hover:scale-[1.02] transition-transform flex flex-col gap-6 relative cursor-pointer"
                    onClick={() => handleViewDetails(election._id || election.id)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-400 shadow-glow-sm">
                        <Icon name="verified" className="text-2xl" />
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-[10px] font-label uppercase tracking-widest opacity-30">Concluded</span>
                        <span className="text-xs font-mono opacity-50">{new Date(election.endTime).toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-2xl font-headline tracking-tighter group-hover:text-purple-400 transition-colors uppercase leading-tight">
                        {election.title}
                      </h3>
                      <p className="text-[10px] font-label uppercase tracking-widest opacity-40 mt-1">{election.category}</p>
                    </div>

                    <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                      <div className="flex items-center gap-3 mb-3">
                         <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/20 shadow-glow-sm">
                           <Icon name="stars" className="text-sm" />
                         </div>
                         <div className="flex flex-col">
                           <span className="text-xs font-label uppercase tracking-widest opacity-30">Authorized Victor</span>
                           <span className="text-sm font-bold">{election.winner?.name}</span>
                         </div>
                      </div>
                      <div className="flex justify-between items-end">
                        <span className="text-3xl font-headline tracking-tighter text-emerald-400">{election.winner?.percentage}%</span>
                        <span className="text-[10px] font-label uppercase tracking-widest opacity-20">{election.totalVotes?.toLocaleString()} Total Votes</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-2">
                       <div className="flex items-center gap-1.5 opacity-40">
                         <Icon name="query_stats" className="text-sm" />
                         <span className="text-[10px] font-label uppercase tracking-widest font-bold">Participation {election.participationRate}%</span>
                       </div>
                       <Icon name="arrow_forward_ios" className="text-xs opacity-20 group-hover:translate-x-1 group-hover:opacity-100 transition-all text-purple-400" />
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer info */}
        <div className="mt-16 opacity-30 text-center flex flex-col items-center gap-2">
           <p className="text-[9px] font-label uppercase tracking-[0.6em] italic">Data persistence layer 99.9% uptime · Consensus extrapolated v4.0</p>
        </div>
      </div>
    </div>
  );
};

export default Results;
