import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Icon from "./Icon";

const ContactUs = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsSubmitting(false);
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 5000);
    setFormData({ name: "", email: "", subject: "", message: "" });
  };

  const contactMethods = [
    {
      icon: "mail",
      title: "Email Support",
      contact: "support@evote.protocol",
      label: "Response within 4h",
      color: "text-primary",
    },
    {
      icon: "call",
      title: "Phone Support",
      contact: "+1 (555) 012-3456",
      label: "Available 24/7",
      color: "text-secondary",
    },
    {
      icon: "chat",
      title: "Live Protocol",
      contact: "Discord / Telegram",
      label: "Real-time sync",
      color: "text-accent",
    },
  ];

  return (
    <div className="min-h-screen bg-surface text-on-surface relative overflow-hidden font-body selection:bg-primary/30">
      {/* Background Decor */}
      <div className="noise-overlay" />
      <div className="radial-orb-tl" />
      <div className="radial-orb-br" />

      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="w-16 h-16 mx-auto polished-resin rounded-[24px] flex items-center justify-center shadow-2xl mb-6">
            <Icon name="contact_support" className="text-on-primary text-3xl" />
          </div>
          <h1 className="text-4xl md:text-6xl font-headline font-black italic tracking-tighter mb-4 bg-gradient-to-b from-on-surface to-on-surface-variant bg-clip-text text-transparent">
            Get in <span className="text-primary">Touch</span>
          </h1>
          <p className="max-w-xl mx-auto text-on-surface-variant opacity-60 text-lg">
            Have questions about the protocol? Our core team is ready to assist you.
          </p>
        </motion.header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-24">
          {/* Contact Methods */}
          <div className="lg:col-span-4 space-y-6 order-2 lg:order-1">
            {contactMethods.map((method, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="ceramic-card p-8 rounded-[40px] border border-white/5 group hover:border-primary/30 transition-all duration-500"
              >
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 rounded-2xl bg-on-surface/5 flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
                    <Icon name={method.icon} className={`${method.color} text-2xl`} />
                  </div>
                  <div>
                    <div className="font-label text-[10px] font-black uppercase tracking-widest opacity-30 mb-1">{method.title}</div>
                    <div className="text-lg font-headline font-black italic tracking-tighter mb-1">{method.contact}</div>
                    <div className="text-[10px] font-black uppercase text-primary tracking-widest">{method.label}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-8 order-1 lg:order-2"
          >
            <div className="ceramic-card p-8 md:p-12 rounded-[56px] border border-white/10 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-secondary opacity-30" />
              
              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex flex-col items-center text-center py-20"
                  >
                    <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mb-8 shadow-inner animate-bounce">
                      <Icon name="check_circle" className="text-success text-5xl" />
                    </div>
                    <h2 className="text-3xl font-headline font-black italic tracking-tighter mb-4">Message Transmitted</h2>
                    <p className="text-on-surface-variant opacity-60 text-lg">
                      Your query has been securely hashed and sent to our team. <br /> Expect a response within our target response window.
                    </p>
                    <button
                      onClick={() => setSubmitted(false)}
                      className="mt-10 font-label text-xs font-black uppercase tracking-[0.3em] text-primary hover:opacity-70 transition-opacity"
                    >
                      Send Another Message
                    </button>
                  </motion.div>
                ) : (
                  <form key="form" onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="font-label text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ml-4">Full Identity</label>
                        <input
                          required
                          type="text"
                          placeholder="Your Name"
                          className="w-full glass-surface border border-white/10 rounded-[20px] px-6 py-4 focus:outline-none focus:border-primary/50 transition-all font-body text-on-surface"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="font-label text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ml-4">Endpoint Address</label>
                        <input
                          required
                          type="email"
                          placeholder="your@email.com"
                          className="w-full glass-surface border border-white/10 rounded-[20px] px-6 py-4 focus:outline-none focus:border-primary/50 transition-all font-body text-on-surface"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="font-label text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ml-4">Transmission Subject</label>
                      <input
                        required
                        type="text"
                        placeholder="What is this about?"
                        className="w-full glass-surface border border-white/10 rounded-[20px] px-6 py-4 focus:outline-none focus:border-primary/50 transition-all font-body text-on-surface"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="font-label text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ml-4">Detailed Payload</label>
                      <textarea
                        required
                        rows={5}
                        placeholder="Your message goes here..."
                        className="w-full glass-surface border border-white/10 rounded-[24px] px-6 py-4 focus:outline-none focus:border-primary/50 transition-all font-body text-on-surface resize-none"
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full polished-resin py-5 rounded-[24px] font-headline font-black italic tracking-tighter text-xl shadow-primary/20 hover:shadow-primary/40 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-on-primary/30 border-t-on-primary rounded-full animate-spin" />
                          Transmitting...
                        </>
                      ) : (
                        <>
                          Send Message
                          <Icon name="send" />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Office Locations / Footer */}
      <footer className="py-20 text-center relative z-10">
        <div className="max-w-4xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 opacity-40 grayscale hover:grayscale-0 transition-all duration-1000">
             <div className="flex flex-col items-center">
               <Icon name="location_on" className="text-3xl mb-2" />
               <div className="font-label text-[10px] font-black uppercase tracking-widest">Global Node Hub</div>
             </div>
             <div className="flex flex-col items-center">
               <Icon name="public" className="text-3xl mb-2" />
               <div className="font-label text-[10px] font-black uppercase tracking-widest">Distributed Core</div>
             </div>
             <div className="flex flex-col items-center">
               <Icon name="encrypted" className="text-3xl mb-2" />
               <div className="font-label text-[10px] font-black uppercase tracking-widest">Verified Origins</div>
             </div>
          </div>
          <div className="mt-20 font-label text-[10px] font-black uppercase tracking-[0.5em] opacity-20">
            &copy; 2026 E-VOTE SPATIAL PROTOCOL
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ContactUs;
