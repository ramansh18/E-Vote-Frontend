import { useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { format, differenceInHours, differenceInMinutes, isAfter, isBefore } from "date-fns";

// UI Components
const Icon = ({ name, className = "" }) => <span className={`material-symbols-outlined ${className}`}>{name}</span>;

const Button = ({ children, onClick, variant = "primary", className = "", icon, disabled = false, type = "button" }) => {
  const baseStyles = "relative flex items-center justify-center gap-2 px-8 py-4 rounded-2xl font-medium transition-all duration-300 overflow-hidden group active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100";
  const variants = {
    primary: "polished-resin shadow-glow text-white hover:brightness-110",
    secondary: "ceramic-card text-[var(--color-on-surface)] hover:bg-[var(--color-surface-container-high)]",
    glass: "backdrop-blur-md bg-white/10 text-white hover:bg-white/20 border border-white/10",
    ghost: "text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container-low)]"
  };

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${baseStyles} ${variants[variant]} ${className}`}>
      {icon && <Icon name={icon} className="text-xl group-hover:rotate-12 transition-transform" />}
      {children}
    </button>
  );
};

const InputField = ({ label, value, onChange, error, placeholder, icon, type = "text", multiline = false, rows = 4 }) => (
  <div className="flex flex-col gap-2 w-full">
    <label className="text-xs font-label uppercase tracking-widest text-[var(--color-on-surface-variant)] opacity-70 ml-1">
      {label}
    </label>
    <div className={`relative ceramic-card p-1 group transition-all duration-300 ${error ? 'border-red-500/50 shadow-[0_0_15px_-5px_rgba(239,68,68,0.3)]' : 'focus-within:border-[var(--color-primary)]/50 focus-within:shadow-glow'}`}>
      <div className="absolute left-5 top-5 text-[var(--color-primary)] opacity-40 group-focus-within:opacity-100 transition-opacity">
        <Icon name={icon} className="text-2xl" />
      </div>
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          className="w-full bg-transparent border-none focus:ring-0 px-14 py-4 text-lg font-body placeholder:opacity-30 resize-none outline-none"
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent border-none focus:ring-0 px-14 py-4 text-lg font-body placeholder:opacity-30 outline-none"
        />
      )}
    </div>
    <AnimatePresence>
      {error && (
        <motion.span initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="text-xs text-red-400 font-medium ml-1">
          {error}
        </motion.span>
      )}
    </AnimatePresence>
  </div>
);

const CreateElection = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [notices, setNotices] = useState([]);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    startTime: "",
    endTime: "",
    category: "general",
    priority: "medium",
  });

  const token = useSelector((state) => state.auth.token);
  const navigate = useNavigate();

  const steps = [
    { label: "Genesis", description: "Node Identity", icon: "auto_awesome" },
    { label: "Temporal", description: "Cycle Calibration", icon: "schedule" },
    { label: "Consensus", description: "Final Verification", icon: "verified" },
  ];

  const categories = [
    { value: "general", label: "General Consensus", icon: "public" },
    { value: "local", label: "Local Segment", icon: "neighborhood" },
    { value: "student", label: "Academic Tier", icon: "school" },
    { value: "corporate", label: "Entity Level", icon: "business" },
  ];

  const addNotice = (message, type = "success") => {
    const id = Date.now();
    setNotices(prev => [...prev, { id, message, type }]);
    setTimeout(() => setNotices(prev => prev.filter(n => n.id !== id)), 5000);
  };

  const validate = () => {
    const newErrors = {};
    if (activeStep === 0) {
      if (!formData.title.trim()) newErrors.title = "A unique identifier title is required.";
      else if (formData.title.length < 5) newErrors.title = "Protocol requires a more descriptive title (min 5 characters).";
      if (!formData.description.trim()) newErrors.description = "Operational description is mandatory.";
    }
    if (activeStep === 1) {
      if (!formData.startTime) newErrors.startTime = "Temporal start anchor missing.";
      else if (isBefore(new Date(formData.startTime), new Date())) newErrors.startTime = "Cycles must be projected into the future.";
      
      if (!formData.endTime) newErrors.endTime = "Temporal termination anchor missing.";
      else if (formData.startTime && isBefore(new Date(formData.endTime), new Date(formData.startTime))) 
        newErrors.endTime = "Termination must occur post-initialization.";
      else if (formData.startTime && differenceInMinutes(new Date(formData.endTime), new Date(formData.startTime)) < 60)
        newErrors.endTime = "Minimum operational cycle is 60 minutes.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validate()) setActiveStep(prev => prev + 1);
  };

  const handleBack = () => setActiveStep(prev => prev - 1);

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const host = import.meta.env.VITE_API_BASE_URL;
      const response = await axios.post(`${host}/api/election`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.status === 201) {
        addNotice("Genesis successful. Broadcasting to network...", "success");
        setTimeout(() => navigate("/admin/dashboard"), 2000);
      }
    } catch (err) {
      addNotice(err.response?.data?.message || "Genesis failed. Consensus error.", "error");
    } finally {
      setLoading(false);
    }
  };

  const calculateDuration = () => {
    if (!formData.startTime || !formData.endTime) return null;
    const start = new Date(formData.startTime);
    const end = new Date(formData.endTime);
    const hours = differenceInHours(end, start);
    const minutes = differenceInMinutes(end, start) % 60;
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="min-h-screen bg-[var(--color-surface)] relative overflow-hidden font-body text-[var(--color-on-surface)]">
      <div className="noise-overlay pointer-events-none" />
      <div className="radial-orb-tl opacity-30" />
      <div className="radial-orb-br opacity-30" />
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
              className={`px-8 py-4 rounded-2xl glass shadow-2xl flex items-center gap-3 border ${notice.type === 'error' ? 'border-red-500/30' : 'border-[var(--color-primary)]/30'}`}
            >
              <Icon name={notice.type === 'error' ? 'warning' : 'auto_awesome'} className={notice.type === 'error' ? 'text-red-400' : 'text-[var(--color-primary)]'} />
              <span className="font-medium tracking-tight">{notice.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-12 relative z-10 flex flex-col min-h-screen">
        {/* Header */}
        <div className="flex flex-col gap-2 mb-12">
          <button 
            onClick={() => navigate("/admin/dashboard")}
            className="flex items-center gap-2 text-xs font-label uppercase tracking-widest text-[var(--color-on-surface-variant)] hover:text-[var(--color-primary)] transition-colors group mb-2 w-fit"
          >
            <Icon name="arrow_back" className="text-sm group-hover:-translate-x-1 transition-transform" />
            Abort Configuration
          </button>
          <h1 className="text-5xl font-headline tracking-tighter text-[var(--color-on-surface)]">
            Initialize <span className="text-[var(--color-primary)] font-medium">New Node</span>
          </h1>
          <p className="text-[var(--color-on-surface-variant)] opacity-60 font-body">Define the parameters for a new democratic consensus cycle.</p>
        </div>

        {/* Stepper */}
        <div className="flex items-center justify-between gap-4 mb-12 px-4 relative">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-[var(--color-surface-container-high)] -translate-y-1/2 z-0 opacity-20" />
          <div 
            className="absolute top-1/2 left-0 h-0.5 bg-[var(--color-primary)] -translate-y-1/2 z-0 shadow-glow transition-all duration-500" 
            style={{ width: `${(activeStep / (steps.length - 1)) * 100}%` }}
          />
          {steps.map((step, idx) => (
            <div key={idx} className="relative z-10 flex flex-col items-center gap-3 group px-4">
              <div 
                className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 ${
                  idx <= activeStep ? 'polished-resin shadow-glow text-white' : 'ceramic-card text-white/20'
                }`}
              >
                <Icon name={idx < activeStep ? 'done' : step.icon} className="text-2xl" />
              </div>
              <div className="text-center absolute -bottom-12 w-32 translate-x-1/2 -right-1/2">
                <span className={`block text-[10px] font-label uppercase tracking-widest transition-opacity duration-500 ${idx === activeStep ? 'opacity-100' : 'opacity-30'}`}>
                  {step.label}
                </span>
                <span className={`block text-[8px] font-body transition-opacity duration-500 ${idx === activeStep ? 'opacity-40' : 'opacity-0'}`}>
                  {step.description}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Form Content */}
        <div className="flex-1 mt-10">
          <AnimatePresence mode="wait">
            {activeStep === 0 && (
              <motion.div
                key="step0"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col gap-8"
              >
                <InputField 
                  label="Node Title" 
                  value={formData.title} 
                  onChange={(v) => setFormData(p => ({...p, title: v}))}
                  error={errors.title}
                  placeholder="e.g. Municipal Governance Consensus 2026"
                  icon="title"
                />
                
                <InputField 
                  label="Operational Description" 
                  value={formData.description} 
                  onChange={(v) => setFormData(p => ({...p, description: v}))}
                  error={errors.description}
                  placeholder="Describe the scope, eligibility, and rules of this consensus cycle..."
                  icon="notes"
                  multiline
                />

                <div className="flex flex-col gap-3">
                  <label className="text-xs font-label uppercase tracking-widest text-[var(--color-on-surface-variant)] opacity-70 ml-1">
                    Consensus Tier
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {categories.map((cat) => (
                      <button
                        key={cat.value}
                        onClick={() => setFormData(p => ({...p, category: cat.value}))}
                        className={`p-4 rounded-2xl flex flex-col items-center gap-2 border transition-all duration-300 ${
                          formData.category === cat.value 
                            ? 'ceramic-card border-[var(--color-primary)] text-[var(--color-primary)] shadow-glow' 
                            : 'ceramic-card border-transparent opacity-40 hover:opacity-100 grayscale hover:grayscale-0'
                        }`}
                      >
                        <Icon name={cat.icon} className="text-2xl" />
                        <span className="text-[10px] font-label uppercase tracking-tighter text-center">{cat.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col gap-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <InputField 
                    label="Genesis Datetime" 
                    type="datetime-local" 
                    value={formData.startTime} 
                    onChange={(v) => setFormData(p => ({...p, startTime: v}))}
                    error={errors.startTime}
                    icon="start"
                  />
                  <InputField 
                    label="Termination Datetime" 
                    type="datetime-local" 
                    value={formData.endTime} 
                    onChange={(v) => setFormData(p => ({...p, endTime: v}))}
                    error={errors.endTime}
                    icon="stop_circle"
                  />
                </div>

                <AnimatePresence>
                  {calculateDuration() && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="ceramic-card p-6 flex items-center justify-between border-l-4 border-emerald-500/50"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                          <Icon name="history" />
                        </div>
                        <div>
                          <h4 className="text-sm font-label uppercase tracking-widest text-emerald-400">Operational Window</h4>
                          <p className="text-2xl font-headline">{calculateDuration()}</p>
                        </div>
                      </div>
                      <Icon name="check_circle" className="text-emerald-400 opacity-20 text-4xl" />
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="ceramic-card p-6 bg-amber-500/5 border-l-4 border-amber-500/50 flex flex-col gap-2">
                   <div className="flex items-center gap-2 text-amber-400">
                      <Icon name="info" className="text-xl" />
                      <span className="text-xs font-label uppercase tracking-widest">Temporal Constraint</span>
                   </div>
                   <p className="text-sm opacity-60 leading-relaxed italic">
                     Node activation is irreversible once the Genesis time is reached. Ensure all temporal parameters align with regional consensus laws.
                   </p>
                </div>
              </motion.div>
            )}

            {activeStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col gap-8"
              >
                <div className="text-center mb-4">
                  <h3 className="text-xl font-label uppercase tracking-[0.2em] opacity-30">Artifact Blueprint</h3>
                </div>

                <div className="ceramic-card relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-primary)] opacity-10 rounded-full blur-3xl -translate-y-12 translate-x-12" />
                  
                  <div className="p-8 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                      <div className="w-20 h-20 rounded-3xl polished-resin shadow-glow flex items-center justify-center text-white">
                        <Icon name="verified_user" className="text-4xl" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-label uppercase tracking-[0.2em] text-[var(--color-primary)]">Initialized Status</span>
                          <span className="w-2 h-2 rounded-full bg-[var(--color-primary)] animate-pulse shadow-glow" />
                        </div>
                        <h2 className="text-3xl font-headline tracking-tight">{formData.title || "Untitled Fragment"}</h2>
                      </div>
                    </div>
                    <div className="px-5 py-2 rounded-full bg-white/5 border border-white/10 text-[xs] font-label uppercase tracking-widest opacity-60">
                      {categories.find(c => c.value === formData.category)?.label}
                    </div>
                  </div>

                  <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="flex flex-col gap-4">
                      <span className="text-[10px] font-label uppercase tracking-widest opacity-40">Operational Summary</span>
                      <p className="text-lg opacity-80 leading-relaxed italic">
                        "{formData.description || "No transmission data found..."}"
                      </p>
                    </div>
                    <div className="flex flex-col gap-6">
                      <div className="flex items-center gap-4">
                        <Icon name="leak_add" className="text-[var(--color-primary)]" />
                        <div>
                          <span className="block text-[10px] font-label uppercase opacity-30">Genesis Protocol</span>
                          <span className="font-medium">{formData.startTime ? format(new Date(formData.startTime), "PPP · HH:mm") : "N/A"}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Icon name="leak_remove" className="text-amber-400" />
                        <div>
                          <span className="block text-[10px] font-label uppercase opacity-30">Terminal Protocol</span>
                          <span className="font-medium">{formData.endTime ? format(new Date(formData.endTime), "PPP · HH:mm") : "N/A"}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Icon name="hourglass_empty" className="text-emerald-400" />
                        <div>
                          <span className="block text-[10px] font-label uppercase opacity-30">Consensus Duration</span>
                          <span className="font-medium">{calculateDuration() || "N/A"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="ceramic-card p-6 border-l-4 border-[var(--color-primary)]/50">
                  <p className="text-sm opacity-60 leading-relaxed font-body">
                    By confirming this deployment, you authorize the encryption and broadcast of this consensus node to the decentralized network. 
                    This action cost <strong>0.002 GAS</strong> for throughput allocation.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Navigation */}
        <div className="mt-16 flex items-center justify-between pt-8 border-t border-white/5">
          {activeStep > 0 ? (
            <Button onClick={handleBack} variant="secondary" icon="arrow_back">Previous Tier</Button>
          ) : <div />}

          <div className="flex items-center gap-4">
            {activeStep < steps.length - 1 ? (
              <Button onClick={handleNext} variant="primary" className="px-12">
                Continue Setup
                <Icon name="arrow_forward" className="text-xl group-hover:translate-x-1 transition-transform" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} variant="primary" disabled={loading} className="px-12 pr-10">
                {loading ? "Transmitting..." : "Initialize Genesis"}
                {!loading && <Icon name="rocket_launch" className="text-xl group-hover:-translate-y-1 group-hover:translate-x-1 transition-transform" />}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateElection;
