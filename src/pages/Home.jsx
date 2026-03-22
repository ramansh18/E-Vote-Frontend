import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import TestimonialsCarousel from "../components/TestimonialCaraousel";

const Home = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
  }, []);

  return (
    <div className="font-body text-on-background min-h-screen flex flex-col selection:bg-primary selection:text-on-primary relative overflow-hidden">
      {/* Background Elements */}
      <div className="noise-overlay"></div>
      <div className="radial-orb-tl"></div>
      <div className="radial-orb-br"></div>
      
      {/* Particle Field */}
      <div className="particle-field">
        {[...Array(15)].map((_, i) => (
          <div 
            key={i}
            className="particle" 
            style={{ 
              width: `${Math.random() * 3 + 1}px`, 
              height: `${Math.random() * 3 + 1}px`, 
              left: `${Math.random() * 100}%`, 
              top: `${Math.random() * 100}%`, 
              animationDuration: `${10 + Math.random() * 15}s`, 
              animationDelay: `${Math.random() * 5}s` 
            }}
          ></div>
        ))}
      </div>

      <main className="relative z-10 pt-12 px-8 max-w-[1440px] mx-auto w-full">
        {/* Hero Section */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center min-h-[716px]">
          <div className={`space-y-8 transition-all duration-1000 ${visible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'}`}>
            <div className="inline-block px-4 py-1 rounded-full glass-pill text-[10px] font-label font-bold tracking-[0.2em] text-primary uppercase">
              v2.0 spatial protocol live
            </div>
            <h1 className="font-headline font-extrabold text-6xl md:text-8xl leading-[1.05] tracking-[-0.04em] text-white">
              Decentralized <br/>
              <span className="text-gradient">Future-Proof</span> <br/>
              Democracy.
            </h1>
            <p className="text-on-surface-variant text-lg md:text-xl max-w-lg font-light leading-relaxed">
              A multi-dimensional governance layer built with spatial materiality. Secure, immutable, and tactile voting for the digital frontier.
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <Link to="/register" className="polished-resin px-10 py-5 rounded-[14px] text-on-primary-fixed font-headline font-bold text-lg hover:shadow-[0_0_30px_rgba(127,241,222,0.3)] transition-all duration-300 active:scale-95 text-center">
                Start Voting
              </Link>
              <Link to="/about" className="bg-surface-container-highest px-10 py-5 rounded-[14px] text-on-surface font-headline font-bold text-lg hover:bg-surface-variant transition-all duration-300 active:scale-95 text-center">
                Learn More
              </Link>
            </div>
          </div>
          <div className={`relative flex justify-center items-center h-[500px] transition-all duration-1000 delay-300 ${visible ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`}>
            {/* Main Iridescent Hex Block */}
            <div className="relative z-10 w-72 h-80 bg-gradient-to-br from-primary via-primary-container to-inverse-primary rounded-[40px] shadow-[0_50px_100px_rgba(0,0,0,0.5)] animate-pulse" style={{ clipPath: "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)" }}>
              <div className="absolute inset-0 bg-white/20 blur-sm mix-blend-overlay"></div>
              <img 
                alt="Abstract 3D hexagonal mesh" 
                className="w-full h-full object-cover opacity-60 mix-blend-luminosity" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAXb1oVUMEenw6_kNe6NMDqi4seytPFscQjuO-JUNoRUFXcVwSeVvQuQlb2axAI3YM3rNaTS1MhRszooB_5vrVblmW_P_9qFTar6Qm1Vk4YOoFXhEOkaWGddchgRK4qAK4bXDJvgoE2KB6IGZ_xiOt8eIQi8l_dh-zhL36mJhFiabjZvhQbIfTGzuv50hUrl5HaZRciWJ23mOE1dCzEzwF1tikS8mgpVPOped8jnMUrjDA5qzztXv5KzCkcL1rGKg5QG0oSOUr3PlE"
              />
            </div>
            {/* Ground Shadow */}
            <div className="absolute bottom-4 w-64 h-8 ground-shadow"></div>
            {/* Drifting Elements */}
            <div className="absolute top-10 right-0 w-16 h-16 bg-surface-variant/40 rounded-xl rotate-12 opacity-80 backdrop-blur-md border border-white/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary">link</span>
            </div>
            <div className="absolute bottom-20 left-0 w-20 h-20 bg-surface-container-high/60 rounded-2xl -rotate-12 opacity-90 backdrop-blur-md border border-white/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>token</span>
            </div>
          </div>
        </section>

        {/* Stats Bar */}
        <section className="mt-24 mb-32 flex justify-center">
          <div className="glass-pill rounded-full px-12 py-8 flex flex-col md:flex-row items-center gap-12 md:gap-24 w-full max-w-5xl justify-around shadow-2xl">
            <div className="text-center md:text-left">
              <div className="font-headline font-bold text-3xl text-white">4.2M+</div>
              <div className="font-label text-[10px] tracking-[0.2em] uppercase text-on-surface-variant mt-1">Total Votes</div>
            </div>
            <div className="hidden md:block w-px h-12 bg-outline-variant/30"></div>
            <div className="text-center md:text-left">
              <div className="font-headline font-bold text-3xl text-white">$1.8B</div>
              <div className="font-label text-[10px] tracking-[0.2em] uppercase text-on-surface-variant mt-1">Trust Secured</div>
            </div>
            <div className="hidden md:block w-px h-12 bg-outline-variant/30"></div>
            <div className="text-center md:text-left">
              <div className="font-headline font-bold text-3xl text-white">128</div>
              <div className="font-label text-[10px] tracking-[0.2em] uppercase text-on-surface-variant mt-1">Active Elections</div>
            </div>
          </div>
        </section>

        {/* Feature Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-40">
          <div className="ceramic-card p-10 rounded-[24px] hover:bg-surface-container/60 transition-all duration-500 group">
            <div className="w-16 h-16 rounded-2xl bg-surface-container-high flex items-center justify-center mb-8 shadow-lg group-hover:scale-110 transition-transform duration-500">
              <span className="material-symbols-outlined text-primary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>lock</span>
            </div>
            <h3 className="font-headline font-bold text-2xl text-white mb-4">Secure Governance</h3>
            <p className="text-on-surface-variant font-light leading-relaxed">
              Soft-matte Clay security modules ensure your identity and vote remain encrypted and unforgeable across the protocol.
            </p>
          </div>
          <div className="ceramic-card p-10 rounded-[24px] hover:bg-surface-container/60 transition-all duration-500 group border-t border-white/5">
            <div className="w-16 h-16 rounded-2xl bg-surface-container-high flex items-center justify-center mb-8 shadow-lg group-hover:scale-110 transition-transform duration-500">
              <span className="material-symbols-outlined text-secondary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>grid_view</span>
            </div>
            <h3 className="font-headline font-bold text-2xl text-white mb-4">Transparent Proof</h3>
            <p className="text-on-surface-variant font-light leading-relaxed">
              Real-time mesh verification allows any participant to audit results without compromising the spatial privacy of voters.
            </p>
          </div>
          <div className="ceramic-card p-10 rounded-[24px] hover:bg-surface-container/60 transition-all duration-500 group">
            <div className="w-16 h-16 rounded-2xl bg-surface-container-high flex items-center justify-center mb-8 shadow-lg group-hover:scale-110 transition-transform duration-500">
              <span className="material-symbols-outlined text-tertiary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>public</span>
            </div>
            <h3 className="font-headline font-bold text-2xl text-white mb-4">Global Resilience</h3>
            <p className="text-on-surface-variant font-light leading-relaxed">
              Decentralized node clusters floating across the global protocol ensure 99.9% uptime for critical community decisions.
            </p>
          </div>
        </section>

        {/* About / Secondary Section */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center mb-40">
          <div className="relative order-2 lg:order-1 h-[400px] flex items-center justify-center">
            <div className="w-72 h-72 rounded-full bg-surface-container-highest/20 backdrop-blur-xl border border-white/5 relative flex items-center justify-center shadow-[0_0_80px_rgba(127,241,222,0.15)]">
              <div className="absolute w-full h-full border border-primary/20 rounded-full animate-spin-slow"></div>
              {/* Globe Focal Point */}
              <img 
                alt="Digital globe" 
                className="w-56 h-56 object-cover rounded-full mix-blend-screen opacity-80" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDaXdjB5NJqXWhN-73Y-m9C8ap3qeUNwiabwDsW58dQYWHnAurDlgrp53xLz0on5hwih0dWGW7od2arQa4leDOIbzozCIs6Xz9N7GjWbOqUnZTMe8mqsQ2g1g43SvdXMrvZKBTADKOAtJ1F3bxurVGkZ2gJmar4YxU0cmuRZn2gd-1V5olvFZ_YApKxr2U864ftaKmYIQyC2N9ZhF8RRY22VtK_s0p0DxzHnjl4iZfqG9T5_b3gwYdwG3Rjh29l3WIdpwXGbu8oQVE"
              />
            </div>
            <div className="absolute bottom-4 w-48 h-4 ground-shadow"></div>
          </div>
          <div className="space-y-6 order-1 lg:order-2">
            <h2 className="font-headline font-extrabold text-5xl text-white leading-tight">Built for the <br/> <span className="text-primary">Ecosystem</span></h2>
            <p className="text-on-surface-variant text-lg font-light leading-relaxed">
              The E-VOTE Spatial Protocol integrates with any digital infrastructure, providing a tactile UI layer for complex governance. We bridge the gap between human intuition and cryptographic precision.
            </p>
            <div className="pt-4">
              <Link to="/about" className="font-label text-xs font-bold tracking-[0.2em] text-primary uppercase border-b border-primary pb-1 hover:text-white hover:border-white transition-all">Explore Integrations</Link>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <TestimonialsCarousel />
      </main>
    </div>
  );
};

export default Home;
