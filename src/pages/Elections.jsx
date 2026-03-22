"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"

// Custom Icon component using Material Symbols
const Icon = ({ name, className = "" }) => (
  <span className={`material-symbols-outlined ${className}`} style={{ fontVariationSettings: "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24" }}>
    {name}
  </span>
);
const Elections = () => {
  const [elections, setElections] = useState([])
  const [filteredElections, setFilteredElections] = useState([])
  const [loading, setLoading] = useState(true)

  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState(0)
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" })
  const navigate = useNavigate()

  // Mock data for demonstration - replace with actual API call
  // const mockElections = [
  //   {
  //     _id: "1",
  //     title: "Student Council Election 2024",
  //     description:
  //       "Annual student council election for academic year 2024-2025. Choose your representatives who will advocate for student interests and organize campus activities.",
  //     startTime: "2024-01-15T09:00:00Z",
  //     endTime: "2024-01-25T17:00:00Z",
  //     status: "active",
  //     totalVotes: 1247,
  //     totalVoters: 2500,
  //     candidates: 8,
  //     category: "Student Government",
  //     priority: "high",
  //   },
  //   {
  //     _id: "2",
  //     title: "Department Head Selection",
  //     description:
  //       "Selection of new Computer Science department head for the next academic term. Faculty and staff voting.",
  //     startTime: "2024-02-01T08:00:00Z",
  //     endTime: "2024-02-10T18:00:00Z",
  //     status: "upcoming",
  //     totalVotes: 0,
  //     totalVoters: 150,
  //     candidates: 3,
  //     category: "Faculty",
  //     priority: "medium",
  //   },
  //   {
  //     _id: "3",
  //     title: "Budget Allocation Referendum",
  //     description:
  //       "Community vote on the proposed budget allocation for infrastructure improvements and public services.",
  //     startTime: "2024-01-20T06:00:00Z",
  //     endTime: "2024-01-30T20:00:00Z",
  //     status: "active",
  //     totalVotes: 3420,
  //     totalVoters: 8500,
  //     candidates: 0,
  //     category: "Community",
  //     priority: "high",
  //   },
  //   {
  //     _id: "4",
  //     title: "Club Leadership Elections",
  //     description:
  //       "Annual elections for various student clubs and organizations. Multiple positions available across different clubs.",
  //     startTime: "2024-02-15T10:00:00Z",
  //     endTime: "2024-02-22T16:00:00Z",
  //     status: "upcoming",
  //     totalVotes: 0,
  //     totalVoters: 1200,
  //     candidates: 24,
  //     category: "Organizations",
  //     priority: "low",
  //   },
  // ]

  useEffect(() => {
    fetchElections()
  }, [])

  useEffect(() => {
    filterElections()
  }, [elections, searchTerm, activeTab])


  const categories = [
  { value: "general", label: "General Election" },
  { value: "local", label: "Local Election" },
  { value: "student", label: "Student Election" },
  { value: "corporate", label: "Corporate Election" },
  { value: "community", label: "Community Election" },
];
  const getCategoryLabel = (value) => {
  const category = categories.find((cat) => cat.value === value);
  return category ? category.label : value;
};

  const fetchElections = async () => {
    try {
    //   setLoading(true)
     // Replace with actual API call
     const TOTAL_VOTERS = 2500;
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/election/available`)
      console.log(res.data)
      
      const transformed = res.data.map((election) => {
          const totalVotes = election.candidates.reduce(
            (sum, candidate) => sum + candidate.votes,
            0
          );
          

          return {
            _id: election._id,
            title: election.title,
            description:
                          election.description.length > 40
                            ? election.description.slice(0, 40) + "..."
                            : election.description,
            startTime: election.startTime,
            endTime: election.endTime,
            status: election.status==="ongoing" ? "active" : election.status,
            totalVotes,
            totalVoters: TOTAL_VOTERS,
            candidates: election.candidates.length,
            category: getCategoryLabel(election.category), // Static or dynamic
            priority:
              totalVotes > 1000
                ? "high"
                : totalVotes > 500
                ? "normal"
                : "low",
          };
        });

        setElections(transformed);

      //Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 1500))
    } catch (err) {
      console.log(err)
      setSnackbar({
        open: true,
        message: "Failed to load elections",
        severity: "error",
      })
    } finally {
      setLoading(false)
    }
  }

  

  const filterElections = () => {
    let filtered = elections

    // Filter by status based on active tab
    if (activeTab === 1) {
      filtered = filtered.filter((election) => election.status === "active")
    } else if (activeTab === 2) {
      filtered = filtered.filter((election) => election.status === "upcoming")
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (election) =>
          election.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          election.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          election.category.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    setFilteredElections(filtered)
  }

  const handleJoinElection = (electionId) => {
    navigate(`/voting/vote/${electionId}`)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "success"
      case "upcoming":
        return "primary"
      case "completed":
        return "default"
      default:
        return "default"
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case "active":
        return <HowToVote />
      case "upcoming":
        return <Schedule />
      case "completed":
        return <CheckCircle />
      default:
        return <Schedule />
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high":
        return "#ef4444"
      case "medium":
        return "#f59e0b"
      case "low":
        return "#10b981"
      default:
        return "#6b7280"
    }
  }

  const getTimeRemaining = (endTime) => {
    const now = new Date()
    const end = new Date(endTime)
    const diff = end - now

    if (diff <= 0) return "Ended"

    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))

    if (days > 0) return `${days}d ${hours}h remaining`
    return `${hours}h remaining`
  }

  const getVotingProgress = (totalVotes, totalVoters) => {
    return totalVoters > 0 ? (totalVotes / totalVoters) * 100 : 0
  }

  const stats = [
    {
      label: "Total Elections",
      value: elections.length,
      icon: <Assessment />,
      gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    },
    {
      label: "Active Now",
      value: elections.filter((e) => e.status === "active").length,
      icon: <HowToVote />,
      gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
    },
    {
      label: "Upcoming",
      value: elections.filter((e) => e.status === "upcoming").length,
      icon: <Schedule />,
      gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
    },
    {
      label: "Total Votes",
      value: elections.reduce((sum, e) => sum + e.totalVotes, 0).toLocaleString(),
      icon: <TrendingUp />,
      gradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
    },
  ]

  if (loading) {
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
            Synchronizing Ballots...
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
        {[...Array(20)].map((_, i) => (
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
            Elections <span className="text-primary italic">Explorer</span>
          </h1>
          <p className="max-w-2xl text-on-surface-variant opacity-60 text-lg leading-relaxed">
            The decentralized pulse of governance. Engage with active mandates, review upcoming cycles, and exercise your sovereign right.
          </p>
        </header>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12 animate-fade-in delay-200">
           {stats.map((stat, idx) => (
             <div key={idx} className="ceramic-card p-4 rounded-3xl border border-white/5 flex flex-col items-center">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-2">
                   <Icon name={stat.icon.type.name === 'HowToVote' ? 'how_to_vote' : stat.icon.type.name === 'Schedule' ? 'schedule' : stat.icon.type.name === 'TrendingUp' ? 'trending_up' : 'assessment'} className="text-primary text-xl" />
                </div>
                <div className="text-2xl font-headline font-black tracking-tighter">{stat.value}</div>
                <div className="text-[10px] font-label uppercase tracking-widest opacity-40">{stat.label}</div>
             </div>
           ))}
        </div>

        {/* Search & Filter Section */}
        <section className="ceramic-card p-2 rounded-[40px] border border-white/5 mb-12 flex flex-col md:flex-row gap-2 shadow-2xl shadow-black/20 animate-fade-in delay-300">
          <div className="flex-1 relative group">
            <Icon name="search" className="absolute left-6 top-1/2 -translate-y-1/2 text-on-surface-variant opacity-40 group-focus-within:text-primary transition-colors" />
            <input 
              type="text" 
              placeholder="Search by title, category or mandate..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-surface-container-low/50 border-none rounded-[32px] py-4 pl-14 pr-6 font-label text-sm tracking-tight focus:ring-2 focus:ring-primary/20 transition-all placeholder:opacity-30"
            />
          </div>
          <div className="flex bg-surface-container-lowest/50 rounded-[32px] p-1.5 gap-1">
            {['All', 'Active', 'Upcoming'].map((tab, idx) => (
              <button
                key={tab}
                onClick={() => setActiveTab(idx)}
                className={`flex-1 md:flex-none px-8 py-3 rounded-[24px] font-label text-[11px] font-bold uppercase tracking-widest transition-all ${
                  activeTab === idx ? 'bg-primary text-on-primary shadow-lg shadow-primary/20' : 'hover:bg-white/5 opacity-40 hover:opacity-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </section>

        {/* Elections Grid */}
        {filteredElections.length === 0 ? (
          <div className="ceramic-card p-20 rounded-[40px] text-center border border-white/5 animate-fade-in">
            <div className="w-24 h-24 bg-surface-container-high rounded-full flex items-center justify-center mx-auto mb-6 opacity-20">
              <Icon name="search_off" className="text-5xl" />
            </div>
            <h3 className="text-2xl font-headline font-bold mb-2">No mandates found</h3>
            <p className="opacity-40 max-w-xs mx-auto text-sm">Adjust your filters or search term to discover available voting cycles.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-fade-in delay-500">
            {filteredElections.map((election) => (
              <div key={election._id} className="ceramic-card group rounded-[40px] border border-white/5 overflow-hidden hover:scale-[1.02] hover:-translate-y-2 transition-all duration-700 relative">
                {/* Status Glow */}
                <div className={`absolute -top-20 -right-20 w-40 h-40 blur-[80px] opacity-10 pointer-events-none ${
                   election.status === 'active' ? 'bg-primary' : 'bg-primary-container'
                }`} />

                <div className="p-8 relative z-10">
                  <div className="flex justify-between items-start mb-6">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg ${
                      election.status === 'active' ? 'bg-primary/20 text-primary shadow-primary/20' : 'bg-on-surface/5 text-on-surface-variant opacity-40'
                    }`}>
                      <Icon name={getStatusIcon(election.status).props.name || 'how_to_vote'} />
                    </div>
                    <div className="text-right">
                       <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${
                         election.status === 'active' ? 'border-primary/20 bg-primary/10 text-primary' : 'border-white/5 bg-white/5 opacity-40'
                       }`}>
                         {election.status}
                       </span>
                    </div>
                  </div>

                  <h3 className="text-2xl font-headline font-extrabold italic tracking-tighter mb-4 line-clamp-2 leading-tight">
                    {election.title}
                  </h3>
                  
                  <p className="text-sm text-on-surface-variant opacity-60 leading-relaxed mb-8 line-clamp-3 min-h-[4.5rem]">
                    {election.description}
                  </p>

                  <div className="space-y-4 mb-10">
                    <div className="flex items-center gap-3 text-xs opacity-50 font-label tracking-tight">
                      <Icon name="event" className="text-[16px]" />
                      <span>Starts {new Date(election.startTime).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs opacity-50 font-label tracking-tight">
                      <Icon name="timer" className="text-[16px]" />
                      <span>Ends {new Date(election.endTime).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs font-label tracking-tight text-primary">
                      <Icon name="groups" className="text-[16px]" />
                      <span className="font-bold">{election.candidates} Candidates Verified</span>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-white/5 flex items-center justify-between gap-4">
                    <div className="flex-1">
                       <div className="text-[9px] uppercase font-black tracking-widest opacity-20 mb-1">PARTICIPATION</div>
                       <div className="text-lg font-headline font-black tracking-tighter">{election.totalVotes.toLocaleString()} <span className="text-[10px] opacity-30 font-label tracking-widest ml-1">VOTES</span></div>
                    </div>
                    <button 
                      onClick={() => handleJoinElection(election._id)}
                      className={`px-8 py-4 rounded-2xl font-label text-[11px] font-black uppercase tracking-[0.2em] transition-all shadow-xl ${
                        election.status === 'active' 
                        ? 'bg-primary text-on-primary shadow-primary/20 hover:shadow-primary/40 hover:scale-110 active:scale-95' 
                        : 'bg-surface-container-high border border-white/5 opacity-60 hover:opacity-100'
                      }`}
                    >
                      {election.status === "active" ? "Cast Vote" : "Enter View"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Snackbar / Alerts Portal */}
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
  )
}

export default Elections
