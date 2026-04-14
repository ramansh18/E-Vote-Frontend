
import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useSelector } from "react-redux"
import { io } from "socket.io-client"
import { formatDistanceToNow } from "date-fns"
import { motion, AnimatePresence } from "framer-motion"
import AdminLayout from "../../components/AdminLayout"
import Icon from "../../components/Icon"

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const [currentPage, setCurrentPage] = useState(1)
  const [activitiesPerPage] = useState(4)
  const token = useSelector((state) => state.auth.token)
  
  const [stats, setStats] = useState([
    {
      label: "Total Voters",
      value: 128402,
      trendIcon: "trending_up",
      trendText: "+12.4% THIS MONTH",
      decorationIcon: "hexagon",
      color: "text-primary"
    },
    {
      label: "Active Elections",
      value: 42,
      trendIcon: "timer",
      trendText: "8 ENDING SOON",
      decorationIcon: "deployed_code",
      color: "text-primary"
    },
    {
      label: "Verified Candidates",
      value: 1509,
      trendIcon: "verified",
      trendText: "100% VALIDATED",
      decorationIcon: "task_alt",
      color: "text-primary"
    },
    {
      label: "Node Latency",
      value: "14ms",
      trendIcon: "bolt",
      trendText: "OPTIMAL STABILITY",
      decorationIcon: "link",
      color: "text-secondary"
    },
  ])

  const [recentActivities, setRecentActivities] = useState([
    { id: 1, type: "election", action: "New election created: \"Tech Consortium V4\"", user: "Admin", timestamp: new Date(Date.now() - 3600000), meta: "ELECTION MGMT" },
    { id: 2, type: "security", action: "Admin access granted to Node_Operator_04", user: "System", timestamp: new Date(Date.now() - 7200000), meta: "SECURITY" },
    { id: 3, type: "network", action: "Node consensus reached for Block #18,920,441", user: "Node_01", timestamp: new Date(Date.now() - 10800000), meta: "NETWORK" },
    { id: 4, type: "alert", action: "Failed login attempt detected from IP 192.168.1.104", user: "Guard", timestamp: new Date(Date.now() - 14400000), meta: "ALERTS" },
  ])

  const quickActions = [
    { title: "Create Election", icon: "deployed_code", path: "/admin/create-election", color: "hover:bg-primary" },
    { title: "Manage Access", icon: "lock", path: "/admin/voter-list", color: "hover:bg-secondary" },
    { title: "Network Logs", icon: "list_alt", path: "/admin/dashboard", color: "hover:bg-surface-bright" },
  ]

  const liveProgress = [
    { title: "Federal Delegate Council 2024", participation: 82 },
    { title: "City Infrastructure Proposal", participation: 45 },
  ]

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000)
    
    // In a real app, we'd fetch stats and activities here
    // const socket = io(`${import.meta.env.VITE_API_BASE_URL}`, { auth: { token } })
    // socket.on("newActivity", (activity) => setRecentActivities(p => [activity, ...p]))
    
    return () => clearTimeout(timer)
  }, [token])

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
          className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent"
        />
      </div>
    )
  }

  return (
    <AdminLayout title="Dashboard Overview">
      {/* Hero Stats Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {stats.map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-surface-container-low rounded-[24px] p-6 specular-top relative overflow-hidden group border border-white/5 hover:bg-surface-container-high transition-all duration-500 shadow-xl shadow-black/10"
          >
            <div className="relative z-10">
              <p className="font-label uppercase text-[10px] tracking-[0.2em] text-on-surface-variant mb-1 opacity-70">{stat.label}</p>
              <h3 className="font-headline font-extrabold text-4xl text-white tracking-tighter">
                {typeof stat.value === 'number' ? stat.value.toLocaleString() : stat.value}
              </h3>
              <p className={`font-label text-[10px] uppercase tracking-widest mt-2 flex items-center gap-1.5 ${stat.color}`}>
                <Icon name={stat.trendIcon} className="text-xs" />
                {stat.trendText}
              </p>
            </div>
            {/* 3D Icon Decoration Shadow */}
            <div className={`absolute -right-4 -bottom-4 w-24 h-24 opacity-10 group-hover:opacity-25 transition-opacity duration-500 ${i % 2 === 0 ? 'rotate-12' : '-rotate-12'}`}>
              <Icon name={stat.decorationIcon} className={`text-[120px] ${stat.color}`} />
            </div>
          </motion.div>
        ))}
      </section>

      {/* Bento Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column (8 cols) */}
        <div className="lg:col-span-8 space-y-8">
          {/* Quick Actions */}
          <section>
            <div className="flex items-end justify-between mb-6">
              <div>
                <h4 className="font-headline font-extrabold text-2xl text-white">Quick Actions</h4>
                <p className="font-body text-sm text-on-surface-variant opacity-70">Administrative command center</p>
              </div>
              <button className="font-label text-[10px] uppercase tracking-widest text-primary border border-primary/20 px-4 py-2 rounded-full hover:bg-primary/5 transition-colors">
                View All Actions
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {quickActions.map((action, i) => (
                <motion.div
                  key={action.title}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  onClick={() => navigate(action.path)}
                  className={`aspect-square bg-surface-container rounded-[24px] p-8 flex flex-col items-center justify-center text-center group cursor-pointer ${action.color} transition-all duration-300 shadow-2xl shadow-black/40 border border-white/5 active:scale-95`}
                >
                  <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4 group-hover:bg-white/20 transition-colors shadow-inner">
                    <Icon name={action.icon} className="text-primary group-hover:text-white text-3xl transition-transform duration-300 group-hover:scale-110" />
                  </div>
                  <p className="font-headline font-bold text-white uppercase text-xs tracking-widest">{action.title}</p>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Live Progress */}
          <section className="bg-surface-container-low rounded-[32px] p-8 border border-white/5 shadow-xl shadow-black/10">
            <h4 className="font-headline font-bold text-xl text-white mb-6">Live Election Progress</h4>
            <div className="space-y-6">
              {liveProgress.map((item) => (
                <div key={item.title} className="space-y-2">
                  <div className="flex justify-between font-label text-[10px] uppercase tracking-widest text-on-surface-variant">
                    <span>{item.title}</span>
                    <span className="text-white font-bold">{item.participation}% Participation</span>
                  </div>
                  <div className="h-3 w-full bg-surface-container-highest rounded-full overflow-hidden shadow-inner">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${item.participation}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className="h-full iridescent-progress rounded-full" 
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column - Recent Activity (4 cols) */}
        <aside className="lg:col-span-4 bg-surface-container-low rounded-[32px] p-8 border border-white/5 flex flex-col shadow-xl shadow-black/10">
          <div className="flex items-center gap-3 mb-8">
            <Icon name="history" className="text-primary" />
            <h4 className="font-headline font-extrabold text-xl text-white">Recent Activity</h4>
          </div>
          
          <div className="flex-1 space-y-8 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[1px] before:bg-white/5">
            {recentActivities.map((activity, idx) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + idx * 0.1 }}
                className="relative pl-8 group"
              >
                <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-surface-container-highest flex items-center justify-center border border-white/10 group-hover:border-primary/50 transition-all shadow-sm">
                  <Icon 
                    name={activity.type === 'election' ? 'add_circle' : activity.type === 'security' ? 'security' : activity.type === 'network' ? 'hub' : 'warning'} 
                    className={`text-[12px] ${activity.type === 'alert' ? 'text-secondary' : 'text-primary'}`} 
                  />
                </div>
                <p className="font-label text-[9px] text-on-surface-variant uppercase tracking-widest mb-1 opacity-60">
                  {formatDistanceToNow(activity.timestamp, { addSuffix: true })} • {activity.meta}
                </p>
                <p className="font-body text-sm text-on-surface leading-snug group-hover:text-white transition-colors">
                  {activity.action}
                </p>
              </motion.div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-white/5">
            <button className="w-full py-3 rounded-xl bg-surface-container-high font-label uppercase text-[10px] tracking-widest text-on-surface-variant hover:text-white hover:bg-surface-bright transition-all active:scale-95 shadow-lg">
              Download Full Audit Trail
            </button>
          </div>
        </aside>
      </div>
    </AdminLayout>
  )
}

export default AdminDashboard
