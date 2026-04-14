
import { useState, useEffect } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import AdminLayout from "../../components/AdminLayout";
import Icon from "../../components/Icon";

const Button = ({ children, onClick, variant = "primary", className = "", icon, disabled = false }) => {
  const variants = {
    primary: "bg-primary text-on-primary font-headline font-extrabold uppercase tracking-tight specular-top shadow-lg shadow-primary/10 hover:brightness-110",
    secondary: "bg-surface-container-high text-on-surface-variant font-label uppercase tracking-widest specular-top border border-white/5 hover:text-white hover:bg-surface-bright",
    glass: "backdrop-blur-md bg-white/10 text-white hover:bg-white/20 border border-white/10",
    ghost: "text-on-surface-variant hover:text-white hover:bg-white/10",
    danger: "text-secondary/50 hover:text-secondary hover:bg-secondary/10"
  };

  return (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className={`relative flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 group active:scale-95 disabled:opacity-30 ${variants[variant]} ${className}`}
    >
      {icon && <Icon name={icon} className="text-xl group-hover:rotate-12 transition-transform" />}
      {children}
    </button>
  );
};

const StatusChip = ({ status }) => {
  const configs = {
    upcoming: { bg: "bg-amber-400/10", text: "text-amber-400", label: "Upcoming", icon: "schedule" },
    active: { bg: "bg-primary/10", text: "text-primary", label: "Active", icon: "play_arrow" },
    completed: { bg: "bg-surface-container-highest", text: "text-on-surface-variant", label: "Ended", icon: "check_circle" }
  };
  const config = configs[status] || configs.upcoming;

  return (
    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full ${config.bg} ${config.text} border border-white/5 shadow-sm`}>
      <Icon name={config.icon} className="text-xs" />
      <span className="uppercase tracking-[0.1em] font-label text-[10px] font-bold">{config.label}</span>
    </div>
  );
};

const StatCard = ({ label, value, icon, delay, trend = "+0%" }) => (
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
        <Icon name="trending_up" className="text-xs" />
        {trend}
      </p>
    </div>
    <div className="absolute -right-4 -bottom-4 w-24 h-24 opacity-10 group-hover:opacity-25 transition-opacity duration-500 rotate-12">
      <Icon name={icon} className="text-[100px] text-primary" />
    </div>
  </motion.div>
);

const ElectionListPage = () => {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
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
    } catch (err) {
      addNotice("Failed to fetch elections. Consensus desync.", "error");
    } finally {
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
      addNotice("Election node purged from network", "success");
    } catch (error) {
      addNotice("Purge failed. Database locked.", "error");
    }
  };

  const handleStart = async (id) => {
    try {
      const host = import.meta.env.VITE_API_BASE_URL;
      await axios.put(`${host}/api/election/${id}/start`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchElections();
      addNotice("Election cycle broadcasted LIVE", "success");
    } catch (error) {
      addNotice("Broadcast failure. Cluster error.", "error");
    }
  };

  const handleEnd = async (id) => {
    try {
      const host = import.meta.env.VITE_API_BASE_URL;
      await axios.put(`${host}/api/election/${id}/end`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchElections();
      addNotice("Election cycle concluded", "success");
    } catch (error) {
      addNotice("Terminal protocol failed.", "error");
    }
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
    <AdminLayout title="Election Management">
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
              <Icon name={notice.type === 'error' ? 'warning' : 'auto_awesome'} className={notice.type === 'error' ? 'text-secondary' : 'text-primary'} />
              <span className="font-label uppercase text-[10px] tracking-widest text-white">{notice.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="flex flex-col gap-8">
        {/* Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-6">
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
                <Icon name={mode === 'table' ? 'reorder' : 'grid_view'} className="text-lg" />
                {mode === 'table' ? 'List' : 'Grid'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Button onClick={fetchElections} variant="secondary" icon="refresh">Sync Nodes</Button>
            <Button onClick={() => navigate("/admin/create-election")} variant="primary" icon="add">Deploy New</Button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard label="Total Nodes" value={stats.total} icon="account_tree" delay={0.1} trend="Stable" />
          <StatCard label="Scheduled" value={stats.upcoming} icon="event" delay={0.2} trend="Pending" />
          <StatCard label="Live Broadcast" value={stats.ongoing} icon="rocket_launch" delay={0.3} trend="Active" />
          <StatCard label="Archived" value={stats.completed} icon="auto_stories" delay={0.4} trend="Locked" />
        </div>

        {/* Content Area */}
        <AnimatePresence mode="wait">
          {elections.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-surface-container-low rounded-[32px] flex flex-col items-center justify-center p-20 text-center border border-white/5 specular-top"
            >
              <div className="w-24 h-24 rounded-3xl bg-white/5 flex items-center justify-center mb-6 opacity-30 shadow-inner">
                <Icon name="search_off" className="text-6xl" />
              </div>
              <h3 className="text-2xl font-headline font-extrabold text-white mb-4">No Active Nodes Detected</h3>
              <p className="max-w-md mx-auto text-on-surface-variant opacity-60 mb-10 leading-relaxed font-body italic">
                The decentralized network is currently silent. Deploy a new voting fragment to initiate consensus.
              </p>
              <Button onClick={() => navigate("/admin/create-election")} variant="primary" className="px-10">Initialize Genesis</Button>
            </motion.div>
          ) : viewMode === "table" ? (
            <motion.div
              key="table"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-surface-container-low rounded-[32px] overflow-hidden border border-white/5 shadow-2xl shadow-black/40 specular-top"
            >
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-surface-container/50 text-left border-b border-white/5">
                      <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50">Election Title</th>
                      <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50 text-center">Status</th>
                      <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50">Start Date</th>
                      <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50">End Date</th>
                      <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-body">
                    {elections.map((election, idx) => (
                      <motion.tr 
                        key={election._id || election.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="group hover:bg-white/5 transition-colors"
                      >
                        <td className="px-8 py-6 cursor-pointer" onClick={() => navigate(`/election/${election._id || election.id}`)}>
                          <div className="flex items-center gap-5">
                            <div className="w-12 h-12 rounded-2xl bg-surface-container-highest flex items-center justify-center text-primary group-hover:scale-110 transition-transform shadow-inner">
                              <Icon name="how_to_vote" />
                            </div>
                            <span className="font-headline font-bold text-lg text-white leading-tight">{election.title}</span>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-center">
                          <div className="inline-flex">
                            <StatusChip status={election.status} />
                          </div>
                        </td>
                        <td className="px-8 py-6 text-on-surface-variant">
                          <span className="text-sm font-bold text-white uppercase tracking-wider font-headline">
                              {election.startDate ? format(new Date(election.startDate), "MMM d, yyyy") : "N/A"}
                          </span>
                        </td>
                        <td className="px-8 py-6 text-on-surface-variant">
                          <span className="text-sm font-bold text-white uppercase tracking-wider font-headline">
                              {election.endDate ? format(new Date(election.endDate), "MMM d, yyyy") : "N/A"}
                          </span>
                        </td>
                        <td className="px-8 py-6 text-right">
                           <div className="flex items-center justify-end gap-2">
                              {election.status === "upcoming" && (
                                <Button 
                                  variant="glass" 
                                  icon="play_arrow" 
                                  onClick={(e) => { e.stopPropagation(); handleStart(election._id || election.id); }}
                                  className="w-11 h-11 p-0 rounded-xl text-primary"
                                />
                              )}
                              {election.status === "active" && (
                                <Button 
                                  variant="glass" 
                                  icon="stop" 
                                  onClick={(e) => { e.stopPropagation(); handleEnd(election._id || election.id); }}
                                  className="w-11 h-11 p-0 rounded-xl text-secondary"
                                />
                              )}
                              <Button 
                                variant="danger" 
                                icon="delete" 
                                onClick={(e) => { e.stopPropagation(); handleDelete(election._id || election.id); }}
                                className="w-11 h-11 p-0 rounded-xl"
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
                  key={election._id || election.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-surface-container-low rounded-[32px] group p-1 flex flex-col h-full hover:scale-[1.02] transition-all duration-300 border border-white/5 shadow-2xl specular-top"
                  onClick={() => navigate(`/election/${election._id || election.id}`)}
                >
                  <div className="p-8 pb-4 flex-1">
                    <div className="flex items-start justify-between mb-8">
                       <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-primary shadow-inner">
                          <Icon name="verified_user" className="text-3xl" />
                       </div>
                       <StatusChip status={election.status} />
                    </div>
                    <h3 className="text-2xl font-headline font-extrabold text-white mb-3 group-hover:text-primary transition-colors line-clamp-2 italic">
                      {election.title}
                    </h3>
                    <div className="space-y-5 pt-5 border-t border-white/5">
                      <div className="flex items-center gap-4 group/item">
                        <Icon name="event_available" className="text-primary opacity-40 group-hover/item:opacity-100 transition-opacity" />
                        <div className="flex flex-col">
                          <span className="text-[10px] font-label uppercase text-on-surface-variant opacity-40 tracking-widest">Activation Time</span>
                          <span className="text-sm font-bold text-white uppercase tracking-wider font-headline">
                            {election.startDate ? format(new Date(election.startDate), "MMM d, yy · HH:mm") : "Unscheduled"}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 group/item">
                        <Icon name="event_busy" className="text-secondary opacity-40 group-hover/item:opacity-100 transition-opacity" />
                        <div className="flex flex-col">
                          <span className="text-[10px] font-label uppercase text-on-surface-variant opacity-40 tracking-widest">Termination Point</span>
                          <span className="text-sm font-bold text-white uppercase tracking-wider font-headline">
                            {election.endDate ? format(new Date(election.endDate), "MMM d, yy · HH:mm") : "Unscheduled"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-6 bg-surface-container/30 rounded-b-[30px] flex items-center gap-3">
                      <Button 
                        variant="secondary" 
                        icon="visibility" 
                        onClick={(e) => { e.stopPropagation(); navigate(`/election/${election._id || election.id}`); }}
                        className="flex-1 text-[10px]"
                      >
                        Inspect Node
                      </Button>
                      
                      {election.status === "upcoming" && (
                        <Button 
                          variant="glass" 
                          icon="rocket_launch" 
                          onClick={(e) => { e.stopPropagation(); handleStart(election._id || election.id); }}
                          className="flex-1 text-[10px] text-primary"
                        >
                          Launch
                        </Button>
                      )}

                      {election.status === "active" && (
                        <Button 
                          variant="glass" 
                          icon="stop" 
                          onClick={(e) => { e.stopPropagation(); handleEnd(election._id || election.id); }}
                          className="flex-1 text-[10px] text-secondary"
                        >
                          End
                        </Button>
                      )}

                      <Button 
                        variant="danger" 
                        icon="delete" 
                        onClick={(e) => { e.stopPropagation(); handleDelete(election._id || election.id); }}
                        className="w-12 h-12 p-0 rounded-xl"
                      />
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

export default ElectionListPage;