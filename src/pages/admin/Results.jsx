
import { useState, useEffect } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import AdminLayout from "../../components/AdminLayout";
import Icon from "../../components/Icon";

const Button = ({ children, onClick, variant = "primary", className = "", icon }) => {
  const variants = {
    primary: "bg-primary text-on-primary font-headline font-extrabold uppercase tracking-tight specular-top shadow-lg shadow-primary/10 hover:brightness-110",
    secondary: "bg-surface-container-high text-on-surface-variant font-label uppercase tracking-widest specular-top border border-white/5 hover:text-white hover:bg-surface-bright",
  };

  return (
    <button 
      onClick={onClick} 
      className={`relative flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 group active:scale-95 ${variants[variant]} ${className}`}
    >
      {icon && <Icon name={icon} className="text-xl group-hover:rotate-12 transition-transform" />}
      {children}
    </button>
  );
};

const StatCard = ({ label, value, icon, delay, trend = "Optimized" }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay }}
    className="bg-surface-container-low rounded-[24px] p-6 specular-top relative overflow-hidden group border border-white/5 hover:bg-surface-container-high transition-all duration-500 shadow-xl shadow-black/10"
  >
    <div className="relative z-10">
      <p className="font-label uppercase text-[10px] tracking-[0.2em] text-on-surface-variant mb-1 opacity-70">{label}</p>
      <h3 className="font-headline font-extrabold text-4xl text-white tracking-tighter">{value}</h3>
      <p className="font-label text-[10px] text-primary mt-2 flex items-center gap-1 uppercase tracking-widest">
        <Icon name="analytics" className="text-xs" />
        {trend}
      </p>
    </div>
    <div className="absolute -right-4 -bottom-4 w-24 h-24 opacity-10 group-hover:opacity-25 transition-opacity duration-500 rotate-12">
      <Icon name={icon} className="text-[100px] text-primary" />
    </div>
  </motion.div>
);

const Results = () => {
  const [completedElections, setCompletedElections] = useState([]);
  const [loading, setLoading] = useState(true);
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
            title: "Genesis Governance Fragment",
            category: "Core Protocol",
            endTime: new Date().toISOString(),
            totalVotes: 2847,
            totalEligibleVoters: 3200,
            winner: { name: "Dr. Sarah Johnson", votes: 1205, percentage: 42.3 },
            participationRate: 89.0,
          },
          {
            _id: "2", id: "2",
            title: "Student Union President 2024",
            category: "Campus Node",
            endTime: new Date().toISOString(),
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

    } catch (err) {
      addNotice("Failed to extrapolate analytics. Buffer error.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompletedElections();
  }, []);

  const handleViewDetails = (id) => {
    navigate(`/election/${id}/result`);
  };

  if (loading) return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
        className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent"
      />
    </div>
  );

  return (
    <AdminLayout title="Election Results">
      {/* Notifications */}
      <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-3 items-center pointer-events-none w-full max-w-md px-4">
        <AnimatePresence>
          {notices.map(notice => (
            <motion.div
              key={notice.id}
              initial={{ y: -20, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={`w-full px-6 py-4 rounded-2xl backdrop-blur-xl shadow-2xl flex items-center gap-3 border ${notice.type === 'error' ? 'bg-secondary/10 border-secondary/30' : 'bg-primary/10 border-primary/30'}`}
            >
              <Icon name={notice.type === 'error' ? 'warning' : 'insights'} className={notice.type === 'error' ? 'text-secondary' : 'text-primary'} />
              <span className="font-label uppercase text-[10px] tracking-widest text-white">{notice.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="flex flex-col gap-8">
        {/* Controls Row */}
        <div className="flex items-center justify-between gap-6">
          <div className="flex bg-surface-container-low p-1 rounded-2xl specular-top border border-white/5 shadow-xl">
            {["table", "cards"].map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-label uppercase text-[10px] tracking-widest transition-all duration-300 ${
                  viewMode === mode 
                    ? "bg-white/5 text-primary font-bold shadow-lg" 
                    : "text-on-surface-variant hover:text-white opacity-60"
                }`}
              >
                <Icon name={mode === 'table' ? 'analytics' : 'grid_view'} className="text-lg" />
                {mode === 'table' ? 'Table' : 'Grid'}
              </button>
            ))}
          </div>
          <Button onClick={fetchCompletedElections} variant="secondary" icon="refresh">Refresh Results</Button>
        </div>

        {/* Analytics Yield */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard label="Completed Elections" value={stats.totalCompleted} icon="history" delay={0.1} trend="Archives Safe" />
          <StatCard label="Total Votes" value={stats.totalVotes.toLocaleString()} icon="leaderboard" delay={0.2} trend="Verified" />
          <StatCard label="Avg Participation" value={`${stats.averageParticipation}%`} icon="equalizer" delay={0.3} trend="Stable" />
          <StatCard label="Monthly Conclusions" value={stats.thisMonth} icon="calendar_month" delay={0.4} trend="Target Met" />
        </div>

        {/* Main Roster */}
        <AnimatePresence mode="wait">
          {completedElections.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-surface-container-low rounded-[32px] flex flex-col items-center justify-center p-20 text-center border border-white/5 specular-top"
            >
              <div className="w-24 h-24 rounded-3xl bg-white/5 flex items-center justify-center mb-6 opacity-30 shadow-inner">
                <Icon name="data_alert" className="text-6xl" />
              </div>
              <h3 className="text-2xl font-headline font-extrabold text-white mb-4">No Concluded Nodes</h3>
              <p className="max-w-md mx-auto text-on-surface-variant opacity-60 mb-10 leading-relaxed font-body italic">
                All active consensus threads are currently in-flight. Concluded reports will materialize here once protocols terminate.
              </p>
            </motion.div>
          ) : viewMode === "table" ? (
            <motion.div
              key="table" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="bg-surface-container-low rounded-[32px] overflow-hidden border border-white/5 shadow-2xl shadow-black/40 specular-top"
            >
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-surface-container/50 text-left border-b border-white/5">
                      <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50">Election Title</th>
                      <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50 text-center">End Date</th>
                      <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50">Winner</th>
                      <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50 text-right">Participation Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-body">
                    {completedElections.map((election, idx) => (
                      <motion.tr 
                        key={election._id || election.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="group hover:bg-white/5 transition-colors cursor-pointer"
                        onClick={() => handleViewDetails(election._id || election.id)}
                      >
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-5">
                            <div className="w-12 h-12 rounded-2xl bg-surface-container-highest flex items-center justify-center text-primary group-hover:scale-110 transition-transform shadow-inner">
                              <Icon name="verified" className="text-xl" />
                            </div>
                            <div className="flex flex-col">
                              <span className="font-headline font-bold text-lg text-white leading-tight group-hover:text-primary transition-colors italic">{election.title}</span>
                              <span className="text-[10px] font-label uppercase tracking-widest opacity-40 mt-1">{election.category}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-center">
                          <div className="flex flex-col opacity-60">
                            <span className="text-sm font-bold text-white uppercase tracking-tighter">{new Date(election.endTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                            <span className="text-[10px] font-mono lowercase opacity-40">{new Date(election.endTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <div className="w-9 h-9 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.2)]">
                              <Icon name="emoji_events" className="text-sm" />
                            </div>
                            <div className="flex flex-col flex-1">
                              <div className="flex items-center justify-between mb-1.5 px-1">
                                <span className="text-xs font-headline font-black text-white uppercase tracking-tight">{election.winner?.name}</span>
                                <span className="text-[10px] font-label font-black text-primary uppercase">{election.winner?.percentage}%</span>
                              </div>
                              <div className="w-32 h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                                <div className="h-full iridescent-progress shadow-glow" style={{ width: `${election.winner?.percentage}%` }} />
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-right">
                           <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-[10px] font-label uppercase tracking-widest font-black shadow-inner ${
                             election.participationRate > 80 ? 'bg-primary/10 border-primary/20 text-primary shadow-primary/10' : 
                             election.participationRate > 60 ? 'bg-amber-400/10 border-amber-400/20 text-amber-400' : 
                             'bg-secondary/10 border-secondary/20 text-secondary'
                           }`}>
                             <Icon name="bolt" className="text-xs" />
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
              key="cards" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {completedElections.map((election, idx) => (
                <motion.div
                  key={election._id || election.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-surface-container-low rounded-[32px] group p-1 flex flex-col h-full hover:scale-[1.02] transition-all duration-300 border border-white/5 shadow-2xl specular-top cursor-pointer"
                  onClick={() => handleViewDetails(election._id || election.id)}
                >
                  <div className="p-8 pb-6 flex-1">
                    <div className="flex justify-between items-start mb-8">
                      <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-primary shadow-inner">
                        <Icon name="verified" className="text-3xl" />
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-[10px] font-label uppercase tracking-widest text-on-surface-variant opacity-40 mb-1">Epoch Terminal</span>
                        <span className="text-xs font-bold text-white uppercase tracking-tighter">{new Date(election.endTime).toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-2xl font-headline font-extrabold text-white mb-2 group-hover:text-primary transition-colors italic uppercase leading-none">
                        {election.title}
                      </h3>
                      <p className="text-[10px] font-label uppercase tracking-widest text-primary opacity-60 font-black">{election.category}</p>
                    </div>

                    <div className="mt-8 bg-surface-container/30 rounded-3xl p-6 border border-white/5 specular-top relative overflow-hidden group/victor">
                       <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-3xl -translate-y-12 translate-x-12 group-hover/victor:bg-primary/20 transition-all duration-500" />
                       <div className="flex items-center gap-4 mb-4">
                          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 shadow-glow-sm">
                            <Icon name="emoji_events" className="text-xl" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[9px] font-label uppercase tracking-widest text-on-surface-variant opacity-40">Authorized Victor</span>
                            <span className="text-sm font-black text-white uppercase tracking-tight">{election.winner?.name}</span>
                          </div>
                       </div>
                       <div className="flex justify-between items-end">
                        <span className="text-4xl font-headline font-black text-primary tracking-tighter shadow-primary/20">{election.winner?.percentage}%</span>
                        <div className="flex flex-col items-end opacity-40 gap-1">
                           <Icon name="trending_up" className="text-xs text-primary" />
                           <span className="text-[9px] font-label uppercase tracking-widest font-black">{election.totalVotes?.toLocaleString()} Shards</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 flex items-center justify-between border-t border-white/5">
                      <div className="flex items-center gap-2 opacity-30 group-hover:opacity-100 transition-opacity">
                         <Icon name="query_stats" className="text-sm text-primary" />
                         <span className="text-[9px] font-label uppercase tracking-[0.2em] font-black">Yield {election.participationRate}%</span>
                      </div>
                      <Icon name="chevron_right" className="text-lg opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all text-primary" />
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AdminLayout>
  );
};

export default Results;
