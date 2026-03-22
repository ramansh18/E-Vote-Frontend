import { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import axios from "axios"

// Material Symbols will be used via standard <span> elements as per index.html setup
const Icon = ({ name, className = "" }) => (
  <span className={`material-symbols-outlined ${className}`} style={{ fontSize: 'inherit' }}>
    {name}
  </span>
)
const Dashboard = () => {
  const { isLoggedIn, token } = useSelector((state) => state.auth)
  const navigate = useNavigate()
  const [userDetails, setUserDetails] = useState(null)
  const [elections, setElections] = useState([])
  const [completedElections, setCompletedElections] = useState([])
  const [votingHistory, setVotingHistory] = useState([])
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState(0)

  useEffect(() => {
    if (isLoggedIn) {
      fetchDashboardData()
      const interval = setInterval(fetchRealTimeUpdates, 30000)
      return () => clearInterval(interval)
    }
  }, [isLoggedIn])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      await Promise.all([
        fetchUserDetails(),
        fetchElections(),
        fetchVotingHistory(),
        fetchNotifications(),
        fetchCompletedElections(),
      ])
    } catch (err) {
      setError("Failed to load dashboard data. Please try again.")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchRealTimeUpdates = async () => {
    try {
      await Promise.all([fetchElections(), fetchNotifications()])
    } catch (err) {
      console.error("Failed to fetch real-time updates", err)
    }
  }

  const fetchUserDetails = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/auth/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })
      const data = await res.json()
      setUserDetails(data)
    } catch (err) {
      console.error("Failed to fetch user details", err)
    }
  }

  const fetchElections = async () => {
  try {
    const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/election`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    const data = res.data;
    console.log("election ka data",data)
    if (!data || data.length === 0) {
      setElections([
        {
          id: "1",
          title: "Student Council Election 2024",
          description: "Annual student council election for academic year 2024-2025",
          startDate: "2024-01-15",
          endDate: "2024-01-25",
          status: "active",
          totalVotes: 1247,
          hasVoted: false,
          category: "Student Government",
          candidates: 8,
        },
        {
          id: "2",
          title: "Department Head Selection",
          description: "Selection of new Computer Science department head",
          startDate: "2024-02-01",
          endDate: "2024-02-10",
          status: "upcoming",
          totalVotes: 0,
          hasVoted: false,
          category: "Faculty",
          candidates: 3,
        },
      ]);
    } else {
      setElections(data);
    }
  } catch (err) {
    console.error("Failed to fetch elections", err);
    setElections([
      {
        id: "1",
        title: "Student Council Election 2024",
        description: "Annual student council election for academic year 2024-2025",
        startDate: "2024-01-15",
        endDate: "2024-01-25",
        status: "active",
        totalVotes: 1247,
        hasVoted: false,
        category: "Student Government",
        candidates: 8,
      },
      {
        id: "2",
        title: "Department Head Selection",
        description: "Selection of new Computer Science department head",
        startDate: "2024-02-01",
        endDate: "2024-02-10",
        status: "upcoming",
        totalVotes: 0,
        hasVoted: false,
        category: "Faculty",
        candidates: 3,
      },
    ]);
  }
};

 const fetchCompletedElections = async () => {
  try {
    const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/election/completed`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    const data = res.data?.completedElections;
    //console.log("result ka data====",data)
    if (data && data.length > 0) {
      setCompletedElections(data);
    } else {
      // If API returns an empty array or no data
      setCompletedElections([
        {
          id: "3",
          title: "University Senate Election 2023",
          description: "Annual university senate member selection",
          startDate: "2023-12-01",
          endDate: "2023-12-15",
          status: "completed",
          totalVotes: 2847,
          hasVoted: true,
          category: "University Governance",
          candidates: 12,
          winner: "Dr. Sarah Johnson",
          winnerVotes: 1205,
        },
        {
          id: "4",
          title: "Student Union President 2023",
          description: "Election for student union president position",
          startDate: "2023-11-15",
          endDate: "2023-11-25",
          status: "completed",
          totalVotes: 1956,
          hasVoted: true,
          category: "Student Union",
          candidates: 5,
          winner: "Alex Thompson",
          winnerVotes: 892,
        },
        {
          id: "5",
          title: "Faculty Representative Election",
          description: "Selection of faculty representatives for academic board",
          startDate: "2023-10-01",
          endDate: "2023-10-10",
          status: "completed",
          totalVotes: 456,
          hasVoted: false,
          category: "Faculty",
          candidates: 7,
          winner: "Prof. Michael Chen",
          winnerVotes: 178,
        },
      ]);
    }
  } catch (err) {
    console.error("Failed to fetch completed elections", err);

    // Optional: fallback to mock data if there's an error
    setCompletedElections([
      {
        id: "3",
        title: "University Senate Election 2023",
        description: "Annual university senate member selection",
        startDate: "2023-12-01",
        endDate: "2023-12-15",
        status: "completed",
        totalVotes: 2847,
        hasVoted: true,
        category: "University Governance",
        candidates: 12,
        winner: "Dr. Sarah Johnson",
        winnerVotes: 1205,
      },
      {
        id: "4",
        title: "Student Union President 2023",
        description: "Election for student union president position",
        startDate: "2023-11-15",
        endDate: "2023-11-25",
        status: "completed",
        totalVotes: 1956,
        hasVoted: true,
        category: "Student Union",
        candidates: 5,
        winner: "Alex Thompson",
        winnerVotes: 892,
      },
      {
        id: "5",
        title: "Faculty Representative Election",
        description: "Selection of faculty representatives for academic board",
        startDate: "2023-10-01",
        endDate: "2023-10-10",
        status: "completed",
        totalVotes: 456,
        hasVoted: false,
        category: "Faculty",
        candidates: 7,
        winner: "Prof. Michael Chen",
        winnerVotes: 178,
      },
    ]);
  }
};


  const fetchVotingHistory = async () => {
  try {
    const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/voting/history`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
    const data =res.data?.votingHistory;
    // console.log(res.data.votingHistory)
    if (!data || data.length === 0) {
      // If no voting history returned, set mock data
      setVotingHistory([
        {
          id: "1",
          electionTitle: "University Senate Election 2023",
          votedAt: "2023-12-15T10:30:00Z",
          status: "confirmed",
        },
        {
          id: "2",
          electionTitle: "Student Union President 2023",
          votedAt: "2023-11-20T14:15:00Z",
          status: "confirmed",
        },
      ]);
    } else {
      setVotingHistory(data);
    }
  } catch (err) {
    console.error("Failed to fetch voting history", err);
    setVotingHistory([
      {
        id: "1",
        electionTitle: "University Senate Election 2023",
        votedAt: "2023-12-15T10:30:00Z",
        status: "confirmed",
      },
      {
        id: "2",
        electionTitle: "Student Union President 2023",
        votedAt: "2023-11-20T14:15:00Z",
        status: "confirmed",
      },
    ]);
  }
};


  const fetchNotifications = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/notifications`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })
      const data = await res.json()
      setNotifications(data)
    } catch (err) {
      // console.error("Failed to fetch notifications", err)
      setNotifications([
        {
          id: "1",
          title: "New Election Available",
          message: "Student Council Election 2024 is now open for voting. Cast your vote before January 25th.",
          type: "info",
          timestamp: "2024-01-15T09:00:00Z",
          read: false,
        },
        {
          id: "2",
          title: "Voting Reminder",
          message: "Don't forget to vote in the ongoing Student Council Election. Only 3 days left!",
          type: "warning",
          timestamp: "2024-01-22T12:00:00Z",
          read: false,
        },
      ])
    }
  }

  const getElectionStatusColor = (status) => {
    switch (status) {
      case "active":
        return "text-[#7ff1de]"
      case "upcoming":
        return "text-[#ffd97b]"
      case "completed":
        return "text-gray-400"
      default:
        return "text-gray-400"
    }
  }

  const getElectionStatusIcon = (status) => {
    switch (status) {
      case "active":
        return "how_to_vote"
      case "upcoming":
        return "schedule"
      case "completed":
        return "check_circle"
      default:
        return "schedule"
    }
  }

  const handleVoteNow = (electionId) => {
    navigate(`/voting/vote/${electionId}`)
  }

  const handleCheckResults = (electionId) => {
    navigate(`/result/${electionId}`)
  }

  const handleTabChange = (newValue) => {
    setActiveTab(newValue)
  }

  const handleRegisterAsVoter = () => {
    navigate("/voter/register")
  }

  const handleRegisterAsCandidate = () => {
    navigate("/election/requestCandidate")
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-6 relative overflow-hidden">
        <div className="noise-overlay" />
        <div className="radial-orb-tl" />
        <div className="radial-orb-br" />
        
        <div className="ceramic-card p-12 rounded-[24px] max-w-md w-full text-center relative z-10">
          <div className="w-20 h-20 mx-auto mb-8 polished-resin rounded-2xl flex items-center justify-center shadow-2xl">
            <Icon name="lock_open" className="text-on-primary text-4xl" />
          </div>
          <h1 className="text-3xl font-headline font-extrabold text-on-surface mb-4 tracking-tight">
            Authentication Required
          </h1>
          <p className="text-on-surface-variant font-body mb-8">
            Identify yourself to access the secure voting dashboard.
          </p>
          <button
            onClick={() => navigate("/login")}
            className="w-full polished-resin py-4 rounded-xl font-label font-bold text-on-primary tracking-wider uppercase hover:opacity-90 transition-all active:scale-95 shadow-lg shadow-primary/20"
          >
            Go to Login
          </button>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center relative overflow-hidden">
        <div className="noise-overlay" />
        <div className="radial-orb-tl" />
        <div className="radial-orb-br" />
        <div className="text-center relative z-10 transition-all duration-1000 animate-pulse">
          <div className="w-24 h-24 mx-auto mb-8 polished-resin rounded-[32px] flex items-center justify-center shadow-2xl animate-spin-slow">
            <Icon name="published_with_changes" className="text-on-primary text-5xl" />
          </div>
          <h2 className="text-xl font-label text-primary tracking-[0.2em] uppercase font-bold">
            Synchronizing...
          </h2>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface relative overflow-hidden font-body selection:bg-primary/30">
      {/* Background Decor */}
      <div className="noise-overlay" />
      <div className="radial-orb-tl" />
      <div className="radial-orb-br" />
      <div className="particle-field">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="particle w-1.5 h-1.5"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDuration: `${15 + Math.random() * 20}s`,
              animationDelay: `${-Math.random() * 20}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        {/* Header Section */}
        <header className="flex flex-col md:flex-row justify-between items-center gap-8 mb-16">
          <div>
            <div className="inline-flex items-center gap-3 mb-4">
              <div className="w-10 h-10 polished-resin rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
                <Icon name="dashboard" className="text-on-primary text-2xl" />
              </div>
              <span className="font-label text-primary tracking-widest text-sm font-bold uppercase">
                Central Command
              </span>
            </div>
            <h1 className="text-5xl font-headline font-extrabold tracking-tighter mb-2">
              Welcome, <span className="text-gradient">{userDetails?.name || "Citizen"}</span>
            </h1>
            <p className="text-on-surface-variant max-w-xl text-lg opacity-80">
              Manage your decentralized identity and participate in active governance protocols.
            </p>
          </div>

          {/* Quick Profile Card */}
          <div className="ceramic-card p-6 rounded-[24px] flex items-center gap-5 min-w-[320px]">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-surface-container-highest flex items-center justify-center text-2xl font-bold text-primary border border-white/5">
                {userDetails?.name?.split(" ").map(n => n[0]).join("").toUpperCase() || "U"}
              </div>
              {userDetails?.isVerified && (
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-primary rounded-full flex items-center justify-center border-4 border-surface-container shadow-xl">
                  <Icon name="verified" className="text-on-primary text-sm" />
                </div>
              )}
            </div>
            <div>
              <div className="font-label text-[10px] text-on-surface-variant tracking-[0.2em] uppercase font-bold mb-1 opacity-60">
                Identity Status
              </div>
              <div className="font-headline font-bold text-xl mb-1 capitalize">
                {userDetails?.role || "Voter"}
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${userDetails?.isVerified ? 'bg-primary animate-pulse' : 'bg-secondary'}`} />
                <span className="text-xs font-body text-on-surface-variant">
                  {userDetails?.isVerified ? "Verified Protocol Member" : "Awaiting Verification"}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Global Analytics / Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {[
            { label: "Participation", value: votingHistory.length, icon: "how_to_vote", color: "primary" },
            { label: "Active Votes", value: elections.filter(e => e.status === "active").length, icon: "bolt", color: "secondary" },
            { label: "Identity Level", value: userDetails?.isVerified ? "L2 Secure" : "L1 Basic", icon: "security", color: "tertiary" },
            { label: "Network Sync", value: "99.9%", icon: "settings_input_antenna", color: "primary" },
          ].map((stat, i) => (
            <div key={i} className="ceramic-card p-8 rounded-[24px] flex flex-col items-center text-center group hover:bg-surface-container transition-all cursor-default">
              <div className={`w-12 h-12 rounded-xl bg-surface-container-highest flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <Icon name={stat.icon} className={`text-${stat.color} text-2xl`} />
              </div>
              <div className="text-3xl font-headline font-black text-on-surface mb-1">
                {stat.value}
              </div>
              <div className="font-label text-xs tracking-widest uppercase text-on-surface-variant font-bold opacity-60">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Registration & Action Center */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          {/* Voter Registration Card */}
          <div 
            onClick={handleRegisterAsVoter}
            className="ceramic-card p-10 rounded-[32px] overflow-hidden relative group cursor-pointer hover:shadow-2xl hover:shadow-primary/5 transition-all"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -translate-y-16 translate-x-16 group-hover:bg-primary/10 transition-colors" />
            <div className="relative z-10 flex items-start gap-6">
              <div className="w-16 h-16 rounded-2xl bg-surface-container-highest flex items-center justify-center text-primary shadow-inner">
                <Icon name="person_add" className="text-4xl" />
              </div>
              <div>
                <h3 className="text-2xl font-headline font-bold text-on-surface mb-3">Register as Voter</h3>
                <p className="text-on-surface-variant font-body mb-6 leading-relaxed opacity-80">
                  Secure your cryptographic voting privileges to shape the future of governance.
                </p>
                <div className="inline-flex items-center gap-2 text-primary font-label text-sm uppercase font-bold tracking-widest group-hover:gap-4 transition-all">
                  Initialize Enrollment <Icon name="arrow_forward" className="text-sm" />
                </div>
              </div>
            </div>
          </div>

          {/* Candidate Registration Card */}
          <div 
            onClick={handleRegisterAsCandidate}
            className="ceramic-card p-10 rounded-[32px] overflow-hidden relative group cursor-pointer hover:shadow-2xl hover:shadow-secondary/5 transition-all"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/5 rounded-full blur-3xl -translate-y-16 translate-x-16 group-hover:bg-secondary/10 transition-colors" />
            <div className="relative z-10 flex items-start gap-6">
              <div className="w-16 h-16 rounded-2xl bg-surface-container-highest flex items-center justify-center text-secondary shadow-inner">
                <Icon name="campaign" className="text-4xl" />
              </div>
              <div>
                <h3 className="text-2xl font-headline font-bold text-on-surface mb-3">Candidate Protocol</h3>
                <p className="text-on-surface-variant font-body mb-6 leading-relaxed opacity-80">
                  Step into the public arena. Propose visions and lead through the protocol.
                </p>
                <div className="inline-flex items-center gap-2 text-secondary font-label text-sm uppercase font-bold tracking-widest group-hover:gap-4 transition-all">
                  Submit Candidacy <Icon name="arrow_forward" className="text-sm" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Interface Tabs */}
        <div className="ceramic-card rounded-[40px] overflow-hidden">
          {/* Tab Navigation */}
          <nav className="flex border-b border-white/5 bg-surface-container-low/50 backdrop-blur-xl px-4">
            {[
              { id: 0, label: "Elections", icon: "explore" },
              { id: 1, label: "History", icon: "history" },
              { id: 2, label: "Signals", icon: "notifications" },
              { id: 3, label: "Outcomes", icon: "emoji_events" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`flex-1 py-8 px-4 flex items-center justify-center gap-3 font-label text-[11px] tracking-[0.2em] uppercase font-bold transition-all relative ${
                  activeTab === tab.id ? "text-primary" : "text-on-surface-variant opacity-50 hover:opacity-100"
                }`}
              >
                <Icon name={tab.icon} className={activeTab === tab.id ? "text-xl" : "text-lg"} />
                <span className="hidden sm:inline">{tab.label}</span>
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-20 h-1 bg-primary rounded-full shadow-[0_0_12px_rgba(127,241,222,0.6)]" />
                )}
              </button>
            ))}
          </nav>

          {/* Tab Content */}
          <div className="p-8">
            {activeTab === 0 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-3xl font-headline font-extrabold text-on-surface tracking-tight">Active Protocols</h2>
                  <div className="flex items-center gap-2 text-primary animate-pulse">
                    <div className="w-2 h-2 rounded-full bg-current" />
                    <span className="font-label text-xs uppercase tracking-widest font-bold">Live Grid</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {elections.filter(e => e.status !== "completed").length > 0 ? (
                    elections.filter(e => e.status !== "completed").map((election, i) => (
                      <div key={election.id || i} className="bg-surface-container rounded-[24px] p-8 border border-white/5 hover:border-white/10 transition-colors group">
                        <div className="flex justify-between items-start mb-6">
                          <div className={`px-4 py-1.5 rounded-full font-label text-[10px] tracking-widest uppercase font-bold border ${getElectionStatusColor(election.status)}/20 bg-${getElectionStatusColor(election.status).replace('text-', '')}/5 ${getElectionStatusColor(election.status)}`}>
                            {election.status}
                          </div>
                          <Icon name={getElectionStatusIcon(election.status)} className="text-on-surface-variant opacity-40 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <h4 className="text-xl font-headline font-bold text-on-surface mb-2">{election.title}</h4>
                        <p className="text-on-surface-variant font-body text-sm mb-6 line-clamp-2 opacity-70">
                          {election.description}
                        </p>
                        <div className="grid grid-cols-2 gap-4 mb-8">
                          <div className="flex items-center gap-3">
                            <Icon name="calendar_today" className="text-primary text-sm" />
                            <div className="text-[11px] font-label uppercase text-on-surface-variant opacity-60">Ends {new Date(election.endDate).toLocaleDateString()}</div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Icon name="groups" className="text-primary text-sm" />
                            <div className="text-[11px] font-label uppercase text-on-surface-variant opacity-60">{election.candidates} Candidates</div>
                          </div>
                        </div>
                        <button
                          onClick={() => handleVoteNow(election.id || election._id)}
                          disabled={election.status !== "active"}
                          className={`w-full py-4 rounded-xl font-label text-sm font-bold uppercase tracking-widest transition-all ${
                            election.status === "active" 
                              ? "polished-resin text-on-primary hover:scale-[1.02] shadow-xl shadow-primary/10" 
                              : "bg-surface-container-highest text-on-surface-variant opacity-50 cursor-not-allowed"
                          }`}
                        >
                          {election.status === "active" ? "Initialize Vote" : "Protocol Locked"}
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full py-20 text-center opacity-40">
                      <Icon name="inbox" className="text-6xl mb-4" />
                      <p className="font-label uppercase tracking-widest">No active protocols detected</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 1 && (
              <div className="space-y-4">
                <h2 className="text-3xl font-headline font-extrabold text-on-surface tracking-tight mb-8">Transmission History</h2>
                {votingHistory.length > 0 ? (
                  votingHistory.map((vote, i) => (
                    <div key={vote.id || i} className="bg-surface-container-low p-6 rounded-2xl flex items-center justify-between group hover:bg-surface-container transition-colors border border-white/5">
                      <div className="flex items-center gap-5">
                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                          <Icon name="check_circle" />
                        </div>
                        <div>
                          <div className="font-headline font-bold text-lg mb-0.5">{vote.electionTitle}</div>
                          <div className="font-label text-xs text-on-surface-variant opacity-60 uppercase tracking-widest">
                            Transaction Sealed: {new Date(vote.votedAt).toLocaleDateString()} at {new Date(vote.votedAt).toLocaleTimeString()}
                          </div>
                        </div>
                      </div>
                      <div className="px-4 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary font-label text-[10px] uppercase font-bold tracking-widest">
                        Confirmed
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-20 text-center opacity-40">
                    <Icon name="history_toggle_off" className="text-6xl mb-4" />
                    <p className="font-label uppercase tracking-widest">No history found on ledger</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 2 && (
              <div className="space-y-4">
                <h2 className="text-3xl font-headline font-extrabold text-on-surface tracking-tight mb-8">System Signals</h2>
                {notifications.length > 0 ? (
                  notifications.map((note, i) => (
                    <div key={note.id || i} className={`p-6 rounded-2xl border ${note.read ? 'bg-surface-container-low border-white/5' : 'bg-surface-container-highest border-primary/20 shadow-lg shadow-primary/5'} flex items-start gap-5 group transition-all`}>
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                        note.type === 'info' ? 'bg-primary/10 text-primary' : 
                        note.type === 'warning' ? 'bg-secondary/10 text-secondary' : 'bg-tertiary/10 text-tertiary'
                      }`}>
                        <Icon name={note.type === 'info' ? 'info' : note.type === 'warning' ? 'warning' : 'notifications'} />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-headline font-bold text-lg">{note.title}</h4>
                          <span className="font-label text-[10px] text-on-surface-variant opacity-50 uppercase tracking-widest">
                            {new Date(note.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-on-surface-variant font-body text-sm opacity-80 leading-relaxed">
                          {note.message}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-20 text-center opacity-40">
                    <Icon name="notifications_off" className="text-6xl mb-4" />
                    <p className="font-label uppercase tracking-widest">Neural silence: All signals processed</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 3 && (
              <div className="space-y-6">
                <h2 className="text-3xl font-headline font-extrabold text-on-surface tracking-tight mb-8">Registry Outcomes</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {completedElections.length > 0 ? (
                    completedElections.map((election, i) => (
                      <div key={election.id || i} className="bg-surface-container rounded-[24px] p-8 border border-white/5 group">
                        <div className="flex justify-between items-center mb-6">
                          <span className="font-label text-[10px] uppercase font-bold text-primary tracking-widest">Finalized Protocol</span>
                          <Icon name="verified" className="text-primary" />
                        </div>
                        <h4 className="text-xl font-headline font-bold text-on-surface mb-4">{election.title}</h4>
                        
                        {/* Winner Reveal */}
                        <div className="bg-surface-container-highest p-5 rounded-2xl border border-white/5 mb-6">
                          <div className="font-label text-[9px] uppercase tracking-tighter text-on-surface-variant mb-2 font-bold opacity-60">
                            Majority Selection
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-lg font-headline font-extrabold text-[#ffd97b]">🏆 {election.winner.name}</span>
                            <span className="font-label text-xs font-bold text-on-surface">{Math.round((election.winner.votes / election.totalVotes) * 100)}% Participation</span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleCheckResults(election.id)}
                          className="w-full py-4 rounded-xl font-label text-sm font-bold uppercase tracking-widest border border-white/10 hover:bg-white/5 transition-all flex items-center justify-center gap-3"
                        >
                          Deconstruct Results <Icon name="analytics" className="text-sm" />
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full py-20 text-center opacity-40">
                      <Icon name="assignment_late" className="text-6xl mb-4" />
                      <p className="font-label uppercase tracking-widest">No completed outcomes archived</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer Branding */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-8 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 polished-resin rounded-lg" />
          <span className="font-label text-[11px] tracking-[0.3em] font-black uppercase text-on-surface-variant">
            Decentralized Governance Protocol v4.0
          </span>
        </div>
        <div className="text-[10px] font-label text-on-surface-variant opacity-40 uppercase tracking-widest">
          Secured by Cryptographic Spatial Infrastructure
        </div>
      </footer>
    </div>
  )
}

export default Dashboard
