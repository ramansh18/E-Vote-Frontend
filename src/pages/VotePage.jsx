"use client"

import { useEffect, useState } from "react"
import axios from "axios"
import { useParams } from "react-router-dom"
import { useSelector } from "react-redux"
import dayjs from "dayjs"
import duration from "dayjs/plugin/duration"

// Custom Icon component using Material Symbols
const Icon = ({ name, className = "" }) => (
  <span className={`material-symbols-outlined ${className}`} style={{ fontVariationSettings: "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24" }}>
    {name}
  </span>
);

dayjs.extend(duration)

const VotePage = () => {
  const token = useSelector((state) => state.auth.token)
  const [candidates, setCandidates] = useState([])
  const [selectedCandidate, setSelectedCandidate] = useState("")
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [confirmDialog, setConfirmDialog] = useState(false)
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" })
  const [electionTime, setElectionTime] = useState(null)
  const [imgError, setImgError] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    ended: false,
  })
  const { electionId } = useParams()

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity })
  }

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false })
  }

  const generatePartySymbol = (partyName) => {
    if (!partyName) return "UN"
    return partyName.substring(0, 2).toUpperCase()
  }

  const getPartyColor = (partyName) => {
    const colors = [
      "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
      "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
      "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
      "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
      "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
      "linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)",
      "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
    ]
    const hash = partyName?.split("").reduce((a, b) => a + b.charCodeAt(0), 0) || 0
    return colors[hash % colors.length]
  }

  const enhanceCandidateData = (candidate) => {
    const mottos = [
      "Building a better tomorrow together",
      "Progress through unity and innovation",
      "Your voice, our commitment",
      "Leading with integrity and vision",
      "Empowering communities, creating change",
      "Dedicated to service and excellence",
      "Innovation for a sustainable future",
      "Transparency, accountability, progress",
    ]
    const descriptions = [
      "Experienced leader with 15+ years in public service...",
      "Former business executive turned public servant...",
      "Community organizer and environmental advocate...",
      "Legal professional with expertise in constitutional law...",
      "Healthcare professional dedicated to improving public health...",
      "Education specialist working to enhance learning...",
      "Economic policy expert focused on small business support...",
      "Social worker and community leader advocating for affordable housing...",
    ]
    const hash = candidate?.user?.name?.split("").reduce((a, b) => a + b.charCodeAt(0), 0) || 0
    return {
      ...candidate,
      
      description: descriptions[hash % descriptions.length],
    }
  }

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        setInitialLoading(true)
        const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/election/${electionId}/candidates/approved`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        console.log("candidate ka data",res.data)
        const enhancedCandidates = (res.data.candidates || []).map(enhanceCandidateData)
        setCandidates(enhancedCandidates)
      } catch (err) {
        showSnackbar("Failed to load candidates", "error")
        console.error(err)
      } finally {
        setInitialLoading(false)
      }
    }

    if (token && electionId) {
      fetchCandidates()
    }
  }, [token, electionId])

  useEffect(() => {
  const fetchElectionTime = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/election/${electionId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const election = res.data
      setElectionTime(election)
      console.log(election)
      // Check if election has been manually ended or naturally ended
      const now = dayjs()
      const end = dayjs(election.endTime)
      const diff = end.diff(now)

      // Check if election is manually ended (status field) OR time has passed
      if (election.status === 'ended' || election.status === 'completed' || diff <= 0) {
        setTimeRemaining({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          ended: true,
        })
      }
    } catch (err) {
      showSnackbar("Failed to fetch election time", "error")
      console.error(err)
    }
  }

  if (token && electionId) {
    fetchElectionTime()
  }
}, [electionId, token])

  useEffect(() => {
  if (!electionTime?.endTime) return

  const interval = setInterval(() => {
    // First check if election is manually ended
    if (electionTime.status === 'ended' || electionTime.status === 'completed') {
      setTimeRemaining({
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        ended: true,
      })
      clearInterval(interval)
      return
    }

    // Then check natural time expiration
    const now = dayjs()
    const end = dayjs(electionTime.endTime)
    const diff = end.diff(now)

    if (diff <= 0) {
      setTimeRemaining({
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        ended: true,
      })
      clearInterval(interval)
    } else {
      const dur = dayjs.duration(diff)
      setTimeRemaining({
        days: dur.days(),
        hours: dur.hours(),
        minutes: dur.minutes(),
        seconds: dur.seconds(),
        ended: false,
      })
    }
  }, 1000)

  return () => clearInterval(interval)
}, [electionTime])

  const handleCandidateSelect = (candidateAddress) => {
    setSelectedCandidate(candidateAddress)
  }

  const handleVoteClick = () => {
    if (!selectedCandidate) {
      showSnackbar("Please select a candidate", "warning")
      return
    }
    setConfirmDialog(true)
  }

  const castVote = async () => {
    try {
      setLoading(true)
      const res = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/api/voting/vote`,
        { candidateAddress: selectedCandidate, electionId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )
      showSnackbar("Vote cast successfully!", "success")
      setConfirmDialog(false)
      setSelectedCandidate("")
    } catch (err) {
      console.log(err)
      const fullMessage = err?.response?.data?.error?.cause?.message || err?.response?.data?.message || ""
      console.log("msg--", fullMessage)
      const userFriendlyMessage = fullMessage.includes("revert")
        ? fullMessage.split("revert")[1].trim()
        : "An unexpected error occurred."
      showSnackbar(userFriendlyMessage, "error")
    } finally {
      setLoading(false)
    }
  }

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center relative overflow-hidden">
        <div className="noise-overlay" />
        <div className="radial-orb-tl" />
        <div className="radial-orb-br" />
        <div className="text-center relative z-10 transition-all duration-1000 animate-pulse">
          <div className="w-24 h-24 mx-auto mb-8 polished-resin rounded-[32px] flex items-center justify-center shadow-2xl animate-spin-slow">
            <Icon name="how_to_vote" className="text-on-primary text-5xl" />
          </div>
          <h2 className="text-xl font-label text-primary tracking-[0.2em] uppercase font-bold">
            Synchronizing Ballot...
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
            <Icon name="how_to_vote" className="text-on-primary text-4xl" />
          </div>
          <h1 className="text-5xl md:text-7xl font-headline font-black italic tracking-tighter mb-4 bg-gradient-to-b from-on-surface to-on-surface-variant bg-clip-text text-transparent">
            Secure <span className="text-primary italic">Ballot</span>
          </h1>
          <p className="max-w-2xl text-on-surface-variant opacity-60 text-lg leading-relaxed mb-10">
            Your sovereign voice, cryptographically secured. Select your representative with finality and precision.
          </p>

          {/* Election Timer / Status */}
          <div className="ceramic-card p-8 rounded-[40px] border border-white/10 max-w-2xl w-full relative overflow-hidden shadow-2xl">
            <div className={`absolute top-0 left-0 right-0 h-1 transition-all duration-1000 ${
              timeRemaining.ended ? 'bg-secondary' : 'bg-primary'
            }`} style={{ width: timeRemaining.ended ? '100%' : '60%' }} />

            <div className="flex items-center justify-center gap-3 mb-8">
              <Icon name={timeRemaining.ended ? "timer_off" : "timer"} className={timeRemaining.ended ? "text-secondary" : "text-primary"} />
              <h4 className="font-label text-xs font-black uppercase tracking-[0.3em]">
                {timeRemaining.ended ? "Mandate Cycle Concluded" : "Voting Window Active"}
              </h4>
            </div>

            {!timeRemaining.ended ? (
              <div className="flex justify-center gap-4">
                {[
                   { label: 'Days', value: timeRemaining.days },
                   { label: 'Hrs', value: timeRemaining.hours },
                   { label: 'Min', value: timeRemaining.minutes },
                   { label: 'Sec', value: timeRemaining.seconds }
                ].map((unit, idx) => (
                  <div key={idx} className="flex flex-col items-center">
                    <div className="w-16 h-16 rounded-2xl bg-on-surface/5 flex items-center justify-center border border-white/5 mb-2 shadow-inner group transition-all">
                       <span className="text-2xl font-headline font-black tracking-tighter">{String(unit.value).padStart(2, '0')}</span>
                    </div>
                    <span className="text-[10px] font-label font-bold uppercase tracking-widest opacity-30">{unit.label}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-2">
                 <div className="text-3xl font-headline font-black italic tracking-tighter mb-4">Ballot Box Sealed</div>
                 <button 
                  onClick={() => window.location.href = `/result/${electionId}`}
                  className="px-8 py-3 rounded-full bg-primary/10 border border-primary/20 text-primary font-label text-[10px] font-black uppercase tracking-[0.2em] hover:bg-primary hover:text-on-primary transition-all active:scale-95"
                 >
                   Audit Outcomes
                 </button>
              </div>
            )}
          </div>
        </header>

        {/* Candidates Section */}
        {!timeRemaining.ended && (
          <section className="mb-20 animate-fade-in-up delay-200">
            <div className="flex flex-col items-center mb-12">
              <h2 className="text-3xl font-headline font-black italic tracking-tighter mb-2">The Contenders</h2>
              <div className="h-1 w-12 bg-primary/30 rounded-full" />
            </div>

            {candidates.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
                {candidates.map((candidate, index) => {
                  const isSelected = selectedCandidate === candidate.walletAddress;
                  return (
                    <div
                      key={candidate._id}
                      onClick={() => handleCandidateSelect(candidate.walletAddress)}
                      className={`ceramic-card p-6 rounded-[32px] cursor-pointer transition-all duration-500 relative group overflow-hidden border ${
                        isSelected 
                          ? 'border-primary shadow-[0_0_40px_rgba(var(--primary-rgb),0.2)] bg-primary/5' 
                          : 'border-white/5 hover:border-white/20'
                      }`}
                    >
                      {/* Selection Glow */}
                      {isSelected && <div className="absolute inset-0 bg-primary/5 animate-pulse" />}
                      
                      <div className="flex items-center gap-6 relative z-10">
                        <div className="w-20 h-20 rounded-2xl overflow-hidden bg-on-surface/5 border border-white/10 group-hover:scale-105 transition-transform">
                          {!imgError && candidate.symbolUrl ? (
                            <img
                              src={candidate.symbolUrl}
                              alt={candidate.party}
                              onError={() => setImgError(true)}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center font-headline font-black text-2xl opacity-20 capitalize">
                              {generatePartySymbol(candidate.party)}
                            </div>
                          )}
                        </div>

                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-xl font-headline font-black tracking-tight capitalize">
                              {candidate.user?.name || "Independent"}
                            </h3>
                            <Icon name="verified" className="text-primary text-sm" />
                          </div>
                          <div className="font-label text-[10px] font-black uppercase tracking-[0.2em] text-on-surface-variant opacity-40 mb-3">
                            {candidate.party || "No Affiliation"}
                          </div>
                          <p className="text-sm text-on-surface-variant opacity-60 italic leading-relaxed line-clamp-2">
                             "{candidate.motto}"
                          </p>
                        </div>

                        {/* Radio box replacement */}
                        <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                          isSelected ? 'border-primary bg-primary shadow-lg shadow-primary/30' : 'border-white/10 hover:border-white/30'
                        }`}>
                          {isSelected && <Icon name="check" className="text-on-primary text-xl" />}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="ceramic-card p-16 rounded-[40px] text-center border border-white/5 max-w-xl mx-auto">
                <div className="w-16 h-16 rounded-full bg-secondary/10 flex items-center justify-center mx-auto mb-6">
                  <Icon name="warning" className="text-secondary" />
                </div>
                <h3 className="text-2xl font-headline font-black italic tracking-tighter mb-2">No Candidates Found</h3>
                <p className="text-on-surface-variant opacity-50">This mandate cycle has no valid contenders registered yet.</p>
              </div>
            )}

            {/* Voting Action */}
            <div className="flex flex-col items-center gap-6">
              <button
                onClick={handleVoteClick}
                disabled={!selectedCandidate || loading}
                className={`polished-resin px-12 py-5 rounded-full flex items-center gap-4 transition-all active:scale-95 shadow-2xl relative overflow-hidden group ${
                  !selectedCandidate || loading ? 'opacity-40 grayscale pointer-events-none' : ''
                }`}
              >
                {loading ? (
                    <Icon name="sync" className="animate-spin text-2xl" />
                ) : (
                    <Icon name="how_to_vote" className="group-hover:translate-y-[-2px] transition-transform" />
                )}
                <span className="font-label text-xs font-black uppercase tracking-[0.4em]">
                  {loading ? "Transmitting..." : "Cast Your Vote"}
                </span>
              </button>
              
              {!selectedCandidate && (
                <p className="text-[10px] font-label font-bold uppercase tracking-widest opacity-30 animate-pulse">
                  Select a candidate to authorize voting
                </p>
              )}
            </div>
          </section>
        )}
      </div>

      {/* Confirmation Dialog */}
      {confirmDialog && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-fade-in">
          <div className="absolute inset-0 bg-surface/80 backdrop-blur-xl" onClick={() => setConfirmDialog(false)} />
          <div className="ceramic-card max-w-lg w-full p-10 rounded-[40px] border border-white/10 relative z-10 shadow-[0_0_100px_rgba(0,0,0,0.5)] animate-zoom-in">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-3xl bg-secondary/10 flex items-center justify-center mb-6">
                 <Icon name="warning" className="text-secondary text-3xl" />
              </div>
              <h3 className="text-3xl font-headline font-black italic tracking-tighter mb-4 text-secondary">Authorize Vote?</h3>
              <p className="text-on-surface-variant opacity-60 mb-8 leading-relaxed">
                You are about to cryptographically bind your identity to this selection. This action is irreversible.
              </p>

              {/* Selection Summary */}
              {selectedCandidate && (
                <div className="w-full bg-on-surface/5 rounded-3xl p-6 border border-white/5 mb-8 text-left">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center font-headline font-black text-primary">
                      {candidates.find(c => c.walletAddress === selectedCandidate)?.party?.substring(0,2).toUpperCase() || "IN"}
                    </div>
                    <div>
                      <div className="font-headline font-bold tracking-tight">
                        {candidates.find(c => c.walletAddress === selectedCandidate)?.user?.name || "Candidate"}
                      </div>
                      <div className="font-label text-[10px] font-black uppercase tracking-[0.2em] opacity-30">
                        {candidates.find(c => c.walletAddress === selectedCandidate)?.party || "Independent"}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-4 w-full">
                <button 
                  onClick={() => setConfirmDialog(false)}
                  className="flex-1 px-8 py-4 rounded-full border border-white/10 font-label text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white/5 transition-all"
                >
                  Retract
                </button>
                <button 
                  onClick={castVote}
                  disabled={loading}
                  className="flex-1 polished-resin px-8 py-4 rounded-full font-label text-[10px] font-black uppercase tracking-[0.2em] shadow-xl hover:scale-105 active:scale-95 transition-all"
                >
                  {loading ? "Transmitting..." : "Confirm & Cast"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Snackbar / Notification */}
      {snackbar.open && (
        <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[200] animate-bounce-in">
          <div className={`polished-resin px-8 py-4 rounded-full shadow-2xl flex items-center gap-4 border ${
            snackbar.severity === 'error' ? 'border-secondary/30' : 'border-primary/30'
          }`}>
            <Icon 
              name={snackbar.severity === 'error' ? 'error' : 'check_circle'} 
              className={snackbar.severity === 'error' ? 'text-secondary' : 'text-primary'} 
            />
            <span className="font-label text-[10px] font-black uppercase tracking-[0.2em]">
              {snackbar.message}
            </span>
            <button onClick={handleCloseSnackbar} className="ml-4 opacity-50 hover:opacity-100 transition-opacity">
              <Icon name="close" className="text-sm" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VotePage
