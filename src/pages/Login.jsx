import { useState, useEffect } from "react"
import axios from "axios"
import { useNavigate, Link } from "react-router-dom"
import { useDispatch } from "react-redux"
import { setLoginSuccess } from "../redux/authSlice"
import { jwtDecode } from "jwt-decode"

const Login = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSuccess("")

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/auth/login`, { email, password })

      const token = response.data.token
      const decoded = jwtDecode(token)
      const isAdmin = decoded.isAdmin

      localStorage.setItem("authToken", token)
      localStorage.setItem("isAdmin", isAdmin)
      dispatch(setLoginSuccess({ token, isAdmin }))

      setSuccess("Authentication success. Initializing protocol...")

      setTimeout(() => {
        if (isAdmin) {
          navigate("/admin/dashboard")
        } else {
          navigate("/dashboard")
        }
      }, 1500)
    } catch (error) {
      setError(error.response?.data?.message || "Protocol authentication failed.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-8 relative overflow-hidden font-body bg-[#0c0e10]">
      {/* Background Elements */}
      <div className="noise-overlay"></div>
      <div className="radial-orb-tl opacity-50"></div>
      <div className="radial-orb-br opacity-50"></div>
      
      <div className="ceramic-card w-full max-w-[480px] p-12 rounded-[40px] relative z-10 flex flex-col items-center gap-10 shadow-[0_40px_100px_rgba(0,0,0,0.4)]">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary/20">
            <span className="material-symbols-outlined text-white text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>fingerprint</span>
          </div>
          <h1 className="font-headline font-extrabold text-4xl text-white tracking-tight">Access Protocol</h1>
          <p className="text-slate-500 font-light text-sm tracking-wide">Enter your credentials to enter the voting layer.</p>
        </div>

        {/* Status Messages */}
        {error && (
          <div className="w-full p-4 rounded-xl bg-red-400/10 border border-red-400/20 text-red-400 text-xs font-label uppercase tracking-widest text-center animate-shake">
            {error}
          </div>
        )}
        {success && (
          <div className="w-full p-4 rounded-xl bg-primary/10 border border-primary/20 text-primary text-xs font-label uppercase tracking-widest text-center">
            {success}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="w-full space-y-6">
          <div className="space-y-2">
            <label className="font-label text-[10px] uppercase tracking-[0.2em] text-slate-500 ml-1">Identity Mail</label>
            <div className="relative group">
               <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 text-xl transition-colors group-focus-within:text-primary">mail</span>
               <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="identity@evote.protocol"
                required
                className="w-full bg-[#111315] border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-slate-700 focus:outline-none focus:border-primary/50 transition-all focus:shadow-[0_0_20px_rgba(127,241,222,0.1)]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-label text-[10px] uppercase tracking-[0.2em] text-slate-500 ml-1">Secure Key</label>
            <div className="relative group">
               <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 text-xl transition-colors group-focus-within:text-primary">lock</span>
               <input 
                type={showPassword ? "text" : "password"} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                className="w-full bg-[#111315] border border-white/5 rounded-2xl py-4 pl-12 pr-12 text-white placeholder:text-slate-700 focus:outline-none focus:border-primary/50 transition-all focus:shadow-[0_0_20px_rgba(127,241,222,0.1)]"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white transition-colors"
              >
                <span className="material-symbols-outlined text-lg">{showPassword ? 'visibility_off' : 'visibility'}</span>
              </button>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <Link to="/forgot-password" size="sm" className="text-primary font-label text-[10px] uppercase tracking-[0.2em] hover:text-white transition-colors">
              Reset Protocol Key
            </Link>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full polished-resin py-5 rounded-2xl text-on-primary-fixed font-headline font-bold text-lg hover:shadow-[0_0_30px_rgba(127,241,222,0.3)] transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:grayscale"
          >
            {loading ? "Decrypting..." : "Initialize Entry"}
          </button>
        </form>

        {/* Footer */}
        <div className="text-center">
          <p className="text-slate-500 text-xs font-light tracking-wide">
            Unauthorized attempt to entry is illegal. <br/>
            New voter? <Link to="/register" className="text-primary font-bold hover:underline">Register Identity</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
