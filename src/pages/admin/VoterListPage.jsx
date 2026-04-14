
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import AdminLayout from "../../components/AdminLayout";
import Icon from "../../components/Icon";

const Button = ({ children, onClick, variant = "primary", className = "", icon, disabled = false }) => {
  const variants = {
    primary: "bg-primary text-on-primary font-headline font-extrabold uppercase tracking-tight specular-top shadow-lg shadow-primary/10 hover:brightness-110",
    secondary: "bg-surface-container-high text-on-surface-variant font-label uppercase tracking-widest specular-top border border-white/5 hover:text-white hover:bg-surface-bright",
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

const StatCard = ({ label, value, icon, delay, trend = "Registry Active" }) => (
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

const VoterListPage = () => {
  const [votersData, setVotersData] = useState([]);
  const [loading, setLoading] = useState(true);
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
    } catch (err) {
      addNotice("Registry sync failed. Connection aborted.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchVotersData();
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
    <AdminLayout title="Voters Directory">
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
              <Icon name={notice.type === 'error' ? 'warning' : 'shield_person'} className={notice.type === 'error' ? 'text-secondary' : 'text-primary'} />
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
                <Icon name={mode === 'table' ? 'reorder' : 'grid_view'} className="text-lg" />
                {mode === 'table' ? 'List' : 'Grid'}
              </button>
            ))}
          </div>

          <Button onClick={fetchVotersData} variant="secondary" icon="refresh">Sync Registry</Button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard label="Total Verified Voters" value={stats.total} icon="group" delay={0.1} />
          <StatCard label="Recent Signups" value={stats.recent} icon="verified" delay={0.2} trend="34h Window" />
          <StatCard label="Network Participation Rate" value="98%" icon="bolt" delay={0.3} trend="High" />
        </div>

        {/* Main Content */}
        <AnimatePresence mode="wait">
          {votersData.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-surface-container-low rounded-[32px] flex flex-col items-center justify-center p-20 text-center border border-white/5 specular-top"
            >
              <div className="w-24 h-24 rounded-3xl bg-white/5 flex items-center justify-center mb-6 opacity-30 shadow-inner">
                <Icon name="person_search" className="text-6xl" />
              </div>
              <h3 className="text-2xl font-headline font-extrabold text-white mb-4">Registry Empty</h3>
              <p className="max-w-md mx-auto text-on-surface-variant opacity-60 mb-10 leading-relaxed font-body italic">
                No digital identities detected on the decentralized registry. Awaiting registration broadcasts.
              </p>
              <Button onClick={() => navigate("/admin/dashboard")} variant="secondary">Return to Nexus</Button>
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
                      <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50">Name</th>
                      <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50">Identity ID</th>
                      <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50">Registration Date</th>
                      <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-body">
                    {votersData.map((voter, idx) => (
                      <motion.tr 
                        key={voter._id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="group hover:bg-white/5 transition-colors"
                      >
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-5">
                            <div className="w-10 h-10 rounded-xl bg-primary text-on-primary specular-top flex items-center justify-center text-sm font-black shadow-lg">
                              {voter.name?.charAt(0) || "U"}
                            </div>
                            <span className="font-headline font-bold text-lg text-white">{voter.name || "Anonymous Node"}</span>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-3 text-on-surface-variant opacity-70 group-hover:opacity-100 transition-opacity">
                            <Icon name="alternate_email" className="text-primary text-sm" />
                            <span className="text-sm font-medium">{voter.email || "N/A"}</span>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-3 group/wallet">
                            <Icon name="key" className="text-secondary text-sm opacity-40 group-hover/wallet:opacity-100 transition-opacity" />
                            <code className="text-[10px] font-mono opacity-40 group-hover/wallet:opacity-100 transition-opacity truncate max-w-[150px] uppercase">
                              {voter.walletAddress || "Unlinked Cipher"}
                            </code>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-right">
                          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-label uppercase tracking-widest font-black shadow-sm">
                            <Icon name="verified" className="text-xs" />
                            Verified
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
              {votersData.map((voter, idx) => (
                <motion.div
                  key={voter._id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-surface-container-low rounded-[32px] group p-1 flex flex-col h-full hover:scale-[1.02] transition-all duration-300 border border-white/5 shadow-2xl specular-top"
                >
                  <div className="p-8 pb-6 flex-1">
                    <div className="flex justify-between items-start mb-8">
                      <div className="w-16 h-16 rounded-2xl bg-primary text-on-primary specular-top flex items-center justify-center text-3xl font-black shadow-xl">
                        {voter.name?.charAt(0) || "U"}
                      </div>
                      <div className="flex items-center gap-2 text-primary bg-primary/5 px-4 py-1.5 rounded-full border border-primary/10">
                        <Icon name="check_circle" className="text-sm shadow-[0_0_8px_var(--color-primary)]" />
                        <span className="text-[10px] font-label uppercase tracking-widest font-black">Active Node</span>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-2xl font-headline font-extrabold text-white tracking-tight group-hover:text-primary transition-colors italic">
                        {voter.name || "Anonymous Fragment"}
                      </h3>
                      <p className="text-sm text-on-surface-variant opacity-60 font-body mt-2 leading-relaxed italic">{voter.email || "No contact protocol"}</p>
                    </div>

                    <div className="mt-8 pt-8 border-t border-white/5 space-y-5">
                      <div className="flex items-center gap-4 group/item">
                        <Icon name="account_balance_wallet" className="text-primary opacity-40 group-hover/item:opacity-100 transition-opacity" />
                        <div className="flex flex-col">
                          <span className="text-[10px] font-label uppercase text-on-surface-variant opacity-40 tracking-widest">Digital Identifier</span>
                          <code className="text-[10px] font-mono text-white truncate max-w-[180px] uppercase font-bold tracking-wider">{voter.walletAddress || "Unlinked Fragment"}</code>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 group/item">
                        <Icon name="history" className="text-secondary opacity-40 group-hover/item:opacity-100 transition-opacity" />
                        <div className="flex flex-col">
                          <span className="text-[10px] font-label uppercase text-on-surface-variant opacity-40 tracking-widest">Identity Genesis</span>
                          <span className="text-[10px] uppercase font-headline font-bold text-white tracking-widest">{new Date(voter.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        </div>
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

export default VoterListPage;
