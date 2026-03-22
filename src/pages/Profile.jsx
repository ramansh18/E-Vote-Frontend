import { useState, useEffect } from "react"
import axios from "axios"
import { useSelector } from "react-redux"

// Material Symbols will be used via standard <span> elements as per index.html setup
const Icon = ({ name, className = "" }) => (
  <span className={`material-symbols-outlined ${className}`} style={{ fontSize: 'inherit' }}>
    {name}
  </span>
)

function Profile() {
  const [userData, setUserData] = useState({
    name: "",
    email: "",
    phone: "",
    walletAddress: "",
    gender: "",
    age: "",
  })
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [editMode, setEditMode] = useState(false)
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" })
  const token = useSelector((state) => state.auth.token)

  useEffect(() => {
    // Fetch user data from backend
    const fetchUserData = async () => {
      try {
        setInitialLoading(true)
        if (token) {
          const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/auth/me`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          })
          setUserData({
            ...response.data,
            // Mock additional fields if not present
            walletAddress: response.data.walletAddress || "0x742d35Cc6634C0532925a3b8D4C2C4e4C4C4C4C4",
            gender: response.data.gender || "",
            age: response.data.age || "",
          })
        }
      } catch (error) {
        setSnackbar({
          open: true,
          message: "Failed to load profile data",
          severity: "error",
        })
      } finally {
        setInitialLoading(false)
      }
    }

    fetchUserData()
  }, [])

  const handleChange = (e) => {
    setUserData({ ...userData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const token = localStorage.getItem("authToken")
      const response = await axios.put(`${import.meta.env.VITE_API_BASE_URL}/api/user/update-profile`, userData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      setSnackbar({ open: true, message: response.data.message, severity: "success" })
      setEditMode(false)
    } catch (error) {
      setSnackbar({
        open: true,
        message: error.response?.data?.message || "Profile update failed",
        severity: "error",
      })
    }

    setLoading(false)
  }

  const handleEditToggle = () => {
    setEditMode(!editMode)
  }

  const handleCancel = () => {
    setEditMode(false)
    // Reset form data if needed
  }

  // Generate user initials for avatar
  const getUserInitials = (name) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  // Truncate wallet address for display
  const truncateWallet = (address) => {
    if (!address) return ""
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center relative overflow-hidden">
        <div className="noise-overlay" />
        <div className="radial-orb-tl" />
        <div className="radial-orb-br" />
        <div className="text-center relative z-10 transition-all duration-1000 animate-pulse">
          <div className="w-24 h-24 mx-auto mb-8 polished-resin rounded-[32px] flex items-center justify-center shadow-2xl animate-spin-slow">
            <Icon name="account_circle" className="text-on-primary text-5xl" />
          </div>
          <h2 className="text-xl font-label text-primary tracking-[0.2em] uppercase font-bold">
            Accessing Profile...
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
        {[...Array(15)].map((_, i) => (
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

      <div className="relative z-10 max-w-5xl mx-auto px-6 py-12">
        {/* Header Section */}
        <header className="text-center mb-16">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-10 h-10 polished-resin rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
              <Icon name="account_circle" className="text-on-primary text-2xl" />
            </div>
            <span className="font-label text-primary tracking-widest text-sm font-bold uppercase">
              Identity Protocol
            </span>
          </div>
          <h1 className="text-5xl font-headline font-extrabold tracking-tighter mb-4">
            Refining <span className="text-gradient">Your Identity</span>
          </h1>
          <p className="text-on-surface-variant max-w-xl mx-auto text-lg opacity-80 leading-relaxed">
            Manage your cryptographic profile and governance credentials with absolute security.
          </p>
        </header>

        {/* Main Interface */}
        <div className="ceramic-card rounded-[40px] overflow-hidden shadow-2xl">
          {/* Top Decorative Border */}
          <div className="h-1 bg-gradient-to-r from-primary/40 via-secondary/40 to-primary/40" />
          
          <div className="p-8 md:p-12">
            <div className="flex flex-col md:flex-row gap-12">
              {/* Left Column: Profile Card */}
              <div className="md:w-1/3 flex flex-col items-center">
                <div className="relative mb-8 group">
                  <div className="w-40 h-40 rounded-[32px] bg-surface-container-highest flex items-center justify-center text-4xl font-bold text-primary border border-white/5 group-hover:scale-105 transition-transform duration-500 shadow-2xl">
                    {userData.name ? getUserInitials(userData.name) : <Icon name="person" className="text-6xl" />}
                  </div>
                  <button className="absolute -bottom-2 -right-2 w-12 h-12 polished-resin rounded-2xl flex items-center justify-center text-on-primary shadow-xl hover:scale-110 active:scale-95 transition-all">
                    <Icon name="photo_camera" />
                  </button>
                </div>

                <div className="text-center mb-10 w-full">
                  <h2 className="text-2xl font-headline font-bold mb-2 truncate px-4">{userData.name || "Anonymous User"}</h2>
                  <div className="font-label text-xs tracking-widest text-on-surface-variant uppercase opacity-60 mb-6">
                    MEMBER SINCE {new Date().getFullYear()}
                  </div>
                  
                  {/* Status Pills */}
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between p-4 bg-surface-container-low rounded-2xl border border-white/5">
                      <div className="font-label text-[10px] tracking-widest uppercase font-bold text-on-surface-variant opacity-60">Status</div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                        <span className="text-xs font-bold text-primary">VERIFIED</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-surface-container-low rounded-2xl border border-white/5">
                      <div className="font-label text-[10px] tracking-widest uppercase font-bold text-on-surface-variant opacity-60">Level</div>
                      <span className="text-xs font-bold">PROTOCOL L2</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Form Sections */}
              <div className="md:w-2/3">
                <div className="flex justify-between items-center mb-10">
                  <div className="font-label text-sm tracking-[0.2em] font-black uppercase text-primary">
                    Profile Data
                  </div>
                  <button 
                    onClick={handleEditToggle}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-label text-[11px] font-bold uppercase tracking-widest transition-all ${
                      editMode 
                      ? 'bg-secondary/10 text-secondary border border-secondary/20 hover:bg-secondary/20' 
                      : 'bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20'
                    }`}
                  >
                    <Icon name={editMode ? "close" : "edit"} className="text-sm" />
                    {editMode ? "Discard" : "Modify Profile"}
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    {/* Input Field: Full Name */}
                    <div className="space-y-3">
                      <label className="font-label text-[10px] tracking-[0.2em] uppercase font-bold text-on-surface-variant opacity-60 flex items-center gap-2">
                        <Icon name="person" className="text-sm" /> Full Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={userData.name}
                        onChange={handleChange}
                        disabled={!editMode}
                        className={`w-full bg-surface-container-highest/50 border border-white/5 rounded-2xl p-4 font-headline font-bold text-lg focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all ${!editMode ? 'opacity-60 cursor-not-allowed' : 'hover:border-primary/20'}`}
                        placeholder="Enter your name"
                      />
                    </div>

                    {/* Input Field: Phone */}
                    <div className="space-y-3">
                      <label className="font-label text-[10px] tracking-[0.2em] uppercase font-bold text-on-surface-variant opacity-60 flex items-center gap-2">
                        <Icon name="phone" className="text-sm" /> Contact
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={userData.phone}
                        onChange={handleChange}
                        disabled={!editMode}
                        className={`w-full bg-surface-container-highest/50 border border-white/5 rounded-2xl p-4 font-label font-bold text-lg focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all ${!editMode ? 'opacity-60 cursor-not-allowed' : 'hover:border-primary/20'}`}
                        placeholder="+1 (555) 000-0000"
                      />
                    </div>

                    {/* Input Field: Age */}
                    <div className="space-y-3">
                      <label className="font-label text-[10px] tracking-[0.2em] uppercase font-bold text-on-surface-variant opacity-60 flex items-center gap-2">
                        <Icon name="cake" className="text-sm" /> Cyclic Age
                      </label>
                      <input
                        type="number"
                        name="age"
                        value={userData.age}
                        onChange={handleChange}
                        disabled={!editMode}
                        className={`w-full bg-surface-container-highest/50 border border-white/5 rounded-2xl p-4 font-label font-bold text-lg focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all ${!editMode ? 'opacity-60 cursor-not-allowed' : 'hover:border-primary/20'}`}
                      />
                    </div>

                    {/* Select Field: Gender */}
                    <div className="space-y-3">
                      <label className="font-label text-[10px] tracking-[0.2em] uppercase font-bold text-on-surface-variant opacity-60 flex items-center gap-2">
                        <Icon name="wc" className="text-sm" /> Gender Spectrum
                      </label>
                      <select
                        name="gender"
                        value={userData.gender}
                        onChange={handleChange}
                        disabled={!editMode}
                        className={`w-full bg-surface-container-highest/50 border border-white/5 rounded-2xl p-4 font-headline font-bold text-lg focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all appearance-none ${!editMode ? 'opacity-60 cursor-not-allowed' : 'hover:border-primary/20'}`}
                      >
                        <option value="">Select Spectrum</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                        <option value="prefer-not-to-say">Privileged Information</option>
                      </select>
                    </div>

                    {/* Read-Only Field: Email */}
                    <div className="space-y-3 sm:col-span-2 opacity-60 cursor-not-allowed">
                      <label className="font-label text-[10px] tracking-[0.2em] uppercase font-bold text-on-surface-variant flex items-center gap-2">
                        <Icon name="email" className="text-sm" /> Primary Vector
                      </label>
                      <div className="w-full bg-surface-container-highest/30 border border-white/5 rounded-2xl p-4 font-headline font-bold text-lg flex items-center justify-between">
                        <span>{userData.email}</span>
                        <Icon name="lock" className="text-sm text-on-surface-variant opacity-40" />
                      </div>
                    </div>

                    {/* Read-Only Field: Wallet */}
                    <div className="space-y-3 sm:col-span-2 opacity-60 cursor-not-allowed">
                      <label className="font-label text-[10px] tracking-[0.2em] uppercase font-bold text-on-surface-variant flex items-center gap-2">
                        <Icon name="wallet" className="text-sm" /> On-Chain Identifier
                      </label>
                      <div className="w-full bg-surface-container-highest/30 border border-white/5 rounded-2xl p-4 font-label font-bold text-lg flex items-center justify-between tracking-widest overflow-hidden">
                        <span className="truncate mr-4">{userData.walletAddress}</span>
                        <Icon name="lock" className="text-sm text-on-surface-variant opacity-40 shrink-0" />
                      </div>
                    </div>
                  </div>

                  {editMode && (
                    <div className="flex justify-center pt-8 border-t border-white/5 gap-6">
                      <button 
                         type="button" 
                         onClick={handleCancel}
                         className="flex-1 py-4 rounded-2xl font-label text-xs font-bold uppercase tracking-widest border border-white/10 hover:bg-white/5 transition-all text-on-surface-variant"
                      >
                        Discard
                      </button>
                      <button 
                        type="submit" 
                        disabled={loading}
                        className="flex-[2] polished-resin py-4 rounded-2xl font-label text-xs font-bold uppercase tracking-widest text-on-primary shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100"
                      >
                        {loading ? "SEALING..." : "CONFIRM MODIFICATIONS"}
                      </button>
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-12 p-8 bg-surface-container-low rounded-[32px] border border-white/5 flex items-center gap-6">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
            <Icon name="verified_user" />
          </div>
          <div>
            <h4 className="font-headline font-bold mb-1">Cryptographic Integrity</h4>
            <p className="text-sm text-on-surface-variant opacity-60 leading-relaxed max-w-2xl">
              All profile modifications are hashed and signed. Your data vector remains fully decentralized and sovereign under the current protocol version.
            </p>
          </div>
        </div>
      </div>

      {/* Snackbar / Alerts Portal */}
      {snackbar.open && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] animate-bounce-in">
          <div className={`ceramic-card px-8 py-4 rounded-[20px] flex items-center gap-4 shadow-2xl border ${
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

      {/* Footer Branding */}
      <footer className="max-w-5xl mx-auto px-6 py-12 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-8 relative z-10 opacity-40">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 polished-resin rounded-md" />
          <span className="font-label text-[9px] tracking-[0.3em] font-black uppercase">
            Decentralized Governance Protocol
          </span>
        </div>
        <div className="text-[9px] font-label uppercase tracking-widest">
          Secured by Cryptographic Spatial Infrastructure
        </div>
      </footer>
    </div>
  )
}

export default Profile

