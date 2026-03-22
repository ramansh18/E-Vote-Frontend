/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

// Custom Icon component using Material Symbols
const Icon = ({ name, className = "" }) => (
  <span className={`material-symbols-outlined ${className}`} style={{ fontVariationSettings: "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24" }}>
    {name}
  </span>
);

const ElectionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [election, setElection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  useEffect(() => {
    const fetchElection = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/election/${id}`);
        setElection(res.data);
      } catch (err) {
        setSnackbar({
          open: true,
          message: "Failed to load election details",
          severity: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchElection();
  }, [id]);

  const handleVote = () => navigate(`/voting/vote/${id}`);
  const handleShowResults = () => navigate(`/result/${id}`);

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center relative overflow-hidden">
        <div className="noise-overlay" />
        <div className="radial-orb-tl" />
        <div className="radial-orb-br" />
        <div className="text-center relative z-10 transition-all duration-1000 animate-pulse">
          <div className="w-24 h-24 mx-auto mb-8 polished-resin rounded-[32px] flex items-center justify-center shadow-2xl animate-spin-slow">
            <Icon name="ballot" className="text-on-primary text-5xl" />
          </div>
          <h2 className="text-xl font-label text-primary tracking-[0.2em] uppercase font-bold">
            Fetching Cycle Data...
          </h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface relative overflow-hidden font-body selection:bg-primary/30">
      {/* Background Decor */}
      <div className="noise-overlay" />
      <div className="radial-orb-tl" />
      <div className="radial-orb-br" />
      <div className="particle-field">
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="particle w-1.5 h-1.5"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDuration: `${15 + Math.random() * 20}s`,
              animationDelay: `${Math.random() * 5}s`,
            }}
          />
        ))}
      </div>

      <div className="max-w-5xl mx-auto px-6 py-12 relative z-10">
        <button 
          onClick={() => navigate(-1)}
          className="group flex items-center gap-2 mb-12 opacity-40 hover:opacity-100 transition-all font-label text-[10px] font-black uppercase tracking-[0.2em]"
        >
          <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-primary/20 group-hover:text-primary transition-all">
            <Icon name="arrow_back" className="text-sm" />
          </div>
          Return to Hub
        </button>

        {!election ? (
          <div className="ceramic-card p-20 rounded-[40px] text-center border border-white/5 animate-fade-in">
             <div className="w-24 h-24 bg-surface-container-high rounded-full flex items-center justify-center mx-auto mb-6 opacity-20">
               <Icon name="search_off" className="text-5xl" />
             </div>
             <h3 className="text-2xl font-headline font-bold mb-2 italic">Mandate Not Found</h3>
             <p className="opacity-40 max-w-xs mx-auto text-sm">The requested election data hash does not match current ledger records.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Main Info Card */}
            <article className="ceramic-card p-10 md:p-16 rounded-[48px] border border-white/10 relative overflow-hidden animate-fade-in shadow-2xl">
              <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary blur-[120px] opacity-10" />
              
              <div className="relative z-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-6">
                       <div className="px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-label text-[9px] font-black uppercase tracking-widest leading-none">
                         {election.status}
                       </div>
                       <div className="px-4 py-1.5 rounded-full bg-on-surface/5 border border-white/5 text-on-surface-variant opacity-40 font-label text-[9px] font-black uppercase tracking-widest leading-none">
                         ID: {id.slice(-8).toUpperCase()}
                       </div>
                    </div>
                    <h1 className="text-5xl md:text-7xl font-headline font-black italic tracking-tighter mb-4 leading-[0.9] bg-gradient-to-b from-on-surface to-on-surface-variant bg-clip-text text-transparent">
                      {election.title}
                    </h1>
                  </div>
                  <div className="flex flex-col items-end">
                    <div className="text-[10px] font-black uppercase tracking-[0.3em] opacity-30 mb-2">PARTICIPATION</div>
                    <div className="text-4xl font-headline font-black tracking-tight">{election.candidates.reduce((acc, c) => acc + (c.votes || 0), 0).toLocaleString()} <span className="text-sm opacity-30 italic font-label ml-1">VOTES</span></div>
                  </div>
                </div>

                <p className="text-lg md:text-xl text-on-surface-variant opacity-70 leading-relaxed font-body mb-12 max-w-3xl border-l-2 border-primary/20 pl-8">
                  {election.description}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-10 border-t border-white/5">
                  <div className="flex items-center gap-4 group">
                     <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center opacity-40 group-hover:opacity-100 group-hover:bg-primary/10 group-hover:text-primary transition-all">
                       <Icon name="event" />
                     </div>
                     <div>
                       <div className="text-[9px] font-black uppercase tracking-widest opacity-30 mb-1">WINDOW START</div>
                       <div className="font-label text-sm tracking-tight">{new Date(election.startTime).toLocaleString()}</div>
                     </div>
                  </div>
                  <div className="flex items-center gap-4 group">
                     <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center opacity-40 group-hover:opacity-100 group-hover:bg-secondary/10 group-hover:text-secondary transition-all">
                       <Icon name="timer" />
                     </div>
                     <div>
                       <div className="text-[9px] font-black uppercase tracking-widest opacity-30 mb-1">REMAINING TIME</div>
                       <div className="font-label text-sm tracking-tight">{new Date(election.endTime).toLocaleString()}</div>
                     </div>
                  </div>
                </div>
              </div>
            </article>

            {/* Candidates Section */}
            <section className="animate-fade-in delay-300">
               <div className="flex items-center gap-4 mb-8">
                 <h2 className="text-2xl font-headline font-black italic tracking-tighter uppercase grayscale opacity-30">Verified Aspirants</h2>
                 <div className="flex-1 h-px bg-white/5" />
                 <div className="font-label text-[10px] font-black uppercase tracking-widest opacity-20">{election.candidates.length} Profiles Found</div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {election.candidates.map((candidate, idx) => (
                   <div key={idx} className="ceramic-card p-8 rounded-[32px] border border-white/5 hover:border-primary/20 transition-all duration-500 group relative overflow-hidden">
                      <div className="flex items-center gap-6 relative z-10">
                        <div className="relative">
                          <div className="w-20 h-20 rounded-3xl bg-surface-container-high flex items-center justify-center overflow-hidden border border-white/10 group-hover:scale-105 transition-transform">
                             {candidate.name ? (
                               <span className="text-3xl font-headline font-black italic text-primary/40">{candidate.name[0]}</span>
                             ) : (
                               <Icon name="person" className="text-4xl opacity-20" />
                             )}
                          </div>
                          <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-primary flex items-center justify-center shadow-lg border-4 border-surface group-hover:rotate-12 transition-transform">
                             <Icon name="verified" className="text-on-primary text-xs" />
                          </div>
                        </div>

                        <div className="flex-1">
                          <h4 className="text-xl font-headline font-black italic tracking-tight mb-1">{candidate.name}</h4>
                          <div className="text-[10px] font-label font-bold uppercase tracking-widest opacity-30 mb-4">{candidate.party}</div>
                          
                          {election.status !== "upcoming" && (
                            <div className="flex items-end gap-2">
                               <div className="text-2xl font-headline font-black tracking-tighter text-primary">{(candidate.votes || 0).toLocaleString()}</div>
                               <div className="text-[9px] font-black uppercase tracking-widest opacity-20 mb-1.5">MANDATES</div>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-primary/5 blur-3xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                   </div>
                 ))}
               </div>
            </section>

            {/* Actions Footer */}
            <footer className="pt-10 flex flex-col items-center gap-6 animate-fade-in delay-500">
               {election.status === "ongoing" && (
                 <button 
                  onClick={handleVote}
                  className="w-full max-w-md polished-resin py-6 rounded-3xl font-label text-sm font-black uppercase tracking-[0.3em] shadow-primary/20 hover:shadow-primary/40 hover:scale-105 transition-all flex items-center justify-center gap-4"
                 >
                   <Icon name="how_to_vote" />
                   Exercise Mandate
                 </button>
               )}
               {election.status === "completed" && (
                 <button 
                  onClick={handleShowResults}
                  className="w-full max-w-md bg-surface-container-high py-6 rounded-3xl font-label text-sm font-black uppercase tracking-[0.3em] border border-white/10 hover:bg-surface-container-highest transition-all flex items-center justify-center gap-4"
                 >
                   <Icon name="bar_chart" className="text-primary" />
                   Audit Results
                 </button>
               )}
            </footer>
          </div>
        )}
      </div>

      {/* Snackbar Portal */}
      {snackbar.open && (
        <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[300] animate-bounce-in text-on-surface">
          <div className={`ceramic-card px-8 py-4 rounded-[20px] shadow-2xl border flex items-center gap-4 ${
            snackbar.severity === 'error' ? 'border-secondary/20 bg-secondary/10' : 'border-primary/20 bg-primary/10'
          }`}>
             <Icon name={snackbar.severity === 'error' ? 'error' : 'check_circle'} className={snackbar.severity === 'error' ? 'text-secondary' : 'text-primary'} />
             <span className="font-label text-xs font-bold uppercase tracking-[0.1em]">{snackbar.message}</span>
             <button onClick={() => setSnackbar({ ...snackbar, open: false })}>
               <Icon name="close" className="text-sm opacity-50 hover:opacity-100" />
             </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ElectionDetail;
