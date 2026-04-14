
import { useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { format, differenceInHours, differenceInMinutes, isBefore } from "date-fns";
import AdminLayout from "../../components/AdminLayout";
import Icon from "../../components/Icon";

const Button = ({ children, onClick, variant = "primary", className = "", icon, disabled = false, type = "button" }) => {
  const variants = {
    primary: "bg-primary text-on-primary font-headline font-extrabold specular-top shadow-lg shadow-primary/10 hover:brightness-110",
    secondary: "bg-surface-container-high text-white font-label uppercase tracking-widest specular-top shadow-lg border border-white/5 hover:bg-surface-bright",
    glass: "backdrop-blur-md bg-white/10 text-white hover:bg-white/20 border border-white/10",
  };

  return (
    <button 
      type={type} 
      onClick={onClick} 
      disabled={disabled} 
      className={`relative flex items-center justify-center gap-2 px-8 py-4 rounded-xl transition-all duration-300 group active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
    >
      {icon && <Icon name={icon} className="text-xl group-hover:rotate-12 transition-transform" />}
      {children}
    </button>
  );
};

const InputField = ({ label, value, onChange, error, placeholder, icon, type = "text", multiline = false, rows = 4 }) => (
  <div className="flex flex-col gap-2 w-full">
    <label className="text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-70 ml-1">
      {label}
    </label>
    <div className={`relative bg-surface-container-low rounded-2xl specular-top group transition-all duration-300 border border-white/5 ${error ? 'border-secondary/50 shadow-[0_0_15px_-5px_var(--color-secondary)]' : 'focus-within:border-primary/30 focus-within:bg-surface-container'}`}>
      <div className="absolute left-5 top-5 text-primary opacity-40 group-focus-within:opacity-100 transition-opacity">
        <Icon name={icon} className="text-2xl" />
      </div>
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          className="w-full bg-transparent border-none focus:ring-0 px-14 py-4 text-base font-body placeholder:text-on-surface-variant/30 resize-none outline-none text-white"
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent border-none focus:ring-0 px-14 py-4 text-base font-body placeholder:text-on-surface-variant/30 outline-none text-white"
        />
      )}
    </div>
    <AnimatePresence>
      {error && (
        <motion.span initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="text-[10px] text-secondary font-label uppercase tracking-widest ml-1">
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
    { label: "Details", description: "Node Identity", icon: "looks_one" },
    { label: "Schedule", description: "Cycle Calibration", icon: "looks_two" },
    { label: "Review", description: "Final Verification", icon: "looks_3" },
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
        addNotice("Creation successful. Broadcasting to network...", "success");
        setTimeout(() => navigate("/admin/dashboard"), 2000);
      }
    } catch (err) {
      addNotice(err.response?.data?.message || "Creation failed. Network error.", "error");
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
    <AdminLayout title="Create Election">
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

      <div className="max-w-4xl mx-auto flex flex-col pt-4">
        {/* Stepper */}
        <div className="flex items-center justify-between gap-4 mb-20 px-4 relative">
          <div className="absolute top-[27px] left-0 w-full h-[1px] bg-white/5 z-0" />
          <motion.div 
            className="absolute top-[27px] left-0 h-[1px] bg-primary z-0 shadow-[0_0_10px_var(--color-primary)] transition-all duration-500" 
            style={{ width: `${(activeStep / (steps.length - 1)) * 100}%` }}
          />
          {steps.map((step, idx) => (
            <div key={idx} className="relative z-10 flex flex-col items-center gap-4 group">
              <div 
                className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 border border-white/5 ${
                  idx <= activeStep ? 'bg-primary text-on-primary shadow-lg shadow-primary/20 specular-top' : 'bg-surface-container-low text-on-surface-variant opacity-40'
                }`}
              >
                <Icon name={idx < activeStep ? 'done' : step.icon} className="text-2xl" />
              </div>
              <div className="text-center absolute -bottom-12 w-32 left-1/2 -translate-x-1/2">
                <span className={`block text-[10px] font-label uppercase tracking-[0.2em] transition-all duration-500 ${idx === activeStep ? 'text-primary' : 'text-on-surface-variant opacity-40'}`}>
                  {step.label}
                </span>
                <span className={`block text-[8px] font-body transition-opacity duration-500 mt-1 ${idx === activeStep ? 'opacity-40' : 'opacity-0'}`}>
                  {step.description}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Form Content */}
        <div className="flex-1 mt-6">
          <AnimatePresence mode="wait">
            {activeStep === 0 && (
              <motion.div
                key="step0"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col gap-10"
              >
                <InputField 
                  label="Election Title" 
                  value={formData.title} 
                  onChange={(v) => setFormData(p => ({...p, title: v}))}
                  error={errors.title}
                  placeholder="e.g. Municipal Governance Vote 2026"
                  icon="title"
                />
                
                <InputField 
                  label="Description" 
                  value={formData.description} 
                  onChange={(v) => setFormData(p => ({...p, description: v}))}
                  error={errors.description}
                  placeholder="Describe the scope, eligibility, and rules..."
                  icon="notes"
                  multiline
                />

                <div className="flex flex-col gap-4">
                  <label className="text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-70 ml-1">
                    Category
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {categories.map((cat) => (
                      <button
                        key={cat.value}
                        onClick={() => setFormData(p => ({...p, category: cat.value}))}
                        className={`p-6 rounded-2xl flex flex-col items-center gap-3 border transition-all duration-300 shadow-xl shadow-black/10 ${
                          formData.category === cat.value 
                            ? 'bg-primary/10 border-primary/40 text-primary specular-top' 
                            : 'bg-surface-container-low border-white/5 text-on-surface-variant opacity-40 hover:opacity-100 hover:bg-surface-container'
                        }`}
                      >
                        <Icon name={cat.icon} className="text-3xl" />
                        <span className="text-[10px] font-label uppercase tracking-widest text-center">{cat.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col gap-10"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <InputField 
                    label="Start Date" 
                    type="datetime-local" 
                    value={formData.startTime} 
                    onChange={(v) => setFormData(p => ({...p, startTime: v}))}
                    error={errors.startTime}
                    icon="start"
                  />
                  <InputField 
                    label="End Date" 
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
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-primary/5 p-8 rounded-[24px] border border-primary/20 flex items-center justify-between specular-top group"
                    >
                      <div className="flex items-center gap-6">
                        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                          <Icon name="history" className="text-2xl" />
                        </div>
                        <div>
                          <h4 className="text-[10px] font-label uppercase tracking-[0.2em] text-primary mb-1">Operational Window</h4>
                          <p className="text-4xl font-headline font-extrabold text-white tracking-tighter">{calculateDuration()}</p>
                        </div>
                      </div>
                      <Icon name="check_circle" className="text-primary opacity-20 text-5xl transition-opacity group-hover:opacity-40" />
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="bg-secondary/5 p-6 rounded-2xl border-l-4 border-secondary/30 flex flex-col gap-2">
                   <div className="flex items-center gap-2 text-secondary">
                      <Icon name="info" className="text-xl" />
                      <span className="text-[10px] font-label uppercase tracking-widest">Temporal Constraint</span>
                   </div>
                   <p className="text-sm opacity-60 leading-relaxed italic font-body">
                     Node activation is irreversible once the Genesis time is reached. Ensure all temporal parameters align with regional consensus laws.
                   </p>
                </div>
              </motion.div>
            )}

            {activeStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col gap-8"
              >
                <div className="bg-surface-container rounded-[32px] overflow-hidden border border-white/5 relative group shadow-2xl shadow-black/40">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] -translate-y-24 translate-x-24" />
                  
                  <div className="p-10 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-8 relative z-10">
                    <div className="flex items-center gap-8">
                      <div className="w-24 h-24 rounded-3xl bg-primary text-on-primary specular-top flex items-center justify-center shadow-2xl shadow-primary/20">
                        <Icon name="verified_user" className="text-5xl" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-[10px] font-label uppercase tracking-[0.2em] text-primary">Election Details</span>
                          <span className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_var(--color-primary)]" />
                        </div>
                        <h2 className="text-4xl font-headline font-extrabold tracking-tight text-white leading-none">{formData.title || "Untitled Node"}</h2>
                      </div>
                    </div>
                    <div className="px-5 py-2 rounded-full bg-white/5 border border-white/10 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant backdrop-blur-md self-start md:self-center">
                      {categories.find(c => c.value === formData.category)?.label}
                    </div>
                  </div>

                  <div className="p-10 grid grid-cols-1 md:grid-cols-2 gap-16 relative z-10">
                    <div className="flex flex-col gap-4">
                      <span className="text-[10px] font-label uppercase tracking-widest text-on-surface-variant opacity-40">Operational Context</span>
                      <p className="text-lg text-white leading-snug font-body opacity-90 italic">
                        "{formData.description || "Waiting for transmission data..."}"
                      </p>
                    </div>
                    <div className="flex flex-col gap-8">
                      <div className="flex items-center gap-5 group/item">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover/item:scale-110 transition-transform">
                          <Icon name="leak_add" />
                        </div>
                        <div>
                          <span className="block text-[10px] font-label uppercase opacity-30 mb-1 tracking-widest">Cycle Activation</span>
                          <span className="font-headline font-bold text-white uppercase text-sm tracking-wider">{formData.startTime ? format(new Date(formData.startTime), "PPP · HH:mm") : "N/A"}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-5 group/item">
                        <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary group-hover/item:scale-110 transition-transform">
                          <Icon name="leak_remove" />
                        </div>
                        <div>
                          <span className="block text-[10px] font-label uppercase opacity-30 mb-1 tracking-widest">Cycle Termination</span>
                          <span className="font-headline font-bold text-white uppercase text-sm tracking-wider">{formData.endTime ? format(new Date(formData.endTime), "PPP · HH:mm") : "N/A"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-surface-container-low p-8 rounded-[24px] border border-white/5 specular-top flex items-start gap-4">
                  <Icon name="gavel" className="text-primary mt-1" />
                  <p className="text-sm text-on-surface-variant opacity-80 leading-relaxed font-body">
                    By initializing this consensus cycle, you authorize the deployment of a new governance node. 
                    This identity fragment will be broadcasted across the network. Gas fees for this broadcast: <span className="text-white font-bold">0.002 GAS</span>.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Navigation */}
        <div className="mt-20 flex items-center justify-between pt-10 border-t border-white/5">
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
                {loading ? "Transmitting..." : "Initialize Election"}
                {!loading && <Icon name="rocket_launch" className="text-xl group-hover:-translate-y-1 group-hover:translate-x-1 transition-transform" />}
              </Button>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default CreateElection;
