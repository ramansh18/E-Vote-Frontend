import { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux"
import {
  PieChart,
  Pie,
  Tooltip,
  Legend,
  Cell,
  ResponsiveContainer,
} from "recharts";
import Confetti from "react-confetti";
import { useWindowSize } from "react-use";
import { motion, AnimatePresence } from "framer-motion";

// Custom Icon component using Material Symbols
const Icon = ({ name, className = "" }) => (
  <span className={`material-symbols-outlined ${className}`} style={{ fontVariationSettings: "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24" }}>
    {name}
  </span>
);

const COLORS = [
  "#667eea",
  "#f093fb",
  "#4facfe",
  "#43e97b",
  "#fa709a",
  "#a8edea",
  "#ff9a9e",
  "#ffecd2",
  "#667eea",
  "#f093fb",
];

const ResultPage = () => {
  const token = useSelector((state) => state.auth.token)
  const { electionId } = useParams();
  const [election, setElection] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [winner, setWinner] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showWinnerPopup, setShowWinnerPopup] = useState(false);
  const [tiedCandidates,setTiedCandidates] = useState([])
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "error",
  });

  const { width, height } = useWindowSize();

  // Generate party symbol from party name
  const generatePartySymbol = (partyName) => {
    if (!partyName) return "UN";
    return partyName.substring(0, 2).toUpperCase();
  };

  // Get party color based on index
  const getPartyColor = (index) => {
    const gradients = [
      "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
      "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
      "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
      "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
      "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
      "linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)",
      "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
    ];
    return gradients[index % gradients.length];
  };

  useEffect(() => {
    const fetchResults = async () => {
  try {
    console.log(electionId);
    const res = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/api/election/${electionId}/results`
    );

    setElection(res.data.election);
    console.log("ye raha data", res.data);
    setCandidates(res.data.candidates);

    const sorted = [...res.data.candidates].sort((a, b) => b.votes - a.votes);
    const highestVotes = sorted[0]?.votes || 0;

    // Get all candidates with the highest vote count
    const topCandidates = sorted.filter(candidate => candidate.votes === highestVotes);

    if (res.data.election.status === "completed" && highestVotes > 0) {
      setShowConfetti(true);
      setShowWinnerPopup(true);

      if (topCandidates.length === 1) {
        setWinner(topCandidates[0]); // Single winner
        setTiedCandidates([]); // Clear tie state if previously set
      } else {
        setWinner(null); // Mark as tie
        setTiedCandidates(topCandidates); // Store tied candidates
      }

      // Hide confetti and popup after 5 seconds
      setTimeout(() => {
        setShowConfetti(false);
        setShowWinnerPopup(false);
        console.log("jeey gata")
      }, 5000);
    }

    console.log("election kya hai", res.data.election);
  } catch (error) {
    console.error(error);
    setSnackbar({
      open: true,
      message: "Failed to fetch election results",
      severity: "error",
    });
  } finally {
    setLoading(false);
  }
};


    fetchResults();
  }, [electionId]);

  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const pieData = candidates.map((c, i) => ({
    name: c.name,
    value: c.votes,
    color: COLORS[i % COLORS.length],
  }));

  const totalVotes = candidates.reduce(
    (sum, candidate) => sum + candidate.votes,
    0
  );
  const sortedCandidates = [...candidates].sort((a, b) => b.votes - a.votes);

  const stats = [
    {
      label: "Total Votes",
      value: totalVotes.toLocaleString(),
      icon: <HowToVote />,
      gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    },
    {
      label: "Candidates",
      value: candidates.length,
      icon: <People />,
      gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
    },
    {
      label: "Election Status",
      value: election?.status === "completed" ? "Completed" : "Ongoing",
      icon: <Assessment />,
      gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center relative overflow-hidden">
        <div className="noise-overlay" />
        <div className="radial-orb-tl" />
        <div className="radial-orb-br" />
        <div className="text-center relative z-10 transition-all duration-1000 animate-pulse">
          <div className="w-24 h-24 mx-auto mb-8 polished-resin rounded-[32px] flex items-center justify-center shadow-2xl animate-spin-slow">
            <Icon name="assessment" className="text-on-primary text-5xl" />
          </div>
          <h2 className="text-xl font-label text-primary tracking-[0.2em] uppercase font-bold">
            Aggregating Mandates...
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
        {[...Array(25)].map((_, i) => (
          <div
            key={i}
            className="particle w-1 h-1"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDuration: `${12 + Math.random() * 18}s`,
              animationDelay: `${Math.random() * 5}s`,
            }}
          />
        ))}
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
        {/* Header Section */}
        <header className="flex flex-col items-center text-center mb-16 animate-fade-in">
          <div className="w-20 h-20 polished-resin rounded-[32px] flex items-center justify-center shadow-2xl mb-8 group hover:rotate-12 transition-transform duration-500">
            <Icon name="assessment" className="text-on-primary text-4xl" />
          </div>
          <h1 className="text-5xl md:text-7xl font-headline font-black italic tracking-tighter mb-4 bg-gradient-to-b from-on-surface to-on-surface-variant bg-clip-text text-transparent">
            Election <span className="text-primary italic">Outcomes</span>
          </h1>
          <h2 className="text-2xl font-headline font-bold tracking-tight text-on-surface-variant opacity-80 mb-6">
            {election?.title || "Mandate Certification"}
          </h2>
          <p className="max-w-2xl text-on-surface-variant opacity-60 text-lg leading-relaxed">
            {election?.status === "completed"
              ? "The democratic cycle is complete. Final mandates have been cryptographically verified and sealed."
              : "Counting in progress. Real-time synchronisation of sovereign voices."}
          </p>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {stats.map((stat, index) => (
            <div key={index} className="ceramic-card p-8 rounded-[40px] border border-white/5 flex flex-col items-center text-center group hover:border-primary/30 transition-all duration-500">
              <div className="w-12 h-12 rounded-2xl bg-on-surface/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-primary">{stat.icon.type.name.toLowerCase()}</span>
              </div>
              <div className="text-4xl font-headline font-black italic tracking-tighter mb-2">{stat.value}</div>
              <div className="font-label text-xs font-black uppercase tracking-[0.2em] opacity-30">{stat.label}</div>
            </div>
          ))}
        </div>

              {/* Stats Section */}
              <Box className="mb-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {stats.map((stat, index) => (
                    <Grow in timeout={600 + index * 200} key={index}>
                      <Paper
                        elevation={24}
                        sx={{
                          borderRadius: 4,
                          background: "rgba(255,255,255,0.95)",
                          backdropFilter: "blur(20px)",
                          border: "1px solid rgba(255,255,255,0.2)",
                          overflow: "hidden",
                          transition: "all 0.3s ease",
                          "&:hover": {
                            transform: "translateY(-8px) scale(1.02)",
                            boxShadow: "0 20px 60px rgba(0, 0, 0, 0.15)",
                          },
                        }}
                      >
                        <CardContent sx={{ p: 3, textAlign: "center" }}>
                          <Box
                            sx={{
                              width: 48,
                              height: 48,
                              borderRadius: 3,
                              background: stat.gradient,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "white",
                              mx: "auto",
                              mb: 2,
                              boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
                            }}
                          >
                            {stat.icon}
                          </Box>
                          <Typography
                            variant="h4"
                            className="font-bold text-gray-800 mb-1"
                          >
                            {stat.value}
                          </Typography>
                          <Typography variant="body1" className="text-gray-600">
                            {stat.label}
                          </Typography>
                        </CardContent>
                      </Paper>
                    </Grow>
                  ))}
                </div>
              </Box>

              {/* Election Status Card */}
              <Box className="mb-8">
                <Fade in timeout={800}>
                  <Paper
                    elevation={24}
                    sx={{
                      borderRadius: 4,
                      background: "rgba(255,255,255,0.95)",
                      backdropFilter: "blur(20px)",
                      border: "1px solid rgba(255,255,255,0.2)",
                      overflow: "hidden",
                    }}
                  >
                    <Box
                      sx={{
                        height: 4,
                        background:
                          election?.status === "completed"
                            ? "linear-gradient(90deg, #10b981, #059669)"
                            : "linear-gradient(90deg, #f59e0b, #d97706)",
                      }}
                    />
                    <CardContent sx={{ p: 4, textAlign: "center" }}>
                      <Box className="flex items-center justify-center gap-3 mb-3">
                        {election?.status === "completed" ? (
                          <CheckCircle
                            sx={{ color: "#10b981", fontSize: 32 }}
                          />
                        ) : (
                          <Timeline sx={{ color: "#f59e0b", fontSize: 32 }} />
                        )}
                        <Typography
                          variant="h5"
                          className="font-bold text-gray-800"
                        >
                          {election?.status === "completed"
                            ? "Election Completed"
                            : "Election Ongoing"}
                        </Typography>
                      </Box>
                      <Typography
                        variant="h6"
                        className={`font-semibold ${
                          election?.status === "completed"
                            ? "text-green-600"
                            : "text-amber-600"
                        }`}
                      >
                        {election?.status === "completed"
                          ? "🎉 Final Results Available"
                          : "📊 Live Results - Updates in Real Time"}
                      </Typography>
                    </CardContent>
                  </Paper>
                </Fade>
              </Box>

        {/* Chart Section */}
        <section className="mb-20 animate-fade-in delay-300">
          <div className="flex flex-col items-center mb-12">
            <h2 className="text-3xl font-headline font-black italic tracking-tighter mb-2 text-primary">Mandate Distribution</h2>
            <div className="h-1 w-12 bg-primary/30 rounded-full" />
          </div>
          
          <div className="ceramic-card p-10 rounded-[48px] border border-white/10 shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
            <div className="h-[400px] w-full relative z-10">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={140}
                    innerRadius={80}
                    paddingAngle={5}
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(1)}%)`}
                    labelLine={false}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(255,255,255,0.1)" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(15, 15, 15, 0.8)', 
                      backdropFilter: 'blur(20px)', 
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '20px',
                      padding: '12px 20px',
                      boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
                    }} 
                    itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                  />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Detailed Results Section */}
        <section className="mb-24 animate-fade-in delay-400">
          <div className="flex flex-col items-center mb-12">
            <h2 className="text-3xl font-headline font-black italic tracking-tighter mb-2">Detailed Statistics</h2>
            <div className="h-1 w-12 bg-primary/30 rounded-full" />
          </div>

          <div className="grid grid-cols-1 gap-6">
            {sortedCandidates.map((candidate, index) => {
               const percentage = totalVotes > 0 ? (candidate.votes / totalVotes) * 100 : 0;
               const isWinner = index === 0 && election?.status === "completed" && candidate.votes > 0;
               
               return (
                 <div 
                   key={candidate._id || index}
                   className={`ceramic-card p-8 rounded-[40px] border relative group overflow-hidden transition-all duration-500 hover:scale-[1.01] ${
                     isWinner ? 'border-primary shadow-[0_0_50px_rgba(var(--primary-rgb),0.2)]' : 'border-white/5'
                   }`}
                 >
                   {isWinner && <div className="absolute top-0 right-0 p-8 text-primary font-headline font-black italic tracking-tighter text-6xl opacity-5">WINNER</div>}
                   
                   <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
                     {/* Rank and Avatar */}
                     <div className="flex items-center gap-6">
                        <div className="w-16 h-16 rounded-2xl bg-on-surface/5 flex items-center justify-center font-headline font-black text-2xl border border-white/5">
                          #{index + 1}
                        </div>
                        <div className="w-24 h-24 rounded-3xl overflow-hidden bg-on-surface/5 border border-white/10 group-hover:rotate-6 transition-transform">
                          {candidate.symbolUrl ? (
                            <img src={candidate.symbolUrl} alt={candidate.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center font-headline font-black text-3xl opacity-20">
                              {generatePartySymbol(candidate.party)}
                            </div>
                          )}
                        </div>
                     </div>

                     {/* Content */}
                     <div className="flex-1 w-full">
                        <div className="flex items-center gap-4 mb-2">
                           <h3 className="text-2xl font-headline font-black tracking-tight capitalize">{candidate.name}</h3>
                           {isWinner && <Icon name="star" className="text-primary animate-bounce-slow" />}
                        </div>
                        <div className="font-label text-xs font-black uppercase tracking-[0.2em] text-on-surface-variant opacity-40 mb-6">
                           {candidate.party || "Independent"}
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full h-3 bg-on-surface/5 rounded-full overflow-hidden border border-white/5 mb-4 shadow-inner">
                           <div 
                             className="h-full bg-primary relative transition-all duration-1000 ease-out"
                             style={{ width: `${percentage}%` }}
                           >
                             <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/20 animate-shine" />
                           </div>
                        </div>
                        
                        <div className="flex justify-between items-center">
                           <div className="flex items-center gap-2">
                              <span className="text-2xl font-headline font-black tracking-tighter">{candidate.votes.toLocaleString()}</span>
                              <span className="font-label text-[10px] font-black uppercase tracking-[0.2em] opacity-30">Mandates</span>
                           </div>
                           <div className="px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-label text-[10px] font-black uppercase tracking-[0.1em]">
                              {percentage.toFixed(2)}% Distribution
                           </div>
                        </div>
                     </div>
                   </div>
                 </div>
               );
            })}
          </div>
        </section>

        {/* Summary Card */}
        <section className="text-center pb-20 animate-fade-in delay-500">
          <div className="ceramic-card p-12 rounded-[56px] border border-white/10 max-w-2xl mx-auto shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-8 border border-primary/20 group-hover:rotate-12 transition-transform">
              <Icon name="verified" className="text-primary text-3xl" />
            </div>
            <h2 className="text-3xl font-headline font-black italic tracking-tighter mb-4">Mandate Abstract</h2>
            <p className="text-on-surface-variant opacity-60 mb-8 leading-relaxed">
              {election?.status === "completed"
                ? "This democratic cycle has reached its conclusion. All individual voices have been aggregated and cryptographically verified."
                : "Aggregating mandates in real-time. The current lead is non-binding until the cycle reaches absolute completion."}
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <div className="px-6 py-3 rounded-2xl bg-on-surface/5 border border-white/5 font-label text-[10px] font-black uppercase tracking-[0.2em]">
                {totalVotes.toLocaleString()} Total Voices
              </div>
              <div className="px-6 py-3 rounded-2xl bg-on-surface/5 border border-white/5 font-label text-[10px] font-black uppercase tracking-[0.2em]">
                {candidates.length} Registered Options
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Confetti and Winner Popup */}
      <AnimatePresence>
        {showWinnerPopup && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-surface/80 backdrop-blur-2xl"
              onClick={() => setShowWinnerPopup(false)}
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="ceramic-card p-12 rounded-[64px] border border-primary/30 max-w-lg w-full text-center relative z-10 shadow-[0_0_100px_rgba(var(--primary-rgb),0.3)]"
            >
              <div className="w-24 h-24 rounded-[32px] polished-resin flex items-center justify-center mx-auto mb-10 shadow-2xl animate-spin-slow">
                <Icon name="emoji_events" className="text-on-primary text-5xl" />
              </div>
              
              <h3 className="text-sm font-label font-black uppercase tracking-[0.4em] text-primary mb-4">Victory Confirmed</h3>
              <h4 className="text-5xl font-headline font-black italic tracking-tighter mb-6 bg-gradient-to-b from-on-surface to-on-surface-variant bg-clip-text text-transparent capitalize">
                {winner?.name || "The People"}
              </h4>
              <p className="text-on-surface-variant opacity-60 mb-10 text-lg leading-relaxed italic">
                {winner 
                  ? `Sealing the mandate with ${winner.votes.toLocaleString()} cryptographically verified voices.`
                  : "The cycle has concluded without a singular dominant mandate."}
              </p>
              
              <button
                onClick={() => setShowWinnerPopup(false)}
                className="w-full py-5 rounded-3xl polished-resin text-on-primary font-label text-xs font-black uppercase tracking-[0.3em] hover:scale-[1.02] active:scale-95 transition-all shadow-xl"
              >
                Acknowledge Result
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showConfetti && (
          <div className="fixed inset-0 pointer-events-none z-[110]">
            <Confetti
              width={width}
              height={height}
              numberOfPieces={300}
              recycle={false}
              gravity={0.3}
              colors={['#fff', '#667eea', '#f093fb', '#4facfe']}
            />
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {snackbar.open && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[120]"
          >
            <div className={`px-8 py-4 rounded-2xl backdrop-blur-3xl border shadow-2xl flex items-center gap-4 ${
              snackbar.severity === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-green-500/10 border-green-500/20 text-green-400'
            }`}>
              <Icon name={snackbar.severity === 'error' ? 'report' : 'check_circle'} />
              <span className="font-label text-xs font-black uppercase tracking-[0.1em]">{snackbar.message}</span>
              <button onClick={() => setSnackbar({ ...snackbar, open: false })}>
                <Icon name="close" className="text-lg opacity-40 hover:opacity-100" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ResultPage;
