
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useSelector } from "react-redux";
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

const StatCard = ({ label, value, icon, delay, trend = "Safe" }) => (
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
        <Icon name="verified" className="text-xs" />
        {trend}
      </p>
    </div>
    <div className="absolute -right-4 -bottom-4 w-24 h-24 opacity-10 group-hover:opacity-25 transition-opacity duration-500 rotate-12">
      <Icon name={icon} className="text-[100px] text-primary" />
    </div>
  </motion.div>
);

const ApprovedCandidates = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("cards");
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
    } catch (err) {
      addNotice("Failed to sync authorized roster.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchApprovedCandidates();
  }, [token]);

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
    <AdminLayout title="Approved Candidates">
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
              <Icon name={notice.type === 'error' ? 'lock' : 'verified'} className={notice.type === 'error' ? 'text-secondary' : 'text-primary'} />
              <span className="font-label uppercase text-[10px] tracking-widest text-white">{notice.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="flex flex-col gap-8">
        {/* Controls Row */}
        <div className="flex items-center justify-end gap-6">
          <Button onClick={fetchApprovedCandidates} variant="secondary" icon="refresh">Sync Roster</Button>
        </div>

        {/* Stats Grid */}
        {/* Stats removed out for fidelity */}

        {/* Main Content */}
        <AnimatePresence mode="wait">
          {candidates.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-surface-container-low rounded-[32px] flex flex-col items-center justify-center p-20 text-center border border-white/5 specular-top"
            >
              <div className="w-24 h-24 rounded-3xl bg-white/5 flex items-center justify-center mb-6 opacity-30 shadow-inner">
                <Icon name="person_off" className="text-6xl" />
              </div>
              <h3 className="text-2xl font-headline font-extrabold text-white mb-4">No Approved Candidates Detected</h3>
              <p className="max-w-md mx-auto text-on-surface-variant opacity-60 mb-10 leading-relaxed font-body italic">
                No participants have achieved authorization status on the current consensus thread.
              </p>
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
                      <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50">Authorized Node</th>
                      <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50">Channel / Party</th>
                      <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50">Consensus Cycle</th>
                      <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50 text-right">Verification</th>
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
                          <div className="flex items-center gap-5">
                            <div className="w-10 h-10 rounded-xl bg-primary text-on-primary font-black flex items-center justify-center text-sm specular-top shadow-lg">
                              {candidate.userId?.name?.charAt(0) || "U"}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-headline font-bold text-lg text-white leading-tight group-hover:text-primary transition-colors">{candidate.userId?.name || "Unknown"}</span>
                              <span className="text-[10px] font-label uppercase tracking-widest opacity-40 italic">{candidate.userId?.email || "no-comms"}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-3 opacity-70 group-hover:opacity-100 transition-opacity">
                            <Icon name="account_tree" className="text-secondary text-sm" />
                            <span className="text-sm font-bold text-white uppercase tracking-wider">{candidate.party || "Independent"}</span>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-3 opacity-70">
                            <Icon name="hub" className="text-primary text-sm shadow-[0_0_8px_var(--color-primary)]" />
                            <span className="text-sm font-medium text-on-surface-variant">{candidate.electionId?.title || "N/A"}</span>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-right">
                           <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-label uppercase tracking-widest font-black shadow-glow-sm">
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
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {candidates.map((candidate, idx) => (
                <motion.div
                  key={candidate._id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-surface-container-low rounded-[32px] group p-1 flex flex-col h-full hover:scale-[1.02] transition-all duration-300 border border-white/5 shadow-2xl specular-top"
                >
                  <div className="p-8 pb-8 flex-1">
                    <div className="flex justify-between items-start mb-8">
                      <div className="w-16 h-16 rounded-2xl bg-primary text-on-primary font-black flex items-center justify-center text-3xl specular-top shadow-xl" style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)', borderRadius: 0 }}>
                        {candidate.userId?.name?.charAt(0) || "U"}
                      </div>
                      <div className="flex items-center gap-2 text-primary bg-primary/5 px-4 py-1.5 rounded-full border border-primary/10">
                        <Icon name="verified" className="text-sm" />
                        <span className="text-[10px] font-label uppercase tracking-widest font-black">Authorized</span>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-2xl font-headline font-extrabold text-white tracking-tight group-hover:text-primary transition-colors italic uppercase">
                        {candidate.userId?.name || "Unknown Fragment"}
                      </h3>
                      <p className="text-sm text-on-surface-variant opacity-60 font-body mt-2 leading-relaxed italic">{candidate.userId?.email || "anonymous-comms"}</p>
                    </div>

                    <div className="mt-8 pt-8 border-t border-white/5 space-y-5">
                       <div className="flex justify-between items-center text-[10px] font-label uppercase tracking-[0.2em]">
                        <span className="opacity-30">Party</span>
                        <span className="opacity-80 font-black text-white">{candidate.party || "Independent"}</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] font-label uppercase tracking-[0.2em]">
                        <span className="opacity-30">Election</span>
                        <span className="opacity-80 font-black text-white truncate max-w-[150px]">{candidate.electionId?.title || "N/A"}</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="opacity-20 uppercase font-label tracking-widest">Wallet Address</span>
                        <span className="opacity-40 text-on-surface-variant font-bold">{candidate.walletAddress?.slice(0, 12)}...</span>
                      </div>
                    </div>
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

export default ApprovedCandidates;
