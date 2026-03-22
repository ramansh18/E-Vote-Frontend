import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";

// UI Components
const Icon = ({ name, className = "" }) => <span className={`material-symbols-outlined ${className}`}>{name}</span>;

const Button = ({ children, onClick, variant = "primary", className = "", icon, disabled = false }) => {
  const baseStyles = "relative flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all duration-300 overflow-hidden group active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "polished-resin shadow-glow text-white hover:brightness-110",
    secondary: "ceramic-card text-[var(--color-on-surface)] hover:bg-[var(--color-surface-container-high)]",
    emerald: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20",
    rose: "bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20",
    ghost: "text-[var(--color-on-surface-variant)] hover:bg-white/5"
  };

  return (
    <button onClick={onClick} disabled={disabled} className={`${baseStyles} ${variants[variant]} ${className}`}>
      {icon && <Icon name={icon} className="text-xl group-hover:rotate-12 transition-transform" />}
      {children}
    </button>
  );
};

const StatTile = ({ label, value, icon, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="ceramic-card p-5 flex items-center gap-4 border-l-4 border-opacity-50"
    style={{ borderColor: `var(--color-${color})` }}
  >
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-[var(--color-${color})]/10 text-[var(--color-${color})]`}>
      <Icon name={icon} />
    </div>
    <div>
      <span className="text-[10px] font-label uppercase tracking-widest opacity-40 block">{label}</span>
      <h3 className="text-2xl font-headline tracking-tighter">{value}</h3>
    </div>
  </motion.div>
);

const RequestApproval = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processingId, setProcessingId] = useState(null);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [notices, setNotices] = useState([]);

  const token = useSelector((state) => state.auth.token);
  const navigate = useNavigate();

  const addNotice = (message, type = "success") => {
    const id = Date.now();
    setNotices(prev => [...prev, { id, message, type }]);
    setTimeout(() => setNotices(prev => prev.filter(n => n.id !== id)), 5000);
  };

  const fetchRequests = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const host = import.meta.env.VITE_API_BASE_URL;
      const response = await axios.get(`${host}/api/candidate/all-requests`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const all = response.data.requests;
      setRequests(all.filter(r => r.status === "pending"));
      setStats({
        total: all.length,
        pending: all.filter(r => r.status === "pending").length,
        approved: all.filter(r => r.status === "approved").length,
        rejected: all.filter(r => r.status === "rejected").length,
      });
      setLoading(false);
    } catch (err) {
      setError("Failed to sync candidacy data.");
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchRequests();
  }, [token]);

  const handleDecision = async (id, action) => {
    try {
      setProcessingId(id);
      const host = import.meta.env.VITE_API_BASE_URL;
      const endpoint = action === 'approve' ? 'approve-candidate' : 'reject-candidate';
      await axios.put(`${host}/api/candidate/${endpoint}/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      addNotice(`Candidacy ${action}d successfully.`, "success");
      fetchRequests();
    } catch (err) {
      addNotice(`Protocol error during ${action}.`, "error");
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[var(--color-surface)] flex flex-col items-center justify-center p-8 relative">
      <div className="noise-overlay" />
      <div className="radial-orb-tl opacity-20" />
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: "linear" }}>
        <Icon name="progress_activity" className="text-4xl text-[var(--color-primary)] opacity-50" />
      </motion.div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--color-surface)] relative overflow-hidden font-body text-[var(--color-on-surface)]">
      <div className="noise-overlay pointer-events-none" />
      <div className="radial-orb-tl opacity-40" />
      <div className="radial-orb-br opacity-40" />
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
              className={`px-6 py-3 rounded-2xl glass shadow-2xl flex items-center gap-3 border ${notice.type === 'error' ? 'border-rose-500/30' : 'border-emerald-500/30'}`}
            >
              <Icon name={notice.type === 'error' ? 'report' : 'verified'} className={notice.type === 'error' ? 'text-rose-400' : 'text-emerald-400'} />
              <span className="font-medium">{notice.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div className="flex flex-col gap-2">
             <button 
              onClick={() => navigate("/admin/dashboard")}
              className="flex items-center gap-2 text-xs font-label uppercase tracking-widest text-[var(--color-on-surface-variant)] hover:text-[var(--color-primary)] transition-colors group mb-2 w-fit"
            >
              <Icon name="arrow_back" className="text-sm group-hover:-translate-x-1 transition-transform" />
              Retreat to Nexus
            </button>
            <h1 className="text-5xl font-headline tracking-tighter">
              Candidacy <span className="text-[var(--color-primary)] font-medium">Review</span>
            </h1>
            <p className="opacity-60 font-body">Authorize or decline protocol participants for upcoming consensus cycles.</p>
          </div>
          <Button onClick={fetchRequests} variant="secondary" icon="refresh">Sync Registry</Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <StatTile label="Awaiting Review" value={stats.pending} icon="pending" color="primary" delay={0.1} />
          <StatTile label="Authorized Nodes" value={stats.approved} icon="check_circle" color="primary" delay={0.2} />
          <StatTile label="Declined Fragments" value={stats.rejected} icon="cancel" color="primary" delay={0.3} />
          <StatTile label="Throughput" value={stats.total} icon="analytics" color="primary" delay={0.4} />
        </div>

        {/* Request Table */}
        <div className="ceramic-card overflow-hidden">
          {requests.length === 0 ? (
            <div className="p-20 text-center flex flex-col items-center">
              <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6 opacity-20">
                <Icon name="inbox_customize" className="text-5xl" />
              </div>
              <h3 className="text-2xl font-headline opacity-40">Static Registry</h3>
              <p className="text-[var(--color-on-surface-variant)] opacity-30 mt-2 font-body">No pending candidacy broadcasts detected.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-white/5 text-left">
                    <th className="px-8 py-5 text-[10px] font-label uppercase tracking-widest opacity-40">Participant Identity</th>
                    <th className="px-8 py-5 text-[10px] font-label uppercase tracking-widest opacity-40">Entity / Party</th>
                    <th className="px-8 py-5 text-[10px] font-label uppercase tracking-widest opacity-40">Consensus Cycle</th>
                    <th className="px-8 py-5 text-[10px] font-label uppercase tracking-widest opacity-40">Wallet Fragment</th>
                    <th className="px-8 py-5 text-[10px] font-label uppercase tracking-widest opacity-40 text-center">Protocol Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {requests.map((request, idx) => (
                    <motion.tr 
                      key={request._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="group hover:bg-white/5 transition-colors"
                    >
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl polished-resin shadow-glow flex items-center justify-center text-white font-bold">
                            {request.userId?.name?.charAt(0) || "U"}
                          </div>
                          <div>
                            <span className="block font-medium">{request.userId?.name || "Unknown Fragment"}</span>
                            <span className="text-[10px] opacity-40 font-mono">{request._id.slice(-8)}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-2">
                          <Icon name="account_tree" className="text-sm opacity-30" />
                          <span className="text-sm">{request.party || "Independent"}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-2">
                          <Icon name="event" className="text-sm opacity-30 text-[var(--color-primary)]" />
                          <span className="text-sm">{request.electionId?.title || "Cycle Unknown"}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className="text-[10px] font-mono opacity-30 group-hover:opacity-100 transition-opacity">
                          {request.walletAddress?.slice(0, 16) || "Cipher Error"}...
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center justify-center gap-2">
                          <Button 
                            variant="emerald" 
                            icon={processingId === request._id ? "sync" : "verified_user"} 
                            disabled={processingId === request._id}
                            onClick={() => handleDecision(request._id, 'approve')}
                            className="px-4 py-2"
                          >
                           <span className="text-xs font-label uppercase tracking-widest font-bold">Authorize</span>
                          </Button>
                          <Button 
                            variant="rose" 
                            icon={processingId === request._id ? "sync" : "gpp_bad"} 
                            disabled={processingId === request._id}
                            onClick={() => handleDecision(request._id, 'reject')}
                            className="px-4 py-2"
                          >
                            <span className="text-xs font-label uppercase tracking-widest font-bold">Decline</span>
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        
        {/* Footer info */}
        <div className="mt-12 text-center">
           <p className="text-[10px] font-label uppercase tracking-[0.4em] opacity-20 italic">
             Review protocol v4.2 · Secure Consensus Layer
           </p>
        </div>
      </div>
    </div>
  );
};

export default RequestApproval;
