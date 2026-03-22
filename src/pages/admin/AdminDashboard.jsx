
import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useSelector } from "react-redux"
import { io } from "socket.io-client"
import { formatDistanceToNow } from "date-fns"
import { motion, AnimatePresence } from "framer-motion"

// Material Symbols Component
const Icon = ({ name, className = "" }) => (
  <span className={`material-symbols-outlined ${className}`} style={{ fontSize: 'inherit' }}>
    {name}
  </span>
)

const AdminDashboard = () => {
  const [selectedTab, setSelectedTab] = useState(0) // 0: Overview, 1: Activities
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const [currentPage, setCurrentPage] = useState(1)
  const [activitiesPerPage] = useState(8)
  const token = useSelector((state) => state.auth.token)
  
  const [stats, setStats] = useState([
    {
      label: "Total Candidates",
      value: 0,
      icon: "group_add",
      gradient: "from-primary/20 to-primary/5",
      change: "+12%",
      trend: "up",
      subtitle: "Active applications",
    },
    {
      label: "Total Voters",
      value: 0,
      icon: "verified_user",
      gradient: "from-secondary/20 to-secondary/5",
      change: "+8%",
      trend: "up",
      subtitle: "Registered users",
    },
    {
      label: "Ongoing Elections",
      value: 0,
      icon: "how_to_vote",
      gradient: "from-primary-fixed/20 to-primary-fixed/5",
      change: "+3%",
      trend: "up",
      subtitle: "Currently active",
    },
    {
      label: "Upcoming Elections",
      value: 0,
      icon: "assessment",
      gradient: "from-tertiary/20 to-tertiary/5",
      change: "+5%",
      trend: "up",
      subtitle: "Scheduled events",
    },
  ])

  const [recentActivities, setRecentActivities] = useState([])

  const quickActions = [
    {
      id: "candidate-requests",
      title: "Candidate Requests",
      description: "Review and approve candidate applications",
      icon: "assignment_ind",
      route: "/admin/candidate-requests",
      count: "12 pending",
    },
    {
      id: "create-election",
      title: "Create Election",
      description: "Set up new elections and configure settings",
      icon: "add_circle",
      route: "/admin/create-election",
      count: "Quick setup",
    },
    {
      id: "election-list",
      title: "Election Management",
      description: "View and manage all elections",
      icon: "list_alt",
      route: "/admin/election-list",
      count: "5 active",
    },
    {
      id: "voter-list",
      title: "Voter Management",
      description: "Manage registered voters and their details",
      icon: "group",
      route: "/admin/voter-list",
      count: "500+ voters",
    },
    {
      id: "approved-candidates",
      title: "Approved Candidates",
      description: "View all approved candidates",
      icon: "verified",
      route: "/admin/approved-candidates",
      count: "25 approved",
    },
    {
      id: "results",
      title: "View Results",
      description: "Check results of completed elections",
      icon: "bar_chart",
      route: "/admin/results",
      count: "View all",
    },
  ]

  useEffect(() => {
    // Simulate loading and stats animation
    const timer = setTimeout(() => {
      setLoading(false)
      setStats((prev) =>
        prev.map((stat, index) => ({
          ...stat,
          value: [10, 500, 2, 1][index],
        }))
      )
    }, 1200)

    const socket = io(`${import.meta.env.VITE_API_BASE_URL}`, {
      auth: { token },
    })

    // Fetch initial activities
    fetch(`${import.meta.env.VITE_API_BASE_URL}/api/activity`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setRecentActivities(data))
      .catch(err => console.error("Failed to fetch activities:", err))

    // Listen for real-time updates
    socket.on("newActivity", (newActivity) => {
      setRecentActivities((prev) => [newActivity, ...prev])
    })

    return () => {
      clearTimeout(timer)
      socket.disconnect()
    }
  }, [token])

  const getActivityIcon = (type) => {
    switch (type) {
      case "candidate": return "person_add"
      case "election": return "how_to_vote"
      case "voter": return "group"
      case "approval": return "verified"
      default: return "notifications"
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
        <div className="noise-overlay" />
        <div className="radial-orb-tl" />
        <div className="radial-orb-br" />
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center z-10"
        >
          <div className="w-20 h-20 mx-auto mb-6 polished-resin rounded-full flex items-center justify-center animate-pulse shadow-xl shadow-primary/20">
            <Icon name="admin_panel_settings" className="text-on-primary text-4xl" />
          </div>
          <h2 className="text-xl font-headline font-bold text-on-surface mb-2">Initializing Command Center</h2>
          <div className="w-12 h-1 bg-surface-container-highest mx-auto rounded-full overflow-hidden">
            <motion.div 
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              className="w-full h-full bg-primary"
            />
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-on-surface font-body p-6 md:p-8 lg:p-12 relative overflow-hidden">
      <div className="noise-overlay" />
      <div className="radial-orb-tl" />
      <div className="radial-orb-br" />
      <div className="particle-field">
        {[...Array(15)].map((_, i) => (
          <div 
            key={i} 
            className="particle w-1 h-1 bg-primary/20" 
            style={{ 
              left: `${Math.random() * 100}%`, 
              top: `${Math.random() * 100}%`,
              animationDuration: `${3 + Math.random() * 4}s`,
              animationDelay: `${Math.random() * 2}s`
            }} 
          />
        ))}
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header Section */}
        <header className="text-center mb-16">
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="w-16 h-16 mx-auto mb-6 ceramic-card rounded-2xl flex items-center justify-center shadow-lg"
          >
            <Icon name="admin_panel_settings" className="text-primary text-3xl" />
          </motion.div>
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-4xl md:text-5xl font-headline font-extrabold mb-4 tracking-tight"
          >
            Admin <span className="text-gradient">Dashboard</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-on-surface-variant max-w-2xl mx-auto text-lg"
          >
            Comprehensive governance suite for secure election oversight and identity verification.
          </motion.p>
        </header>

        {/* Navigation Tabs */}
        <div className="flex justify-center mb-12">
          <div className="glass-pill p-1 flex gap-1 rounded-2xl">
            {["Operational Overview", "System Activities"].map((tab, i) => (
              <button
                key={tab}
                onClick={() => setSelectedTab(i)}
                className={`px-8 py-3 rounded-xl font-headline font-bold text-sm transition-all duration-300 ${
                  selectedTab === i 
                    ? "polished-resin text-on-primary shadow-lg" 
                    : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {selectedTab === 0 ? (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-16"
            >
              {/* Metrics Grid */}
              <section>
                <h2 className="text-xs font-label uppercase text-primary tracking-widest mb-6 opacity-80">Key Performance Indicators</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {stats.map((stat, i) => (
                    <motion.div 
                      key={stat.label}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.1 }}
                      className="ceramic-card p-6 rounded-3xl relative overflow-hidden group hover:bg-surface-container-high transition-all duration-500"
                    >
                      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${stat.gradient} blur-3xl opacity-20 group-hover:opacity-40 transition-opacity`} />
                      <div className="flex justify-between items-start mb-6">
                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-surface-container-lowest shadow-inner">
                          <Icon name={stat.icon} className="text-primary text-2xl" />
                        </div>
                        <div className={`flex items-center gap-1 text-xs font-label ${stat.trend === 'up' ? 'text-primary' : 'text-secondary'}`}>
                          <Icon name={stat.trend === 'up' ? 'trending_up' : 'trending_down'} className="text-sm" />
                          {stat.change}
                        </div>
                      </div>
                      <div className="text-3xl font-headline font-extrabold mb-1">{stat.value.toLocaleString()}</div>
                      <div className="text-sm font-bold text-on-surface opacity-90 mb-1">{stat.label}</div>
                      <div className="text-xs text-on-surface-variant uppercase font-label">{stat.subtitle}</div>
                    </motion.div>
                  ))}
                </div>
              </section>

              {/* Quick Actions */}
              <section>
                <div className="flex justify-between items-end mb-8">
                  <div>
                    <h2 className="text-xs font-label uppercase text-primary tracking-widest mb-2 opacity-80">Command Hub</h2>
                    <h3 className="text-2xl font-headline font-bold">Administrative Actions</h3>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {quickActions.map((action, i) => (
                    <motion.div
                      key={action.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={() => navigate(action.route)}
                      className="ceramic-card p-8 rounded-3xl cursor-pointer group hover:bg-surface-container-high transition-all duration-300 relative overflow-hidden"
                    >
                      <div className="flex items-center gap-6">
                        <div className="w-16 h-16 rounded-2xl bg-surface-container-lowest flex items-center justify-center group-hover:bg-primary/10 transition-colors duration-300">
                          <Icon name={action.icon} className="text-primary text-3xl group-hover:scale-110 transition-transform duration-300" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-headline font-bold text-lg mb-1 group-hover:text-primary transition-colors">{action.title}</h4>
                          <p className="text-sm text-on-surface-variant mb-3">{action.description}</p>
                          <span className="text-xs font-label px-3 py-1 glass-pill rounded-full text-primary border-primary/20 border">
                            {action.count}
                          </span>
                        </div>
                        <Icon name="arrow_forward" className="text-surface-variant group-hover:text-primary transition-colors" />
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>

              {/* Status Banner */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="ceramic-card border-none bg-primary/5 p-6 rounded-3xl flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="w-3 h-3 bg-primary rounded-full animate-pulse shadow-glow" />
                  <span className="font-label text-sm uppercase tracking-wide">System Status: All Nodes Operational</span>
                </div>
                <div className="hidden md:flex gap-8 text-xs font-label text-on-surface-variant">
                  <span>UPTIME: <b className="text-primary">99.99%</b></span>
                  <span>NETWORK: <b className="text-primary">SECURE</b></span>
                  <span>SYNC: <b className="text-primary">LATEST</b></span>
                </div>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="activities"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="ceramic-card rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="p-8 border-b border-surface-container-highest flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-headline font-bold mb-1">Recent Activities</h3>
                  <p className="text-sm text-on-surface-variant">Real-time log of administrative and user interactions.</p>
                </div>
                <div className="text-xs font-label glass-pill px-4 py-2 text-primary">
                  TOTAL: {recentActivities.length}
                </div>
              </div>

              <div className="p-4 space-y-2">
                <AnimatePresence>
                  {recentActivities
                    .slice((currentPage - 1) * activitiesPerPage, currentPage * activitiesPerPage)
                    .map((activity, idx) => (
                      <motion.div
                        key={activity.id || idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="flex items-center gap-6 p-4 rounded-2xl hover:bg-surface-container-high transition-colors group"
                      >
                        <div className="w-12 h-12 rounded-xl bg-surface-container-lowest flex items-center justify-center shrink-0 border border-white/5">
                          <Icon 
                            name={getActivityIcon(activity.type)} 
                            className="text-primary text-xl group-hover:scale-110 transition-transform" 
                          />
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-on-surface leading-snug">{activity.action}</p>
                          <p className="text-xs text-on-surface-variant uppercase font-label mt-1">Initiated by {activity.user}</p>
                        </div>
                        <div className="text-xs font-label text-on-surface-variant">
                          {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                        </div>
                      </motion.div>
                    ))}
                </AnimatePresence>
              </div>

              {/* Pagination */}
              <div className="p-6 border-t border-surface-container-highest flex justify-center items-center gap-6">
                <button 
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(p => p - 1)}
                  className="w-10 h-10 rounded-xl ceramic-card flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-surface-container-high transition-colors"
                >
                  <Icon name="chevron_left" />
                </button>
                <div className="text-sm font-label uppercase tracking-widest">
                  Page <span className="text-primary font-bold">{currentPage}</span> of {Math.max(1, Math.ceil(recentActivities.length / activitiesPerPage))}
                </div>
                <button 
                  disabled={currentPage >= Math.ceil(recentActivities.length / activitiesPerPage)}
                  onClick={() => setCurrentPage(p => p + 1)}
                  className="w-10 h-10 rounded-xl ceramic-card flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-surface-container-high transition-colors"
                >
                  <Icon name="chevron_right" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style jsx>{`
        .shadow-glow {
          box-shadow: 0 0 10px var(--color-primary);
        }
      `}</style>
    </div>
  )
}

export default AdminDashboard
