
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import AdminLayout from "../../components/AdminLayout";
import Icon from "../../components/Icon";

const Button = ({ children, onClick, variant = "primary", className = "", icon, disabled = false }) => {
  const variants = {
    primary: "bg-primary text-on-primary font-headline font-extrabold uppercase tracking-tight specular-top shadow-lg shadow-primary/10 hover:brightness-110",
    secondary: "bg-surface-container-high text-on-surface-variant font-label uppercase tracking-widest specular-top border border-white/5 hover:text-white hover:bg-surface-bright",
    emerald: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20",
    secondary_tonal: "bg-secondary/10 text-secondary border border-secondary/20 hover:bg-secondary/20",
  };

  return (
    <button 
      onClick={onClick} 
      disabled={disabled} 
      className={`relative flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all duration-300 group active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
    >
      {icon && <Icon name={icon} className="text-xl group-hover:rotate-12 transition-transform" />}
      {children}
    </button>
  );
};

const StatCard = ({ label, value, icon, delay, trend = "Pending Audit" }) => (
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
        <Icon name="verified_user" className="text-xs" />
        {trend}
      </p>
    </div>
    <div className="absolute -right-4 -bottom-4 w-24 h-24 opacity-10 group-hover:opacity-25 transition-opacity duration-500 rotate-12">
      <Icon name={icon} className="text-[100px] text-primary" />
    </div>
  </motion.div>
);

const RequestApproval = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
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
    } catch (err) {
      addNotice("Candidacy registry sync failed.", "error");
    } finally {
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
      addNotice(`Candidacy identity ${action}d successfully.`, "success");
      fetchRequests();
    } catch (err) {
      addNotice(`Protocol violation during ${action}.`, "error");
    } finally {
      setProcessingId(null);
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
    <AdminLayout title="Candidacy Review">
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
              <Icon name={notice.type === 'error' ? 'report' : 'verified'} className={notice.type === 'error' ? 'text-secondary' : 'text-primary'} />
              <span className="font-label uppercase text-[10px] tracking-widest text-white">{notice.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="flex flex-col gap-8">
        {/* Controls Row */}
        <div className="flex items-center justify-end">
          <Button onClick={fetchRequests} variant="secondary" icon="refresh">Sync Requests</Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard label="Pending" value={stats.pending} icon="pending" delay={0.1} />
          <StatCard label="Approved" value={stats.approved} icon="check_circle" delay={0.2} trend="Verified" />
          <StatCard label="Rejected" value={stats.rejected} icon="cancel" delay={0.3} trend="Declined" />
          <StatCard label="Total Requests" value={stats.total} icon="analytics" delay={0.4} trend="Processed" />
        </div>

        {/* Request Table */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-surface-container-low rounded-[32px] overflow-hidden border border-white/5 shadow-2xl shadow-black/40 specular-top"
        >
          {requests.length === 0 ? (
            <div className="p-24 text-center flex flex-col items-center">
              <div className="w-24 h-24 rounded-3xl bg-white/5 flex items-center justify-center mb-6 opacity-30 shadow-inner">
                <Icon name="inbox_customize" className="text-6xl" />
              </div>
              <h3 className="text-2xl font-headline font-extrabold text-white mb-4">No Pending Requests</h3>
              <p className="max-w-md mx-auto text-on-surface-variant opacity-60 leading-relaxed font-body italic">
                There are no pending candidate approval requests at this time.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-surface-container/50 text-left border-b border-white/5">
                    <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50">Candidate Name</th>
                    <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50">Party</th>
                    <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50">Election Title</th>
                    <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-body">
                  {requests.map((request, idx) => (
                    <motion.tr 
                      key={request._id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="group hover:bg-white/5 transition-colors"
                    >
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-5">
                          <div className="w-10 h-10 rounded-xl bg-primary text-on-primary font-black flex items-center justify-center text-sm specular-top shadow-lg">
                            {request.userId?.name?.charAt(0) || "U"}
                          </div>
                          <div>
                            <span className="block font-headline font-bold text-lg text-white leading-tight">{request.userId?.name || "Unknown Candidate"}</span>
                            <span className="text-[10px] font-label uppercase tracking-widest opacity-40 mt-1 block">ID: {request._id.slice(-8)}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                          <Icon name="account_tree" className="text-primary text-sm opacity-50" />
                          <span className="text-sm font-bold text-white uppercase tracking-wider">{request.party || "Independent Node"}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                          <Icon name="event" className="text-secondary text-sm opacity-50" />
                          <span className="text-sm font-medium text-on-surface-variant">{request.electionId?.title || "Cycle Unknown"}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <Button 
                            variant="emerald" 
                            icon={processingId === request._id ? "sync" : "verified_user"} 
                            disabled={processingId === request._id}
                            onClick={() => handleDecision(request._id, 'approve')}
                            className="px-6 py-2.5"
                          >
                           <span className="text-[10px] font-label uppercase tracking-widest font-black">Authorize</span>
                          </Button>
                          <Button 
                            variant="secondary_tonal" 
                            icon={processingId === request._id ? "sync" : "gpp_bad"} 
                            disabled={processingId === request._id}
                            onClick={() => handleDecision(request._id, 'reject')}
                            className="px-6 py-2.5"
                          >
                            <span className="text-[10px] font-label uppercase tracking-widest font-black">Decline</span>
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </AdminLayout>
  );
};

export default RequestApproval;
