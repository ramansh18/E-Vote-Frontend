import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Icon from "./Icon";

const About = () => {
  const navigate = useNavigate();

  const keyFeatures = [
    {
      icon: "security",
      title: "Military-Grade Security",
      description: "End-to-end encryption with quantum-resistant algorithms protecting every vote and voter identity.",
      stats: "256-bit AES",
      category: "Security",
    },
    {
      icon: "shield",
      title: "Blockchain Immutability",
      description: "Distributed ledger technology ensures votes cannot be altered, deleted, or manipulated.",
      stats: "100% Tamper-proof",
      category: "Technology",
    },
    {
      icon: "verified",
      title: "Smart Authentication",
      description: "Multi-factor authentication with biometric verification and role-based access control.",
      stats: "99.9% Accuracy",
      category: "Identity",
    },
  ];

  const stats = [
    { value: "1M+", label: "Votes Cast", icon: "how_to_vote" },
    { value: "500+", label: "Elections", icon: "account_balance" },
    { value: "99.9%", label: "Uptime", icon: "cloud_done" },
    { value: "50+", label: "Countries", icon: "public" },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface relative overflow-hidden font-body selection:bg-primary/30">
      {/* Background Decor */}
      <div className="noise-overlay" />
      <div className="radial-orb-tl" />
      <div className="radial-orb-br" />

      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
        {/* Hero Section */}
        <motion.section
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-24"
        >
          <div className="w-20 h-20 mx-auto polished-resin rounded-[32px] flex items-center justify-center shadow-2xl mb-8 group hover:rotate-12 transition-transform duration-500">
            <Icon name="how_to_vote" className="text-on-primary text-4xl" />
          </div>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-headline font-black italic tracking-tighter mb-6 bg-gradient-to-b from-on-surface to-on-surface-variant bg-clip-text text-transparent leading-none">
            The Future of <br />
            <span className="text-primary italic">Democratic Voting</span>
          </h1>
          <p className="max-w-2xl mx-auto text-on-surface-variant opacity-60 text-lg md:text-xl leading-relaxed mb-10">
            Secure, transparent, and accessible elections powered by blockchain technology. Redefining democratic infrastructure for the digital age.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate("/register")}
              className="polished-resin px-8 py-4 rounded-[20px] font-headline font-black italic tracking-tighter text-lg shadow-primary/20 hover:shadow-primary/40 transition-all flex items-center justify-center gap-2 group"
            >
              Start Voting Today
              <Icon name="arrow_forward" className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => navigate("/")}
              className="glass-surface px-8 py-4 rounded-[20px] font-headline font-black italic tracking-tighter text-lg border border-white/10 hover:bg-white/5 transition-all"
            >
              Explore Platform
            </button>
          </div>
        </motion.section>

        {/* Stats Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-24"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              className="ceramic-card p-6 md:p-8 rounded-[32px] md:rounded-[48px] border border-white/5 flex flex-col items-center text-center group hover:border-primary/40 transition-all duration-500"
            >
              <div className="w-12 h-12 rounded-[18px] bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-inner">
                <Icon name={stat.icon} className="text-primary text-2xl" />
              </div>
              <div className="text-3xl md:text-4xl font-headline font-black italic tracking-tighter mb-1 select-none">
                {stat.value}
              </div>
              <div className="font-label text-xs font-black uppercase tracking-[0.2em] opacity-30">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Mission Section */}
        <motion.section
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mb-24"
        >
          <div className="ceramic-card p-8 md:p-16 rounded-[48px] md:rounded-[64px] relative overflow-hidden group border border-white/5 shadow-2xl">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary via-secondary to-accent opacity-50" />
            <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-[24px] bg-success/10 flex items-center justify-center mb-8 shadow-inner">
                <Icon name="emoji_events" className="text-success text-3xl" />
              </div>
              <h2 className="text-3xl md:text-5xl font-headline font-black italic tracking-tighter mb-6">Our Mission</h2>
              <p className="text-xl md:text-2xl text-on-surface-variant opacity-70 leading-relaxed font-light italic">
                "To democratize access to voting by creating a secure, transparent, and user-friendly platform that increases civic participation, reduces electoral fraud, and modernizes democratic processes for the digital age."
              </p>
            </div>
          </div>
        </motion.section>

        {/* Features Section */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mb-24"
        >
          <div className="flex flex-col items-center mb-16 text-center">
            <div className="font-label text-[10px] font-black uppercase tracking-[0.4em] text-primary mb-4">The Infrastructure</div>
            <h2 className="text-4xl md:text-6xl font-headline font-black italic tracking-tighter mb-4">Enterprise Architecture</h2>
            <div className="h-1.5 w-24 bg-primary/30 rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {keyFeatures.map((feature, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                className="ceramic-card p-8 md:p-10 rounded-[40px] md:rounded-[56px] border border-white/5 group hover:border-primary/40 transition-all duration-500 relative flex flex-col items-center text-center"
              >
                <div className="absolute top-8 right-8 text-[10px] font-black uppercase tracking-widest opacity-20 group-hover:opacity-40 transition-opacity">
                  {feature.category}
                </div>
                <div className="w-20 h-20 rounded-[28px] bg-primary/10 flex items-center justify-center mb-10 shadow-inner group-hover:rotate-12 transition-all duration-500">
                  <Icon name={feature.icon} className="text-primary text-4xl" />
                </div>
                <h3 className="text-2xl font-headline font-black italic tracking-tighter mb-4">{feature.title}</h3>
                <p className="text-on-surface-variant opacity-60 leading-relaxed mb-6 font-medium">
                  {feature.description}
                </p>
                <div className="mt-auto px-6 py-2 rounded-full bg-on-surface/5 font-label text-[10px] font-black uppercase tracking-[0.2em] opacity-40">
                  {feature.stats}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* CTA Banner */}
        <motion.section
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
        >
          <div className="polished-resin p-8 md:p-16 rounded-[48px] md:rounded-[64px] border border-white/10 shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
            <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-8">
              <div className="text-center lg:text-left">
                <h2 className="text-4xl md:text-6xl font-headline font-black italic tracking-tighter text-on-primary mb-4 leading-tight">
                  Ready to Shape <br /> the Future?
                </h2>
                <p className="text-on-primary/70 text-lg md:text-xl font-medium max-w-xl">
                  Join the decentralized revolution and ensure your voice is heard through the most secure protocol in existence.
                </p>
              </div>
              <button
                onClick={() => navigate("/register")}
                className="bg-on-primary text-primary px-10 py-5 rounded-[24px] font-headline font-black italic tracking-tighter text-xl shadow-2xl hover:scale-105 transition-all flex items-center gap-3 active:scale-95"
              >
                Launch Protocol
                <Icon name="rocket_launch" />
              </button>
            </div>
          </div>
        </motion.section>
      </div>

      {/* Footer Decoration */}
      <footer className="py-20 text-center opacity-20 relative z-10">
        <div className="font-label text-[10px] font-black uppercase tracking-[0.5em]">
          &copy; 2026 E-VOTE SPATIAL PROTOCOL
        </div>
      </footer>
    </div>
  );
};

export default About;